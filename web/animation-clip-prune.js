// Prune redundant GLB animation tracks and collapse constant tracks to 1 keyframe.
// A track is dropped from a clip set only when it is constant AND equal to the
// target node's rest pose across EVERY clip in the set, preserving exact
// AnimationMixer crossfade blending weights between clips.

function parseTrackBinding(trackName) {
  const dot = trackName.lastIndexOf('.');
  if (dot <= 0) return null;
  const nodeName = trackName.slice(0, dot);
  const prop = trackName.slice(dot + 1);
  if (prop !== 'position' && prop !== 'quaternion' && prop !== 'scale') return null;
  return { nodeName, prop };
}

function isConstantTrack(values, stride, isQuat, eps) {
  const count = values.length / stride;
  if (count <= 1) return true;
  if (isQuat) {
    const x0 = values[0], y0 = values[1], z0 = values[2], w0 = values[3];
    for (let i = stride; i < values.length; i += stride) {
      const dot = x0 * values[i] + y0 * values[i + 1] + z0 * values[i + 2] + w0 * values[i + 3];
      const sign = dot < 0 ? -1 : 1;
      if (
        Math.abs(x0 - sign * values[i]) > eps ||
        Math.abs(y0 - sign * values[i + 1]) > eps ||
        Math.abs(z0 - sign * values[i + 2]) > eps ||
        Math.abs(w0 - sign * values[i + 3]) > eps
      ) return false;
    }
    return true;
  }
  for (let i = stride; i < values.length; i += stride) {
    for (let c = 0; c < stride; c++) {
      if (Math.abs(values[c] - values[i + c]) > eps) return false;
    }
  }
  return true;
}

function matchesRestValue(node, prop, values, eps) {
  if (prop === 'quaternion') {
    const q = node.quaternion;
    const dot = q.x * values[0] + q.y * values[1] + q.z * values[2] + q.w * values[3];
    const sign = dot < 0 ? -1 : 1;
    return (
      Math.abs(q.x - sign * values[0]) <= eps &&
      Math.abs(q.y - sign * values[1]) <= eps &&
      Math.abs(q.z - sign * values[2]) <= eps &&
      Math.abs(q.w - sign * values[3]) <= eps
    );
  }
  const v = node[prop];
  return (
    Math.abs(v.x - values[0]) <= eps &&
    Math.abs(v.y - values[1]) <= eps &&
    Math.abs(v.z - values[2]) <= eps
  );
}

function indexNodes(root) {
  const byName = new Map();
  if (!root) return byName;
  root.traverse(o => {
    if (o.name && !byName.has(o.name)) byName.set(o.name, o);
  });
  return byName;
}

export function pruneAnimationClips(clips, root, { epsilon = 1e-5 } = {}) {
  const stats = { clips: 0, tracksBefore: 0, tracksAfter: 0, prunedTracks: 0, collapsedTracks: 0 };
  if (!Array.isArray(clips) || !clips.length) return stats;
  stats.clips = clips.length;

  const nodes = indexNodes(root);
  // A track name can only be dropped if EVERY clip that touches it has it
  // constant AND matching the target node's rest pose.
  const canDrop = new Map();
  const trackInfo = new Map();

  for (const clip of clips) {
    if (!clip?.tracks) continue;
    stats.tracksBefore += clip.tracks.length;
    for (const track of clip.tracks) {
      const stride = track.getValueSize ? track.getValueSize() : (track.values.length / Math.max(1, track.times.length));
      const binding = parseTrackBinding(track.name);
      const isQuat = binding?.prop === 'quaternion';
      const constant = track.times.length > 0 && isConstantTrack(track.values, stride, isQuat, epsilon);
      const node = binding ? nodes.get(binding.nodeName) : null;
      const matchesRest = !!(constant && node && matchesRestValue(node, binding.prop, track.values, epsilon));
      trackInfo.set(track, { stride, constant, matchesRest });
      const prev = canDrop.get(track.name);
      canDrop.set(track.name, prev === undefined ? matchesRest : (prev && matchesRest));
    }
  }

  for (const clip of clips) {
    if (!clip?.tracks) continue;
    const kept = [];
    for (const track of clip.tracks) {
      const info = trackInfo.get(track);
      if (info?.matchesRest && canDrop.get(track.name)) {
        stats.prunedTracks++;
        continue;
      }
      if (info?.constant && track.times.length > 1) {
        track.times = track.times.slice(0, 1);
        track.values = track.values.slice(0, info.stride);
        stats.collapsedTracks++;
      }
      kept.push(track);
    }
    clip.tracks = kept;
    stats.tracksAfter += kept.length;
  }

  return stats;
}

export function pruneAnimationClip(clip, root, options) {
  return pruneAnimationClips(clip ? [clip] : [], root, options);
}
