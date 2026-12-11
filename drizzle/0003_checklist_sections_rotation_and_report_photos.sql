ALTER TABLE checklist_items ADD COLUMN section TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE checklist_items ADD COLUMN day_of_week INTEGER;
--> statement-breakpoint
ALTER TABLE report_checks ADD COLUMN section TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
CREATE TABLE report_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL REFERENCES reports(id),
  blob_key TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
