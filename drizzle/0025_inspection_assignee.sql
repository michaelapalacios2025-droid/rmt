ALTER TABLE `gyms` ADD COLUMN `inspection_assignee_id` integer REFERENCES `employees`(`id`);
--> statement-breakpoint
ALTER TABLE `gyms` ADD COLUMN `inspection_assignee_name` text DEFAULT '' NOT NULL;
--> statement-breakpoint
UPDATE `gyms` SET `inspection_assignee_id` = (SELECT `id` FROM `employees` WHERE `employees`.`gym_id` = `gyms`.`id` AND trim(`employees`.`name`) = 'Oreste' AND `employees`.`active` = 1 ORDER BY `employees`.`id` LIMIT 1), `inspection_assignee_name` = 'Oreste' WHERE EXISTS (SELECT 1 FROM `employees` WHERE `employees`.`gym_id` = `gyms`.`id` AND trim(`employees`.`name`) = 'Oreste' AND `employees`.`active` = 1);
