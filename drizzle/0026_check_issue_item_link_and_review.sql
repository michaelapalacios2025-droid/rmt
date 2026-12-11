ALTER TABLE `equipment_check_issues` ADD COLUMN `item_id` integer REFERENCES `equipment_check_items`(`id`);
--> statement-breakpoint
ALTER TABLE `equipment_check_issues` ADD COLUMN `review_status` text DEFAULT 'not_started' NOT NULL;
--> statement-breakpoint
ALTER TABLE `equipment_check_issues` ADD COLUMN `estimated_fix_date` text;
--> statement-breakpoint
ALTER TABLE `equipment_check_issues` ADD COLUMN `review_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `equipment_check_issues` ADD COLUMN `review_updated_at` integer;
