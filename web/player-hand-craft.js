// Shared first-person anatomical hand, work-glove, twill-sleeve and golf-club
// craft used across Night Order, Under the Green and The Final Cut, matching
// The Back Nine's work shirt and leather/suede gear palette.

export function createPlayerCraftSurfaces(THREE, {
  lit = true,
  minLight = 0,
  fog = true,
  depthTest = true,
  depthWrite = true,
} = {}) {
  const materials = [];
  const textures = [];

  function makeCanvasTexture(drawFn) {
    if (typeof document === 'undefined') {
      const t = new THREE.DataTexture(new Uint8Array([160, 160, 160, 255]), 1, 1);
      t.needsUpdate = true;
      textures.push(t);
      return t;
    }
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const rect = (color, x, y, w, h) => {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    };
    drawFn(rect, g);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestMipmapLinearFilter;
    textures.push(t);
    return t;
  }

  function decorateMaterial(m, keySuffix) {
    if (lit) {
      m.onBeforeCompile = s => {
        const floorVec = minLight > 0 ? `max(outgoingLight, diffuseColor.rgb * ${minLight.toFixed(3)})` : 'max(outgoingLight, vec3(0.0))';
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `vec3 pcLight = ${floorVec};\nvec3 pcView = vViewPosition / max(length(vViewPosition), 1e-4);\nfloat pcRimBase = clamp(1.0 - abs(dot(normalize(vNormal), pcView)), 0.0, 1.0);\nfloat pcRim = pcRimBase * pcRimBase * pcRimBase;\npcLight += min(vec3(.09), reflectedLight.directDiffuse * .9) * pcRim;\nvec3 pcStep = floor(sqrt(pcLight) * 48.0 + .5) / 48.0;\noutgoingLight = pcStep * pcStep;\n#include <opaque_fragment>`
        );
      };
      m.customProgramCacheKey = () => `player-craft-v3-${keySuffix}-${minLight > 0 ? Math.round(minLight * 100) : 0}`;
    }
    materials.push(m);
    return m;
  }

  function makeMaterial(opts, keySuffix) {
    const common = { fog, depthTest, depthWrite, ...opts };
    const m = lit ? new THREE.MeshLambertMaterial(common) : new THREE.MeshBasicMaterial(common);
    return decorateMaterial(m, keySuffix);
  }

  const clothTex = makeCanvasTexture(rect => {
    rect('#526d70', 0, 0, 128, 128);
    // Longitudinal sleeve drape folds with crisp pixel twill stitches.
    for (const [x, w] of [[8, 11], [33, 8], [64, 14], [101, 10]]) {
      for (let y = 0; y < 128; y += 16) {
        const step = (y / 16) % 3;
        rect('#455e62', x + step, y, w, 16);
        rect('#5d777a', x + w + step, y + 2, 3, 12);
        rect('#3b5358', x + step, y + 4, 2, 8);
      }
    }
    for (let y = 0; y < 128; y += 4) {
      for (let x = (y % 8); x < 128; x += 8) {
        rect('#5c7679', x, y, 2, 1);
        rect('#486266', x + 2, y + 2, 2, 1);
      }
    }
  });

  const skinTex = makeCanvasTexture(rect => {
    rect('#b6a188', 0, 0, 128, 128);
    for (const [x, y, w, h] of [[12, 22, 28, 12], [38, 30, 30, 14], [82, 14, 24, 18], [72, 76, 34, 14], [16, 90, 26, 16]]) {
      rect('#b29b82', x, y, w, h);
      rect('#b29b82', x + 5, y - 4, w - 10, h + 8);
      rect('#bda78f', x + 3, y + 2, w - 8, 4);
    }
    for (const [x, y, w] of [[18, 58, 20], [46, 62, 14], [80, 50, 22], [24, 114, 16]]) {
      rect('#aa937b', x, y, w, 2);
      rect('#bfa991', x + 2, y + 2, w - 4, 1);
    }
  });

  const gloveTex = makeCanvasTexture(rect => {
    // Olive-tan suede/leather work glove matching Back Nine's gear atlas.
    rect('#8d856b', 0, 0, 128, 128);
    for (const [x, y, w, h] of [[10, 16, 32, 18], [54, 12, 38, 20], [18, 60, 36, 22], [70, 56, 40, 24], [26, 98, 52, 18]]) {
      rect('#827a60', x, y, w, h);
      rect('#989075', x + 4, y + 3, w - 10, 5);
    }
    // Double-row leather seam & grain marks.
    for (let y = 6; y < 128; y += 8) {
      rect('#aca488', 28, y, 2, 4);
      rect('#aca488', 96, y, 2, 4);
      rect('#6e6750', 30, y + 1, 1, 3);
      rect('#6e6750', 98, y + 1, 1, 3);
    }
    for (let y = 3; y < 128; y += 12) {
      for (let x = (y % 24); x < 128; x += 20) rect('#797158', x, y, 3, 2);
    }
  });

  const cloth = makeMaterial({ map: clothTex }, 'cloth');
  const skin = makeMaterial({ map: skinTex }, 'skin');
  const glove = makeMaterial({ map: gloveTex }, 'glove');
  const glovePalm = makeMaterial({ color: 0x625a46 }, 'glove-palm');
  const gloveWelt = makeMaterial({ color: 0x2b3c37 }, 'glove-welt');
  const seam = makeMaterial({ color: 0x334d51 }, 'seam');
  const nail = makeMaterial({ color: 0xc9b49c }, 'nail');
  const button = makeMaterial({ color: 0x9b927e }, 'button');
  const steel = makeMaterial({ color: 0x8a9894 }, 'steel');
  const clubHead = makeMaterial({ color: 0xa2b0ad }, 'club-head');
  const rubber = makeMaterial({ color: 0x2e3b37 }, 'rubber');

  return {
    cloth,
    skin,
    glove,
    glovePalm,
    gloveWelt,
    seam,
    nail,
    button,
    steel,
    clubHead,
    rubber,
    materials,
    textures,
    dispose() {
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

export function sculptTaperedDigit(THREE, points, radius, { flatten = .88 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const rings = 16;
  const sides = 10;
  const g = new THREE.TubeGeometry(curve, rings, radius, sides, false);
  const p = g.attributes.position;
  const center = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const sideAxis = new THREE.Vector3();
  for (let ring = 0; ring <= rings; ring++) {
    const t = ring / rings;
    const tip = Math.min(1, t * 8.5, (1 - t) * 7.5);
    // Subtle proximal/PIP knuckle fullness and clean distal taper.
    const knuckle = 1 + .075 * Math.exp(-(((t - .34) / .11) ** 2)) + .045 * Math.exp(-(((t - .66) / .10) ** 2));
    const scale = (.99 - .24 * t) * knuckle * Math.sqrt(Math.max(0, tip));
    curve.getPointAt(t, center);
    curve.getTangentAt(t, tangent);
    sideAxis.crossVectors(tangent, up);
    if (sideAxis.lengthSq() < 1e-4) sideAxis.set(1, 0, 0);
    else sideAxis.normalize();
    const dorsalAxis = new THREE.Vector3().crossVectors(sideAxis, tangent).normalize();
    for (let s = 0; s <= sides; s++) {
      const i = ring * (sides + 1) + s;
      offset.fromBufferAttribute(p, i).sub(center);
      const sx = offset.dot(sideAxis) * scale;
      const sy = offset.dot(dorsalAxis) * scale * flatten;
      p.setXYZ(
        i,
        center.x + sideAxis.x * sx + dorsalAxis.x * sy,
        center.y + sideAxis.y * sx + dorsalAxis.y * sy,
        center.z + sideAxis.z * sx + dorsalAxis.z * sy
      );
    }
  }
  g.computeVertexNormals();
  return g;
}

export function sculptForearmSleeve(THREE, { length = 1, wristR = .042, elbowR = .065, rings = 14, sides = 14 } = {}) {
  // Unit-axis (+Y from -0.5*length to +0.5*length, wrist at +0.5*length) with
  // oval wrist, rolled cuff lip, forearm muscle taper, longitudinal cloth drape
  // folds, and closed end caps with outward-facing triangle winding.
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let j = 0; j <= rings; j++) {
    const t = j / rings; // 0 = elbow, 1 = wrist cuff
    const y = (t - .5) * length;
    const muscle = Math.sin(Math.pow(1 - t, .85) * Math.PI * .72) * .006;
    const cuffWelt = t > .86 ? Math.sin(((t - .86) / .14) * Math.PI) * .0035 : 0;
    const endTaper = t > .96 ? 1 - ((t - .96) / .04) * .22 : t < .04 ? .82 + (t / .04) * .18 : 1;
    const baseR = (elbowR + (wristR - elbowR) * (t * (.78 + .22 * t)) + muscle + cuffWelt) * endTaper;
    const aspectZ = 1 - .10 * t;
    for (let i = 0; i <= sides; i++) {
      const u = i / sides;
      const a = u * Math.PI * 2;
      const foldWeight = (Math.sin(t * Math.PI) * .85 + .15) * (t > .86 ? .35 : 1);
      const fold = 1 + foldWeight * (.030 * Math.sin(a * 3 + t * 4.2) + .015 * Math.cos(a * 5 - t * 6.5));
      const rx = baseR * fold;
      const rz = baseR * aspectZ * fold;
      positions.push(Math.cos(a) * rx, y, Math.sin(a) * rz);
      uvs.push(u * 1.5, t * 1.5);
      if (j < rings && i < sides) {
        const c0 = j * (sides + 1) + i;
        const c1 = c0 + sides + 1;
        // Outward-facing normals (+cos(a), 0, +sin(a)).
        indices.push(c0, c1, c0 + 1, c1, c1 + 1, c0 + 1);
      }
    }
  }
  // Close both ends so angled views never see inside the sleeve tube.
  const bottomCenter = positions.length / 3;
  positions.push(0, -.5 * length, 0);
  uvs.push(.5, 0);
  const topCenter = positions.length / 3;
  positions.push(0, .5 * length, 0);
  uvs.push(.5, 1);
  const topStart = rings * (sides + 1);
  for (let i = 0; i < sides; i++) {
    indices.push(bottomCenter, i, i + 1);
    indices.push(topCenter, topStart + i + 1, topStart + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function batchGroupByMaterial(THREE, mergeGeometries, root, trackedGeometries = null) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const groups = new Map();
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const transform = new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld);
    g.applyMatrix4(transform);
    // Preserve outward triangle winding on mirrored left-hand geometry.
    if (transform.determinant() < 0) {
      for (const a of Object.values(g.attributes)) {
        for (let i = 0; i < a.count; i += 3) {
          for (let c = 0; c < a.itemSize; c++) {
            const b = (i + 1) * a.itemSize + c;
            const d = (i + 2) * a.itemSize + c;
            const v = a.array[b];
            a.array[b] = a.array[d];
            a.array[d] = v;
          }
        }
      }
    }
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(g);
  });
  root.clear();
  for (const [material, parts] of groups) {
    const merged = mergeGeometries(parts);
    parts.forEach(p => p.dispose());
    if (trackedGeometries) trackedGeometries.push(merged);
    const mesh = new THREE.Mesh(merged, material);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
}

export function buildClubGripHand(THREE, surfaces, trackedGeometries, { gloved = false } = {}) {
  const root = new THREE.Group();
  root.name = 'PlayerHand-club';
  const handMat = gloved ? surfaces.glove : surfaces.skin;
  const palmMat = gloved ? surfaces.glovePalm : surfaces.skin;

  const add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    trackedGeometries.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.receiveShadow = true;
    root.add(o);
    return o;
  };

  // Continuous carpal-to-metacarpal palm loft with thenar thumb pad.
  const palmProfile = [
    [0, -.072], [.029, -.070], [.032, -.052], [.037, -.028],
    [.046, -.004], [.048, .024], [.044, .044], [.026, .052], [0, .053],
  ];
  const palm = new THREE.LatheGeometry(palmProfile.map(([r, y]) => new THREE.Vector2(r, y)), 16);
  palm.scale(1, 1, .49);
  const pp = palm.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i);
    const y = pp.getY(i);
    const z = pp.getZ(i);
    const thenar = Math.max(0, -x / .048) * Math.exp(-(((y + .008) / .032) ** 2)) * .009;
    const arch = -Math.max(0, -z / .024) * Math.exp(-((x / .030) ** 2)) * Math.exp(-(((y - .015) / .028) ** 2)) * .005;
    pp.setXYZ(i, x - .002 * Math.max(0, 1 - Math.abs(y) / .05), y, z + thenar + arch);
  }
  palm.computeVertexNormals();
  add(palm, handMat);

  if (gloved) {
    // Reinforced palm grip patch and dorsal leather knuckle welt.
    const pad = new THREE.SphereGeometry(1, 10, 8);
    pad.scale(.036, .036, .012);
    add(pad, palmMat, -.003, .008, -.016);
    add(new THREE.BoxGeometry(.078, .013, .007), surfaces.gloveWelt, 0, .034, .021, -.12, 0, 0);
    add(new THREE.CylinderGeometry(.035, .036, .014, 12), surfaces.gloveWelt, 0, -.062, 0);
  }

  // Rounded wrist socket & angled twill cuff bridging cleanly into the forearm sleeve.
  const wristDome = new THREE.SphereGeometry(1, 12, 10);
  wristDome.scale(.041, .036, .036);
  add(wristDome, surfaces.cloth, -.008, -.078, 0, 0, 0, .35);
  add(new THREE.BoxGeometry(.012, .028, .008), surfaces.seam, .024, -.078, .024, 0, 0, .35);
  const btn = new THREE.SphereGeometry(1, 8, 6);
  btn.scale(.0040, .0040, .0028);
  add(btn, surfaces.button, .025, -.076, .029);

  // Four curled anatomical fingers wrapping cleanly around the rubber grip.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * .0225;
    const len = [.056, .069, .066, .050][i];
    const radius = [.0110, .0116, .0112, .0098][i];
    const pts = [
      [x, .036, .008],
      [x, .044 + len * .16, -.010],
      [x, .034 + len * .22, -.034],
      [x + .002, .012 + len * .08, -.038],
      [x + .003, .004, -.020],
    ];
    add(sculptTaperedDigit(THREE, pts, radius), handMat);
    if (!gloved) {
      add(new THREE.BoxGeometry(.011, .011, .0025), surfaces.nail, x + .002, .006, -.026, .45, 0, 0);
    }
  }

  // Opposed anatomical thumb pressing along the grip shaft.
  const thumbPts = [
    [-.035, -.012, .008],
    [-.044, .008, .016],
    [-.038, .032, .020],
    [-.024, .052, .014],
  ];
  add(sculptTaperedDigit(THREE, thumbPts, .0142), handMat);
  if (!gloved) {
    add(new THREE.BoxGeometry(.011, .013, .0025), surfaces.nail, -.026, .049, .023, -.25, -.35, -.35);
  }
  return root;
}

export function buildArticulatedReachHand(THREE, mergeGeometries, surfaces, trackedGeometries, { gloved = true } = {}) {
  const root = new THREE.Group();
  root.name = 'PlayerReachRig';
  const forearmGroup = new THREE.Group();
  forearmGroup.name = 'PlayerReachForearm';
  root.add(forearmGroup);

  const wristGroup = new THREE.Group();
  wristGroup.name = 'PlayerReachWrist';
  forearmGroup.add(wristGroup);

  const fingerGroup = new THREE.Group();
  fingerGroup.name = 'PlayerReachFingers';
  fingerGroup.position.set(0, .002, -.038);
  wristGroup.add(fingerGroup);

  const handMat = gloved ? surfaces.glove : surfaces.skin;
  const palmMat = gloved ? surfaces.glovePalm : surfaces.skin;

  const add = (parent, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    trackedGeometries.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };

  // Forearm + buttoned twill cuff (extends toward viewer +Z from wrist at origin).
  const sleeve = sculptForearmSleeve(THREE, { length: .36, wristR: .042, elbowR: .065 });
  add(forearmGroup, sleeve, surfaces.cloth, .022, -.066, .258, Math.PI / 2 - .28, 0, -.12);
  add(forearmGroup, new THREE.CylinderGeometry(.042, .045, .046, 12), surfaces.cloth, 0, -.008, .088, Math.PI / 2 - .18, 0, 0);
  add(forearmGroup, new THREE.BoxGeometry(.012, .009, .034), surfaces.seam, .034, .012, .088, -.18, 0, 0);
  const btn = new THREE.SphereGeometry(1, 8, 6);
  btn.scale(.0038, .0028, .0038);
  add(forearmGroup, btn, surfaces.button, .034, .018, .088);
  if (gloved) {
    add(forearmGroup, new THREE.CylinderGeometry(.035, .037, .018, 12), surfaces.gloveWelt, 0, -.005, .062, Math.PI / 2 - .14, 0, 0);
  }
  batchGroupByMaterial(THREE, mergeGeometries, forearmGroup, trackedGeometries);
  // Re-attach wristGroup after batching forearmGroup's meshes.
  forearmGroup.add(wristGroup);

  // Sculpted carpal wrist, dorsal metacarpal arch, palm pad and opposed thumb.
  const palm = new THREE.SphereGeometry(1, 14, 10);
  palm.scale(.044, .019, .053);
  add(wristGroup, palm, handMat, 0, 0, 0);
  const carpal = new THREE.SphereGeometry(1, 12, 8);
  carpal.scale(.033, .019, .036);
  add(wristGroup, carpal, handMat, 0, -.005, .046);
  if (gloved) {
    const pad = new THREE.SphereGeometry(1, 10, 8);
    pad.scale(.035, .010, .038);
    add(wristGroup, pad, palmMat, -.002, -.012, -.004);
    add(wristGroup, new THREE.BoxGeometry(.076, .007, .013), surfaces.gloveWelt, 0, .016, -.032, .12, 0, 0);
  }
  const thumbPts = [
    [-.035, -.004, .016],
    [-.050, -.010, -.008],
    [-.049, -.016, -.033],
    [-.038, -.018, -.052],
  ];
  add(wristGroup, sculptTaperedDigit(THREE, thumbPts, .0138), handMat);
  if (!gloved) {
    add(wristGroup, new THREE.BoxGeometry(.011, .0028, .012), surfaces.nail, -.040, -.014, -.049, .24, .35, 0);
  }
  batchGroupByMaterial(THREE, mergeGeometries, wristGroup, trackedGeometries);
  wristGroup.add(fingerGroup);

  // Four articulated fingers hinged at the MCP knuckles so reach actions can
  // spread on extension and curl around levers, valve wheels and records.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * .021;
    const len = [.053, .065, .062, .048][i];
    const drop = .011 + i * .002;
    const radius = [.0104, .0110, .0106, .0094][i];
    const pts = [
      [x, .002, 0],
      [x, -.003, -len * .45],
      [x, -drop, -len * .86],
      [x, -drop - .008, -len],
    ];
    add(fingerGroup, sculptTaperedDigit(THREE, pts, radius), handMat);
    if (!gloved) {
      add(fingerGroup, new THREE.BoxGeometry(.0115, .0028, .012), surfaces.nail, x, -drop - .005, -len - .001, .32, 0, 0);
    }
  }
  batchGroupByMaterial(THREE, mergeGeometries, fingerGroup, trackedGeometries);

  return { root, forearmGroup, wristGroup, fingerGroup };
}

// Single-atlas, single-draw viewmodel builders for chapters that budget exact
// single-draw viewmodels (Under the Green and The Final Cut) without scene lights.
export function createPlayerViewAtlas(THREE) {
  if (typeof document === 'undefined') {
    const t = new THREE.DataTexture(new Uint8Array([160, 160, 160, 255]), 1, 1);
    t.needsUpdate = true;
    return t;
  }
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const rect = (color, x, y, w, h) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };

  // Slot 0 (top-left: x=0..128, y=0..128 => UV u=0..0.5, v=0.5..1.0): twill cloth
  rect('#526d70', 0, 0, 128, 128);
  for (const [x, w] of [[8, 11], [33, 8], [64, 14], [101, 10]]) {
    for (let y = 0; y < 128; y += 16) {
      const step = (y / 16) % 3;
      rect('#455e62', x + step, y, w, 16);
      rect('#5d777a', x + w + step, y + 2, 3, 12);
      rect('#3b5358', x + step, y + 4, 2, 8);
    }
  }
  for (let y = 0; y < 128; y += 4) {
    for (let x = (y % 8); x < 128; x += 8) {
      rect('#5c7679', x, y, 2, 1);
      rect('#486266', x + 2, y + 2, 2, 1);
    }
  }

  // Slot 1 (top-right: x=128..256, y=0..128 => UV u=0.5..1.0, v=0.5..1.0): suede/leather work glove
  rect('#8d856b', 128, 0, 128, 128);
  for (const [x, y, w, h] of [[10, 16, 32, 18], [54, 12, 38, 20], [18, 60, 36, 22], [70, 56, 40, 24], [26, 98, 52, 18]]) {
    rect('#827a60', 128 + x, y, w, h);
    rect('#989075', 128 + x + 4, y + 3, w - 10, 5);
  }
  for (let y = 6; y < 128; y += 8) {
    rect('#aca488', 128 + 28, y, 2, 4);
    rect('#aca488', 128 + 96, y, 2, 4);
    rect('#6e6750', 128 + 30, y + 1, 1, 3);
  }

  // Slot 2 (bottom-left: x=0..128, y=128..256 => UV u=0..0.5, v=0..0.5): dark rubber grip & welt
  rect('#2c3a36', 0, 128, 128, 128);
  for (let y = 128; y < 256; y += 6) {
    rect('#222e2b', 0, y, 128, 2);
    rect('#364642', 0, y + 2, 128, 1);
  }

  // Slot 3 (bottom-right: x=128..256, y=128..256 => UV u=0.5..1.0, v=0..0.5): forged steel
  rect('#94a29f', 128, 128, 128, 128);
  for (let y = 128; y < 256; y += 4) {
    rect(y % 8 === 0 ? '#a8b6b3' : '#83918e', 128, y, 128, 2);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = t.magFilter = THREE.NearestFilter;
  return t;
}

function packAtlasPart(THREE, g, slot, tintHex, boneZone = 0, matrix = null) {
  const ng = g.index ? g.toNonIndexed() : g.clone();
  if (matrix) {
    ng.applyMatrix4(matrix);
    if (matrix.determinant() < 0) {
      for (const a of Object.values(ng.attributes)) {
        for (let i = 0; i < a.count; i += 3) {
          for (let c = 0; c < a.itemSize; c++) {
            const b = (i + 1) * a.itemSize + c;
            const d = (i + 2) * a.itemSize + c;
            const v = a.array[b];
            a.array[b] = a.array[d];
            a.array[d] = v;
          }
        }
      }
    }
  }
  ng.computeVertexNormals();
  const count = ng.attributes.position.count;
  const col = slot % 2;
  const row = slot < 2 ? 1 : 0;
  let uv = ng.attributes.uv;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
    ng.setAttribute('uv', uv);
  }
  for (let i = 0; i < count; i++) {
    const u = ((uv.getX(i) % 1) + 1) % 1;
    const v = ((uv.getY(i) % 1) + 1) % 1;
    uv.setXY(i, col * .5 + .02 + u * .46, row * .5 + .02 + v * .46);
  }
  const nAttr = ng.attributes.normal;
  const tint = new THREE.Color(tintHex);
  const colors = new Float32Array(count * 3);
  const zones = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const nx = nAttr.getX(i);
    const ny = nAttr.getY(i);
    const nz = nAttr.getZ(i);
    const dir = Math.max(0, -.25 * nx + .78 * ny + .56 * nz);
    const stepShade = Math.floor((.70 + .34 * dir) * 24 + .5) / 24;
    colors[i * 3] = tint.r * stepShade;
    colors[i * 3 + 1] = tint.g * stepShade;
    colors[i * 3 + 2] = tint.b * stepShade;
    zones[i] = boneZone;
  }
  ng.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  ng.setAttribute('aHandZone', new THREE.BufferAttribute(zones, 1));
  return ng;
}

export function buildSingleDrawGlovedReachGeometry(THREE, mergeGeometries) {
  const parts = [];
  const xform = new THREE.Object3D();
  const add = (g, slot, tintHex, zone, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    xform.position.set(x, y, z);
    xform.rotation.set(rx, ry, rz);
    xform.scale.set(sx, sy, sz);
    xform.updateMatrix();
    parts.push(packAtlasPart(THREE, g, slot, tintHex, zone, xform.matrix));
    g.dispose();
  };

  // Forearm sleeve, buttoned cuff & dark glove welt (zone 0)
  add(sculptForearmSleeve(THREE, { length: .35, wristR: .042, elbowR: .064 }), 0, 0xffffff, 0, .022, -.064, .250, Math.PI / 2 - .26, 0, -.12);
  add(new THREE.CylinderGeometry(.042, .045, .045, 12), 0, 0xf6fafa, 0, 0, -.008, .086, Math.PI / 2 - .16, 0, 0);
  add(new THREE.BoxGeometry(.012, .009, .034), 2, 0x9ab4b8, 0, .033, .012, .086, -.16, 0, 0);
  add(new THREE.SphereGeometry(1, 8, 6), 1, 0xbab29c, 0, .033, .018, .086, 0, 0, 0, .0038, .0028, .0038);
  add(new THREE.CylinderGeometry(.035, .037, .018, 12), 2, 0xffffff, 0, 0, -.005, .061, Math.PI / 2 - .14, 0, 0);

  // Sculpted suede/leather work glove palm (rotated so UV poles sit at wrist/knuckle
  // ends rather than the dorsal back), carpal wrist, fitted knuckle welt & opposed thumb (zone 1)
  const dorsalPalm = new THREE.SphereGeometry(1, 14, 12);
  dorsalPalm.rotateX(Math.PI / 2);
  add(dorsalPalm, 1, 0xffffff, 1, 0, 0, 0, 0, 0, 0, .043, .019, .053);
  const carpalSphere = new THREE.SphereGeometry(1, 12, 10);
  carpalSphere.rotateX(Math.PI / 2);
  add(carpalSphere, 1, 0xf5f2ea, 1, 0, -.005, .046, 0, 0, 0, .033, .019, .036);
  add(new THREE.SphereGeometry(1, 10, 8), 1, 0x766e58, 1, -.002, -.012, -.004, 0, 0, 0, .035, .010, .038);
  const weltGeo = sculptTaperedDigit(THREE, [[-.031, .012, -.031], [0, .016, -.033], [.031, .012, -.031]], .0052, { flatten: .55 });
  add(weltGeo, 2, 0xffffff, 1);
  add(
    sculptTaperedDigit(THREE, [
      [-.035, -.004, .016],
      [-.050, -.010, -.008],
      [-.049, -.016, -.033],
      [-.038, -.018, -.052],
    ], .0138),
    1,
    0xfaf6ee,
    1
  );

  // Four continuous tapered gloved fingers (zone 2: hinged at MCP knuckle z=-.038)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * .021;
    const len = [.053, .065, .062, .048][i];
    const drop = .011 + i * .002;
    const radius = [.0104, .0110, .0106, .0094][i];
    add(
      sculptTaperedDigit(THREE, [
        [x, .004, -.038],
        [x, -.001, -.038 - len * .45],
        [x, -drop, -.038 - len * .86],
        [x, -drop - .008, -.038 - len],
      ], radius),
      1,
      0xffffff,
      2
    );
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach(p => p.dispose());
  return merged;
}

export function attachReachArticulationShader(material, curlUniform) {
  material.onBeforeCompile = s => {
    s.uniforms.uHandCurl = curlUniform;
    s.vertexShader = 'attribute float aHandZone;\nuniform vec2 uHandCurl;\n' + s.vertexShader;
    s.vertexShader = s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      if (aHandZone > 1.5 && abs(uHandCurl.y) > 0.0001) {
        vec3 mcp = vec3(0.0, 0.002, -0.038);
        vec3 rel = transformed - mcp;
        float ca = cos(uHandCurl.y), sa = sin(uHandCurl.y);
        rel.yz = mat2(ca, -sa, sa, ca) * rel.yz;
        transformed = mcp + rel;
      }
      if (aHandZone > 0.5 && abs(uHandCurl.x) > 0.0001) {
        vec3 wrist = vec3(0.0, -0.005, 0.048);
        vec3 rel = transformed - wrist;
        float ca = cos(uHandCurl.x), sa = sin(uHandCurl.x);
        rel.yz = mat2(ca, -sa, sa, ca) * rel.yz;
        transformed = wrist + rel;
      }`
    );
  };
  material.customProgramCacheKey = () => 'player-single-draw-reach-v1';
}

export function buildSingleDrawGlovedClubGeometry(THREE, mergeGeometries) {
  const parts = [];
  const xform = new THREE.Object3D();
  const add = (g, slot, tintHex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, parentMat = null) => {
    xform.position.set(x, y, z);
    xform.rotation.set(rx, ry, rz);
    xform.scale.set(sx, sy, sz);
    xform.updateMatrix();
    const m = parentMat ? new THREE.Matrix4().multiplyMatrices(parentMat, xform.matrix) : xform.matrix;
    parts.push(packAtlasPart(THREE, g, slot, tintHex, 0, m));
    g.dispose();
  };

  // Forged steel shaft, ferrule, corded rubber grip & grooved iron head
  add(new THREE.CylinderGeometry(.0058, .0088, .87, 12), 3, 0xffffff, 0, -.08, 0);
  add(new THREE.CylinderGeometry(.0095, .0115, .036, 12), 2, 0xffffff, 0, -.495, 0);
  add(new THREE.CylinderGeometry(.0162, .0122, .255, 12), 2, 0xffffff, 0, .31, 0);
  for (let i = 0; i < 9; i++) {
    add(new THREE.TorusGeometry(.0155, .0014, 4, 12), 2, 0x8aa4a8, 0, .21 + i * .025, 0, Math.PI / 2, 0, 0);
  }
  add(new THREE.BoxGeometry(.168, .064, .062), 3, 0xf4f8f7, .06, -.525, 0, 0, 0, .10);
  add(new THREE.BoxGeometry(.156, .016, .068), 3, 0xd8e2e0, .06, -.550, 0, 0, 0, .10);
  for (let i = 0; i < 5; i++) {
    add(new THREE.BoxGeometry(.128, .0022, .0025), 2, 0xffffff, .06, -.545 + i * .009, .032);
  }

  // Two anatomically curled gloved hands + buttoned twill cuffs + sculpted forearms
  const handParent = new THREE.Object3D();
  for (let hIdx = 0; hIdx < 2; hIdx++) {
    const mirror = hIdx === 1 ? -1 : 1;
    handParent.position.set(-.045, hIdx === 0 ? .27 : .39, -.026);
    handParent.rotation.set(0, 0, -1.25);
    handParent.scale.set(mirror, 1, 1);
    handParent.updateMatrix();
    const hm = handParent.matrix.clone();

    const palmProfile = [
      [0, -.072], [.029, -.070], [.032, -.052], [.037, -.028],
      [.046, -.004], [.048, .024], [.044, .044], [.026, .052], [0, .053],
    ];
    const palm = new THREE.LatheGeometry(palmProfile.map(([r, y]) => new THREE.Vector2(r, y)), 14);
    palm.scale(1, 1, .49);
    add(palm, 1, 0xffffff, 0, 0, 0, 0, 0, 0, 1, 1, 1, hm);
    add(new THREE.SphereGeometry(1, 10, 8), 1, 0x766e58, -.003, .008, -.016, 0, 0, 0, .036, .036, .012, hm);
    add(new THREE.BoxGeometry(.078, .013, .007), 2, 0xffffff, 0, .034, .021, -.12, 0, 0, 1, 1, 1, hm);
    add(new THREE.CylinderGeometry(.035, .036, .014, 12), 2, 0xffffff, 0, -.062, 0, 0, 0, 0, 1, 1, 1, hm);
    const wristDome = new THREE.SphereGeometry(1, 12, 10);
    wristDome.scale(.041, .036, .036);
    add(wristDome, 0, 0xffffff, -.008, -.078, 0, 0, 0, .35, 1, 1, 1, hm);
    add(new THREE.BoxGeometry(.012, .028, .008), 2, 0x9ab4b8, .024, -.078, .024, 0, 0, .35, 1, 1, 1, hm);
    add(new THREE.SphereGeometry(1, 8, 6), 1, 0xbab29c, .025, -.076, .029, 0, 0, 0, .0040, .0040, .0028, hm);

    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .0225;
      const len = [.056, .069, .066, .050][i];
      const radius = [.0110, .0116, .0112, .0098][i];
      add(
        sculptTaperedDigit(THREE, [
          [x, .036, .008],
          [x, .044 + len * .16, -.010],
          [x, .034 + len * .22, -.034],
          [x + .002, .012 + len * .08, -.038],
          [x + .003, .004, -.020],
        ], radius),
        1,
        0xffffff,
        0, 0, 0, 0, 0, 0, 1, 1, 1, hm
      );
    }
    add(
      sculptTaperedDigit(THREE, [
        [-.035, -.012, .008],
        [-.044, .008, .016],
        [-.038, .032, .020],
        [-.024, .052, .014],
      ], .0142),
      1,
      0xfaf6ee,
      0, 0, 0, 0, 0, 0, 1, 1, 1, hm
    );

    // Sculpted twill forearm extending cleanly toward the player's shoulder
    const wristPos = new THREE.Vector3(0, -.105, 0).applyMatrix4(hm);
    const shoulderPos = new THREE.Vector3(hIdx === 0 ? .24 : -.04, -.16, .34);
    const mid = wristPos.clone().add(shoulderPos).multiplyScalar(.5);
    const dir = wristPos.clone().sub(shoulderPos);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    add(
      sculptForearmSleeve(THREE, { length: dir.length(), wristR: .043, elbowR: .064 }),
      0,
      0xf6fafa,
      mid.x, mid.y, mid.z, e.x, e.y, e.z
    );
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach(p => p.dispose());
  return merged;
}
