/** Keep only opt-in published entries. */
export function onlyPublished<T extends { data: { publish: boolean } }>(
  entries: T[],
): T[] {
  return entries.filter((e) => e.data.publish === true);
}

/** Newest first. Non-mutating. */
export function sortByDateDesc<T extends { data: { date?: Date } }>(
  entries: T[],
): T[] {
  return [...entries].sort(
    (a, b) => (b.data.date?.valueOf() ?? 0) - (a.data.date?.valueOf() ?? 0),
  );
}

/** Bucket entries by their `topic`, preserving first-seen order. */
export function groupByTopic<T extends { data: { topic: string } }>(
  entries: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const entry of entries) {
    const bucket = map.get(entry.data.topic);
    if (bucket) bucket.push(entry);
    else map.set(entry.data.topic, [entry]);
  }
  return map;
}
