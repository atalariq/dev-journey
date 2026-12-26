/** Keep only opt-in published entries. */
export function onlyPublished<T extends { data: { publish: boolean } }>(
  entries: T[],
) {
  return entries.filter(
    (entry): entry is T & { data: { publish: true } } => entry.data.publish === true,
  );
}

/** Newest first. Non-mutating. */
export function sortByDateDesc<T extends { data: { date?: Date } }>(
  entries: T[],
): T[] {
  return [...entries].sort(
    (a, b) => (b.data.date?.valueOf() ?? 0) - (a.data.date?.valueOf() ?? 0),
  );
}

/** Bucket entries by their `topic`, preserving first-seen order.
 *  Entries with no topic are filed under `'untagged'`. */
export function groupByTopic<T extends { data: { topic?: string } }>(
  entries: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const entry of entries) {
    const key = entry.data.topic ?? "untagged";
    const bucket = map.get(key);
    if (bucket) bucket.push(entry);
    else map.set(key, [entry]);
  }
  return map;
}

const editorialDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeZone: "Asia/Jakarta",
});

export function formatDate(date: Date): string {
  return editorialDate.format(date);
}
