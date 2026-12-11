ALTER TABLE `restock_alerts` ADD COLUMN `escalated_at` integer;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `escalated_at` integer;
--> statement-breakpoint
CREATE TABLE `putaway_notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES gyms(id),
	`alert_id` integer REFERENCES restock_alerts(id),
	`surprise_id` integer REFERENCES surprise_deliveries(id),
	`item` text DEFAULT '' NOT NULL,
	`employee_id` integer REFERENCES employees(id),
	`recipient_name` text NOT NULL,
	`kind` text DEFAULT 'assigned' NOT NULL,
	`channel` text DEFAULT 'in_app' NOT NULL,
	`push_sent_at` integer,
	`seen_at` integer,
	`created_at` integer NOT NULL
);
