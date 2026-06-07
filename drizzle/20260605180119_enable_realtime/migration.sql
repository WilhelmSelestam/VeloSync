ALTER PUBLICATION supabase_realtime ADD TABLE activities, planned_workouts, event_attendees;
ALTER TABLE event_attendees REPLICA IDENTITY FULL