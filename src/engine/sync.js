// Logika keputusan sinkronisasi progres lokal ↔ cloud (murni, mudah diuji).

export function isFresh(s) {
  return !s || ((s.xp || 0) === 0 && (s.totals?.att || 0) === 0 && Object.keys(s.lessons || {}).length === 0 && (s.exams || []).length === 0);
}

/**
 * local: state lokal, remote: { state, updated_at } | null, userId: id akun yang masuk.
 * return 'push' | 'pull' | 'ask' | 'none'
 */
export function decideSync(local, remote, userId) {
  const otherUser = !!local?.cloud?.userId && local.cloud.userId !== userId && !isFresh(local);
  if (!remote || !remote.state) return otherUser ? 'ask' : 'push';
  const r = remote.state;
  if (isFresh(local)) return 'pull';
  if (isFresh(r)) return 'push';
  const linked = local.cloud?.userId === userId;
  const syncedAt = local.cloud?.syncedAt || 0;
  const remoteAt = r.updatedAt || Date.parse(remote.updated_at) || 0;
  const localAt = local.updatedAt || 0;
  if (linked) {
    const remoteChanged = remoteAt > syncedAt + 1000;
    const localChanged = localAt > syncedAt + 1000;
    if (!remoteChanged && !localChanged) return 'none';
    if (!remoteChanged) return 'push';
    if (!localChanged) return 'pull';
    return 'ask';
  }
  return 'ask';
}

export function summary(s) {
  return { xp: s?.xp || 0, att: s?.totals?.att || 0, topics: Object.values(s?.topics || {}).filter((t) => t.level >= 2).length, updatedAt: s?.updatedAt || null };
}
