import { resolve } from "node:path";
import { loadStaticIndex } from "./src/loader/staticLoader.ts";
import { fetchFeed } from "./src/client/feedClient.ts";
import { enrichFeed } from "./src/enricher/enricher.ts";

const CSV_DIR = resolve(import.meta.dir, "csv");

const bigintReplacer = (_: string, v: unknown) =>
  typeof v === "bigint" ? v.toString() : v;

async function main() {
  console.log("Loading static GTFS data and fetching live feed...");

  const [index, feed] = await Promise.all([
    loadStaticIndex(CSV_DIR),
    fetchFeed(),
  ]);

  console.log(`Feed timestamp: ${feed.header?.timestamp}`);
  console.log(`Total entities: ${feed.entity.length}`);

  const enriched = enrichFeed(feed, index);
  console.log(`Enriched trips: ${enriched.length}\n`);

  for (const trip of enriched.slice(0, 3)) {
    console.log(JSON.stringify(trip, bigintReplacer, 2));
    console.log("---");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
