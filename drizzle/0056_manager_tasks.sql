CREATE TABLE `manager_tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`title` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`scope` text DEFAULT 'day' NOT NULL,
	`task_date` text NOT NULL,
	`created_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`done_by` text DEFAULT '' NOT NULL,
	`done_at` integer
);
