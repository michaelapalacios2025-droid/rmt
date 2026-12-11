ALTER TABLE `restock_alerts` ADD COLUMN `assigned_to_name` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `assigned_to_employee_id` integer REFERENCES employees(id);
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `assigned_shift_date` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `assigned_shift_start` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `assigned_shift_end` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `assigned_at` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `last_pass_reason` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `last_pass_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `last_pass_at` integer;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `assigned_to_name` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `assigned_to_employee_id` integer REFERENCES employees(id);
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `assigned_shift_date` text;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `assigned_shift_start` text;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `assigned_shift_end` text;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `assigned_at` integer;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `last_pass_reason` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `last_pass_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `surprise_deliveries` ADD COLUMN `last_pass_at` integer;
--> statement-breakpoint
CREATE TABLE `putaway_pass_offs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES gyms(id),
	`alert_id` integer REFERENCES restock_alerts(id),
	`surprise_id` integer REFERENCES surprise_deliveries(id),
	`item` text DEFAULT '' NOT NULL,
	`passed_by` text DEFAULT '' NOT NULL,
	`passed_by_employee_id` integer REFERENCES employees(id),
	`reason` text DEFAULT '' NOT NULL,
	`assigned_to_name` text DEFAULT '' NOT NULL,
	`assigned_to_employee_id` integer REFERENCES employees(id),
	`assigned_shift_date` text,
	`assigned_shift_start` text,
	`assigned_shift_end` text,
	`created_at` integer NOT NULL
);
