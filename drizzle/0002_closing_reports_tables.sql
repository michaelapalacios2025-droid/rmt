DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE gyms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE checklist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gym_id INTEGER NOT NULL REFERENCES gyms(id),
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gym_id INTEGER NOT NULL REFERENCES gyms(id),
  date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  closer_name TEXT NOT NULL DEFAULT '',
  closer_initials TEXT NOT NULL DEFAULT '',
  till_expected_cents INTEGER,
  till_counted_cents INTEGER,
  members_joined INTEGER,
  members_cancelled INTEGER,
  equipment_note TEXT NOT NULL DEFAULT '',
  incidents_note TEXT NOT NULL DEFAULT '',
  feedback_note TEXT NOT NULL DEFAULT '',
  handoff_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  submitted_at INTEGER
);
--> statement-breakpoint
CREATE UNIQUE INDEX reports_gym_date_idx ON reports (gym_id, date);
--> statement-breakpoint
CREATE TABLE report_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL REFERENCES reports(id),
  item_id INTEGER REFERENCES checklist_items(id),
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'pending',
  note TEXT NOT NULL DEFAULT ''
);
