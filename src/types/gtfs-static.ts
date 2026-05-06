export interface AgencyRecord {
  agency_id: string;
  agency_name: string;
  agency_url: string;
  agency_timezone: string;
  agency_phone: string;
  agency_lang: string;
}

export interface RouteRecord {
  route_id: string;
  agency_id: string;
  route_short_name: string;
  route_long_name: string;
  route_desc: string;
  route_type: string;
  route_url: string;
  route_color: string;
  route_text_color: string;
}

export interface StopRecord {
  stop_id: string;
  stop_code: string;
  stop_name: string;
  stop_desc: string;
  stop_lat: string;
  stop_lon: string;
  zone_id: string;
  stop_url: string;
  location_type: string;
  parent_station: string;
  wheelchair_boarding: string;
}

export interface TripRecord {
  route_id: string;
  service_id: string;
  trip_id: string;
  trip_headsign: string;
  trip_short_name: string;
  direction_id: string;
  block_id: string;
  shape_id: string;
  wheelchair_accessible: string;
  peak_offpeak: string;
}

export interface StopTimeRecord {
  trip_id: string;
  arrival_time: string;
  departure_time: string;
  stop_id: string;
  stop_sequence: string;
  pickup_type: string;
  drop_off_type: string;
  track: string;
  note_id: string;
}

export interface CalendarDateRecord {
  service_id: string;
  date: string;
  exception_type: string;
}

export interface TransferRecord {
  from_stop_id: string;
  to_stop_id: string;
  from_route_id: string;
  to_route_id: string;
  from_trip_id: string;
  to_trip_id: string;
  transfer_type: string;
  min_transfer_time: string;
}

export interface NoteRecord {
  note_id: string;
  note_mark: string;
  note_title: string;
  note_desc: string;
}

export interface StaticIndex {
  agencies: Map<string, AgencyRecord>;
  routes: Map<string, RouteRecord>;
  stops: Map<string, StopRecord>;
  trips: Map<string, TripRecord>;
  stopTimes: Map<string, StopTimeRecord[]>;
  calendarDates: Map<string, CalendarDateRecord[]>;
  notes: Map<string, NoteRecord>;
}
