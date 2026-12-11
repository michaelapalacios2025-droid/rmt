ALTER TABLE `employees` ADD COLUMN `can_view_team_hours` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE `employees` SET `can_view_team_hours` = 1 WHERE `role` = 'GM' OR trim(`name`) IN ('Sammie', 'Samantha', 'Michael', 'Oreste');
