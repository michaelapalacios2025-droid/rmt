ALTER TABLE `time_off_requests` ADD COLUMN `seen_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `time_off_requests` ADD COLUMN `seen_at` integer;
--> statement-breakpoint
ALTER TABLE `board_layouts` ADD COLUMN `display_mode` text;
--> statement-breakpoint
ALTER TABLE `board_layouts` ADD COLUMN `site_theme` text;
