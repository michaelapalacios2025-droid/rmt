ALTER TABLE `manager_tasks` ADD COLUMN `audience` text DEFAULT 'team' NOT NULL;
--> statement-breakpoint
CREATE TABLE `manager_task_assignees` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`task_id` integer NOT NULL REFERENCES `manager_tasks`(`id`),
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`employee_id` integer REFERENCES `employees`(`id`),
	`name` text NOT NULL,
	`created_at` integer NOT NULL
);
