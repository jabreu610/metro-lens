export interface EnrichedStopUpdate {
  stopId: string;
  stopName: string;
  stopLat: number;
  stopLon: number;
  track: string;
  arrivalDelay: number | undefined;
  departureDelay: number | undefined;
  arrivalTime: bigint | undefined;
  departureTime: bigint | undefined;
  scheduleRelationship: string;
}

export interface EnrichedTrip {
  tripId: string;
  routeId: string;
  routeShortName: string;
  routeLongName: string;
  routeColor: string;
  routeTextColor: string;
  tripHeadsign: string;
  tripShortName: string;
  directionId: number;
  peakOffpeak: string;
  vehicleId: string | undefined;
  vehicleLabel: string | undefined;
  timestamp: bigint | undefined;
  delay: number | undefined;
  stopUpdates: EnrichedStopUpdate[];
  vehiclePosition?: {
    lat: number;
    lon: number;
    bearing: number | undefined;
    speed: number | undefined;
    currentStopId: string | undefined;
    currentStopName: string | undefined;
  };
}
