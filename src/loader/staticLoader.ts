import type {
  AgencyRecord,
  CalendarDateRecord,
  NoteRecord,
  RouteRecord,
  StaticIndex,
  StopRecord,
  StopTimeRecord,
  TripRecord,
} from "../types/gtfs-static.ts";

// Simple CSV parser — assumes no embedded commas or newlines in field values,
// which holds for MNR GTFS data where free-text fields are always empty.
function parseCSV<T>(text: string): T[] {
  const lines = text.split("\n");
  const headers = lines[0]!.trim().split(",");
  const records: T[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line) continue;
    const values = line.split(",");
    const record: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      record[headers[j]!] = values[j] ?? "";
    }
    records.push(record as T);
  }
  return records;
}

function toMap<T>(records: T[], getKey: (r: T) => string): Map<string, T> {
  const map = new Map<string, T>();
  for (const r of records) map.set(getKey(r), r);
  return map;
}

export async function loadStaticIndex(csvDir: string): Promise<StaticIndex> {
  const path = (file: string) => `${csvDir}/${file}`;

  const [
    agencyText,
    routesText,
    stopsText,
    tripsText,
    stopTimesText,
    calendarDatesText,
    notesText,
  ] = await Promise.all([
    Bun.file(path("agency.txt")).text(),
    Bun.file(path("routes.txt")).text(),
    Bun.file(path("stops.txt")).text(),
    Bun.file(path("trips.txt")).text(),
    Bun.file(path("stop_times.txt")).text(),
    Bun.file(path("calendar_dates.txt")).text(),
    Bun.file(path("notes.txt")).text(),
  ]);

  const agencies = toMap(parseCSV<AgencyRecord>(agencyText), (r) => r.agency_id);
  const routes = toMap(parseCSV<RouteRecord>(routesText), (r) => r.route_id);
  const stops = toMap(parseCSV<StopRecord>(stopsText), (r) => r.stop_id);
  const trips = toMap(parseCSV<TripRecord>(tripsText), (r) => r.trip_id);
  const notes = toMap(parseCSV<NoteRecord>(notesText), (r) => r.note_id);

  const calendarDates = new Map<string, CalendarDateRecord[]>();
  for (const r of parseCSV<CalendarDateRecord>(calendarDatesText)) {
    const arr = calendarDates.get(r.service_id) ?? [];
    arr.push(r);
    calendarDates.set(r.service_id, arr);
  }

  const stopTimes = new Map<string, StopTimeRecord[]>();
  for (const r of parseCSV<StopTimeRecord>(stopTimesText)) {
    const arr = stopTimes.get(r.trip_id) ?? [];
    arr.push(r);
    stopTimes.set(r.trip_id, arr);
  }
  for (const arr of stopTimes.values()) {
    arr.sort((a, b) => parseInt(a.stop_sequence) - parseInt(b.stop_sequence));
  }

  return { agencies, routes, stops, trips, stopTimes, calendarDates, notes };
}
