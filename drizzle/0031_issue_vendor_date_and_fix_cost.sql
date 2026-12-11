ALTER TABLE `equipment_check_issues` ADD COLUMN `vendor_scheduled_date` text;
--> statement-breakpoint
ALTER TABLE `equipment_check_issues` ADD COLUMN `fix_cost_cents` integer;
