import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { onlyPublished, sortByDateDesc } from "../lib/collections";

export async function GET(context: APIContext) {
  const logs = sortByDateDesc(onlyPublished(await getCollection("log")));
  return rss({
    title: "Journey — Atalariq",
    description: "Jurnal mingguan dan catatan dari perjalanan belajar.",
    site: context.site!,
    items: logs.map((entry) => ({
      title: entry.data.title!,
      pubDate: entry.data.date!,
      description: entry.data.summary ?? "",
      link: `/log/${entry.id}/`,
    })),
  });
}
