ALTER TABLE `employees` ADD COLUMN `can_run_equipment_check` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE `employees` SET `can_run_equipment_check` = 1 WHERE `id` IN (SELECT `inspection_assignee_id` FROM `gyms` WHERE `inspection_assignee_id` IS NOT NULL);
