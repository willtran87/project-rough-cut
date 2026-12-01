import * as THREE from './vendor/three/three.module.js';
import { mergeGeometries } from './vendor/three/addons/utils/BufferGeometryUtils.js';
import {
  createPlayerCraftSurfaces,
  sculptTaperedDigit,
  sculptForearmSleeve,
  batchGroupByMaterial,
  buildClubGripHand,
  buildArticulatedReachHand,
} from './player-hand-craft.js';

// Shared first-person hands: consistent pixel-art twill work shirt, buttoned
// cuffs, continuous anatomical palms and tapered digits hold the arrival phone,
// two-handed golf club and station filing actions. All poses follow simulation state.
export function createCoursePlayerCraft(parent, blockers = []) {
  const geometries = [];
  const roots = [];
  const surfaces = createPlayerCraftSurfaces(THREE, { lit: true, minLight: .035 });
  const { cloth, skin, seam, nail, button, steel, clubHead, rubber } = surfaces;

  function mesh(group, g, m, x = 0, y = 0, z = 0) {
    geometries.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.receiveShadow = true;
    group.add(o);
    return o;
  }

  const club = new THREE.Group();
  club.name = 'PlayerGolfClub';
  parent.add(club);
  roots.push(club);

  // Forged golf iron: tapered steel shaft, hosel ferrule, corded rubber grip,
  // angled cavity-back clubhead and milled face grooves.
  mesh(club, new THREE.CylinderGeometry(.0058, .0088, .87, 12), steel, 0, -.08, 0);
  mesh(club, new THREE.CylinderGeometry(.0095, .0115, .036, 12), rubber, 0, -.495, 0);
  mesh(club, new THREE.CylinderGeometry(.0162, .0122, .255, 12), rubber, 0, .31, 0);
  for (let i = 0; i < 9; i++) {
    const ring = mesh(club, new THREE.TorusGeometry(.0155, .0014, 4, 12), seam, 0, .21 + i * .025, 0);
    ring.rotation.x = Math.PI / 2;
  }
  const head = mesh(club, new THREE.BoxGeometry(.168, .064, .062), clubHead, .06, -.525, 0);
  head.rotation.z = .10;
  const soleBevel = mesh(club, new THREE.BoxGeometry(.156, .016, .068), steel, .06, -.550, 0);
  soleBevel.rotation.z = .10;
  for (let i = 0; i < 5; i++) {
    mesh(club, new THREE.BoxGeometry(.128, .0022, .0025), rubber, .06, -.545 + i * .009, .032);
  }

  const right = buildClubGripHand(THREE, surfaces, geometries, { gloved: false });
  right.position.set(-.045, .27, -.026);
  right.rotation.z = -1.25;
  club.add(right);

  const left = buildClubGripHand(THREE, surfaces, geometries, { gloved: false });
  left.position.set(-.045, .39, -.026);
  left.rotation.z = -1.25;
  left.scale.x = -1;
  club.add(left);

  right.updateMatrix();
  left.updateMatrix();
  const wrists = [
    new THREE.Vector3(-.008, -.082, 0).applyMatrix4(right.matrix),
    new THREE.Vector3(-.008, -.082, 0).applyMatrix4(left.matrix),
  ];
  batchGroupByMaterial(THREE, mergeGeometries, club, geometries);

  const arms = new THREE.Group();
  arms.name = 'PlayerClubForearms';
  parent.add(arms);
  roots.push(arms);
  const sleeves = wrists.map(() => mesh(arms, sculptForearmSleeve(THREE, { length: 1, wristR: .043, elbowR: .066 }), cloth));

  // Articulated twill-sleeved filing hand shown during active station/exit beats;
  // hidden under Reduced Motion and stowed cleanly when idle.
  const reachRig = buildArticulatedReachHand(THREE, mergeGeometries, surfaces, geometries, { gloved: false });
  const work = reachRig.root;
  work.name = 'PlayerFilingHand';
  work.visible = false;
  parent.add(work);
  roots.push(work);

  const wrist = new THREE.Vector3();
  const end = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const cameraInverse = new THREE.Matrix4();
  const forwardProbe = new THREE.Vector3();
  let hasPhoneHand = false;
  let current = {};
  let disposed = false;

  function wallClearanceScale(camera, reach) {
    if (!blockers.length) return 1;
    forwardProbe.set(0, 0, -1).applyQuaternion(camera.quaternion);
    let minT = 1;
    for (let s = 1; s <= 4; s++) {
      const dist = (reach * s) / 4;
      const px = camera.position.x + forwardProbe.x * dist;
      const pz = camera.position.z + forwardProbe.z * dist;
      for (let i = 0; i < blockers.length; i++) {
        const b = blockers[i];
        const dx = Math.abs(px - b.x) / (b.rx + .06);
        const dz = Math.abs(pz - b.z) / (b.rz + .06);
        if (b.box ? dx < 1 && dz < 1 : dx * dx + dz * dz < 1) {
          minT = Math.min(minT, (s - 1) / 4);
          break;
        }
      }
      if (minT < 1) break;
    }
    return .42 + .58 * minT;
  }

  function attachPhoneHand(phone) {
    const h = new THREE.Group();
    h.name = 'PlayerHand-phone';
    phone.add(h);
    // Sculpted carpal-to-metacarpal palm cradling the phone's right edge, four
    // tapered fingers curling behind the shell, opposed thumb on the lower rim,
    // and folded twill sleeve with buttoned cuff.
    const palm = new THREE.LatheGeometry(
      [
        [0, -.231], [.024, -.224], [.028, -.205], [.029, -.181],
        [.035, -.157], [.039, -.130], [.035, -.105], [.023, -.082], [0, -.075],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      14
    );
    const palmPosition = palm.attributes.position;
    for (let i = 0; i < palmPosition.count; i++) {
      const y = palmPosition.getY(i);
      const w = THREE.MathUtils.smoothstep(-y, .14, .22);
      palmPosition.setXYZ(i, palmPosition.getX(i) + .112 + .020 * w, y, palmPosition.getZ(i) * .60 - .047 + .028 * w);
    }
    palm.computeVertexNormals();
    mesh(h, palm, skin);
    for (let i = 0; i < 4; i++) {
      const y = -.044 - i * .023;
      const x = .121 - i * .003;
      mesh(
        h,
        sculptTaperedDigit(THREE, [
          [x - .005, y - .044, -.048],
          [x + .005, y - .020, -.043],
          [x + .006, y, -.036],
          [.082, y + .004, -.022],
          [.049, y - .004, -.018],
        ], .011),
        skin
      );
    }
    mesh(
      h,
      sculptTaperedDigit(THREE, [
        [.129, -.151, -.028],
        [.132, -.128, -.012],
        [.120, -.101, .013],
        [.105, -.084, .025],
        [.086, -.068, .027],
      ], .015),
      skin
    );
    const thumbnail = new THREE.SphereGeometry(1, 10, 8);
    thumbnail.scale(.009, .013, .002);
    const thumbMesh = mesh(h, thumbnail, nail, .099, -.078, .035);
    thumbMesh.rotation.z = -.55;
    const cuff = mesh(h, new THREE.CylinderGeometry(.034, .039, .044, 12), cloth, .132, -.220, -.019);
    cuff.rotation.z = .12;
    const sleeve = mesh(h, sculptForearmSleeve(THREE, { length: .25, wristR: .037, elbowR: .056 }), cloth, .148, -.356, -.013);
    sleeve.rotation.z = .12;
    const placket = mesh(h, new THREE.BoxGeometry(.012, .034, .006), seam, .155, -.220, .012);
    placket.rotation.z = .12;
    const btnGeo = new THREE.SphereGeometry(1, 8, 6);
    btnGeo.scale(.0038, .0038, .0024);
    mesh(h, btnGeo, button, .155, -.220, .016);
    batchGroupByMaterial(THREE, mergeGeometries, h, geometries);
    roots.push(h);
    hasPhoneHand = true;
    return h;
  }

  function update(camera, frame) {
    // The flight outlives the follow-through. Put the club away after the stroke,
    // and clear first-person hands once the exit crane camera takes over.
    const releaseShot = Boolean(frame.sealing || frame.exitComplete);
    club.visible = !releaseShot && (Boolean(frame.aim) || (frame.swing > 0 && frame.swing < 1));
    arms.visible = club.visible;
    const t = frame.reducedMotion ? 0 : (frame.time || 0);
    if (club.visible) {
      const follow = frame.aim ? 0 : Math.sin(frame.swing * Math.PI);
      const release = frame.aim ? 0 : Math.sin(Math.min(1, frame.swing * 1.45) * Math.PI);
      const charge = frame.aim ? (frame.charge || 0) : 0;
      const lower = frame.aim ? 0 : THREE.MathUtils.smoothstep(frame.swing, .70, 1) * .6;
      // Subtle breathing settle & charge tension while aiming, crisp wrist hinge & release on stroke.
      const breath = frame.aim && !frame.reducedMotion ? Math.sin(t * 1.85) * .006 * (1 - charge * .5) : 0;
      const swayX = frame.aim && !frame.reducedMotion ? Math.cos(t * .925) * .004 : 0;
      const angle = -.4 - charge * .72 + follow * (frame.reducedMotion ? .3 : 1.18) + breath * .8;
      const lateral = (camera.aspect < 1 ? .02 + .045 * Math.cos(angle) + .33 * Math.sin(angle) : .36) + swayX;
      const retract = wallClearanceScale(camera, .76);
      club.position
        .set(lateral, -.43 - lower - charge * .018 + breath - (1 - retract) * .14, (-.68 + charge * .025) * retract)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      club.quaternion.copy(camera.quaternion);
      club.rotateZ(angle);
      club.rotateX(frame.aim ? -.1 - charge * .08 : follow * (frame.reducedMotion ? -.12 : -.62));
      club.rotateY(frame.aim ? charge * .06 : -release * (frame.reducedMotion ? .04 : .16));
      club.updateMatrixWorld(true);
      cameraInverse.copy(camera.matrixWorld).invert();
      arms.position.copy(camera.position);
      arms.quaternion.copy(camera.quaternion);
      for (let i = 0; i < 2; i++) {
        wrist.copy(wrists[i]).applyMatrix4(club.matrixWorld).applyMatrix4(cameraInverse);
        end.set(camera.aspect < 1 ? (i === 0 ? .13 : -.08) : (i === 0 ? .30 : .02), -.90, -.20);
        direction.copy(wrist).sub(end);
        const sleeve = sleeves[i];
        sleeve.position.copy(wrist).add(end).multiplyScalar(.5);
        sleeve.scale.set(1, direction.length(), 1);
        sleeve.quaternion.setFromUnitVectors(up, direction.normalize());
      }
    }
    const allowFiling = !club.visible && !frame.reducedMotion && !frame.photo;
    const quietP = allowFiling && frame.quietProgress > 0 && frame.quietProgress < 1 ? frame.quietProgress : 0;
    const exitP = allowFiling && frame.exitFiling && (frame.exitProgress ?? 0) >= 0 && (frame.exitProgress ?? 0) < 1 ? Math.max(.02, frame.exitProgress || 0) : 0;
    const act = allowFiling && frame.activation && ['field-log', 'release-review', 'audit-bell'].includes(frame.activation.id) && frame.activation.duration > 0
      ? 1 - frame.activation.timer / frame.activation.duration
      : 0;
    const actActive = act > 0 && act < 1;
    work.visible = quietP > 0 || exitP > 0 || actActive;
    if (work.visible) {
      const progress = quietP || exitP || act;
      const enter = actActive ? Math.sin(act * Math.PI) : Math.min(1, progress * 4.2) * Math.min(1, (1 - progress) * 5.5 + .15);
      const stamp = actActive
        ? Math.sin(Math.min(1, act * 2.2) * Math.PI)
        : progress > .82
          ? Math.sin(((progress - .82) / .18) * Math.PI)
          : .35 * Math.sin(progress * Math.PI * 6);
      const wx = camera.aspect < 1 ? .12 : .22;
      const retract = wallClearanceScale(camera, .56);
      work.position
        .set(wx - .025 * stamp, -.39 + .13 * enter - .038 * stamp - (1 - retract) * .08, (-.46 - .07 * enter + .02 * stamp) * retract)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      work.quaternion.copy(camera.quaternion);
      work.rotateY(.16 + .04 * stamp);
      work.rotateX(-.18 + .22 * enter - .22 * stamp);
      work.rotateZ(-.08 - .05 * stamp);
      // Organic wrist flexion and finger grasp curl during filing/stamping beats.
      reachRig.wristGroup.rotation.set(-.14 * stamp + .08 * enter, 0, -.06 * stamp);
      reachRig.fingerGroup.rotation.set(-.32 * stamp - .10 * enter, 0, 0);
    }
    current = {
      visible: club.visible || work.visible,
      position: (work.visible ? work : club).position.toArray(),
      rotation: (work.visible ? work : club).quaternion.toArray(),
      hands: 2,
      phoneHand: hasPhoneHand,
    };
  }

  return {
    club,
    attachPhoneHand,
    update,
    stats: () => ({ ...current }),
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const r of roots) r.removeFromParent();
      for (const g of new Set(geometries)) g.dispose();
      surfaces.dispose();
    },
  };
}
