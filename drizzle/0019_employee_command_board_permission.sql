ALTER TABLE `employees` ADD COLUMN `can_view_command` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE `employees` SET `can_view_command` = 1 WHERE `role` = 'GM' OR `name` IN ('Sammie', 'Samantha', 'Michael');
