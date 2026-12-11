ALTER TABLE `reports` ADD COLUMN `morning_note` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `morning_note_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `morning_note_at` integer;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `middle_note` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `middle_note_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `middle_note_at` integer;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `closer_note` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `closer_note_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `closer_note_at` integer;
