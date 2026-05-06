import { fromBinary } from "@bufbuild/protobuf";
import type { FeedMessage } from "../generated/gtfs-realtime_pb.ts";
import { FeedMessageSchema } from "../generated/gtfs-realtime_pb.ts";

const MTA_FEED_URL =
  "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/mnr%2Fgtfs-mnr";

export async function fetchFeed(): Promise<FeedMessage> {
  const response = await fetch(MTA_FEED_URL);

  if (!response.ok) {
    throw new Error(`MTA API error: ${response.status} ${response.statusText}`);
  }

  const buffer = await response.arrayBuffer();
  return fromBinary(FeedMessageSchema, new Uint8Array(buffer));
}
