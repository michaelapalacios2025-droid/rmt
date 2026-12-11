ALTER TABLE `employees` ADD COLUMN `is_admin` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE `employees` SET `role` = 'General Manager' WHERE upper(trim(`role`)) IN ('GM', 'GENERAL MANAGER');
--> statement-breakpoint
UPDATE `employees` SET `role` = 'Assistant Manager' WHERE upper(trim(`role`)) IN ('ASSISTANT MANAGER', 'AM', 'ASST MANAGER', 'ASST. MANAGER');
--> statement-breakpoint
UPDATE `employees` SET `role` = 'Crew Member' WHERE upper(trim(`role`)) IN ('FRONT DESK', 'CREW', 'CREW MEMBER');
--> statement-breakpoint
UPDATE `employees` SET `role` = 'Trainer' WHERE upper(trim(`role`)) = 'TRAINER';
--> statement-breakpoint
UPDATE `employees` SET `role` = 'New Hire' WHERE upper(trim(`role`)) IN ('NEW HIRE', 'NEWHIRE', 'NEW-HIRE');
--> statement-breakpoint
UPDATE `employees` SET `is_admin` = 1, `role` = 'Crew Member', `can_view_command` = 1, `can_view_team_hours` = 1, `can_view_equipment_issues` = 1, `can_run_equipment_check` = 1 WHERE lower(trim(`name`)) LIKE 'michael%';
