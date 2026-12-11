ALTER TABLE `machine_issues` ADD COLUMN `source` text DEFAULT 'issues' NOT NULL;
--> statement-breakpoint
ALTER TABLE `machine_issues` ADD COLUMN `source_report_id` integer REFERENCES `check_reports`(`id`);
--> statement-breakpoint
ALTER TABLE `machine_issues` ADD COLUMN `source_shift` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `machine_issues` ADD COLUMN `converted_check_id` integer REFERENCES `equipment_checks`(`id`);
