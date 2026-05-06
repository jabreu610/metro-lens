import type { FeedMessage } from "../generated/gtfs-realtime_pb.ts";
import type { StaticIndex } from "../types/gtfs-static.ts";
import type { EnrichedStopUpdate, EnrichedTrip } from "../types/enriched.ts";

export function enrichFeed(feed: FeedMessage, index: StaticIndex): EnrichedTrip[] {
  // Pre-index vehicle positions by trip_id for O(1) lookup during TripUpdate processing
  const vehicleByTripId = new Map<string, { lat: number; lon: number; bearing: number; speed: number; stopId: string }>();
  for (const entity of feed.entity) {
    const vp = entity.vehicle;
    if (vp?.trip?.tripId && vp.position) {
      vehicleByTripId.set(vp.trip.tripId, {
        lat: vp.position.latitude,
        lon: vp.position.longitude,
        bearing: vp.position.bearing,
        speed: vp.position.speed,
        stopId: vp.stopId,
      });
    }
  }

  const enriched: EnrichedTrip[] = [];

  for (const entity of feed.entity) {
    if (!entity.tripUpdate) continue;
    const tu = entity.tripUpdate;
    const tripId = tu.trip?.tripId;
    if (!tripId) continue;

    const tripRecord = index.trips.get(tripId);
    // Fall back to the routeId embedded in the RT feed when the static trip isn't found
    const rtRouteId = tu.trip?.routeId ?? "";
    const routeRecord =
      (tripRecord ? index.routes.get(tripRecord.route_id) : undefined) ??
      (rtRouteId ? index.routes.get(rtRouteId) : undefined);

    const stopUpdates: EnrichedStopUpdate[] = tu.stopTimeUpdate.map((stu) => {
      const stopId = stu.stopId;
      const stopRecord = index.stops.get(stopId);
      return {
        stopId,
        stopName: stopRecord?.stop_name ?? stopId,
        stopLat: stopRecord ? parseFloat(stopRecord.stop_lat) : 0,
        stopLon: stopRecord ? parseFloat(stopRecord.stop_lon) : 0,
        track: "",
        arrivalDelay: stu.arrival?.delay,
        departureDelay: stu.departure?.delay,
        arrivalTime: stu.arrival?.time,
        departureTime: stu.departure?.time,
        scheduleRelationship: stu.scheduleRelationship.toString(),
      };
    });

    // Enrich track numbers from static schedule (one map lookup per trip)
    const staticStopTimes = index.stopTimes.get(tripId);
    if (staticStopTimes) {
      const trackByStopId = new Map(staticStopTimes.map((st) => [st.stop_id, st.track]));
      for (const su of stopUpdates) {
        su.track = trackByStopId.get(su.stopId) ?? "";
      }
    }

    const vpData = vehicleByTripId.get(tripId);
    let vehiclePosition: EnrichedTrip["vehiclePosition"];
    if (vpData) {
      const currentStop = vpData.stopId ? index.stops.get(vpData.stopId) : undefined;
      vehiclePosition = {
        lat: vpData.lat,
        lon: vpData.lon,
        bearing: vpData.bearing || undefined,
        speed: vpData.speed || undefined,
        currentStopId: vpData.stopId || undefined,
        currentStopName: currentStop?.stop_name,
      };
    }

    enriched.push({
      tripId,
      routeId: tripRecord?.route_id ?? tu.trip?.routeId ?? "",
      routeShortName: routeRecord?.route_short_name ?? "",
      routeLongName: routeRecord?.route_long_name ?? "",
      routeColor: routeRecord?.route_color ?? "",
      routeTextColor: routeRecord?.route_text_color ?? "",
      tripHeadsign: tripRecord?.trip_headsign ?? "",
      tripShortName: tripRecord?.trip_short_name ?? "",
      directionId: tripRecord ? parseInt(tripRecord.direction_id) : 0,
      peakOffpeak: tripRecord?.peak_offpeak ?? "",
      vehicleId: tu.vehicle?.id || undefined,
      vehicleLabel: tu.vehicle?.label || undefined,
      timestamp: tu.timestamp || undefined,
      delay: tu.delay || undefined,
      stopUpdates,
      vehiclePosition,
    });
  }

  return enriched;
}
