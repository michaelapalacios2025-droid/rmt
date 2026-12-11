CREATE TABLE `board_layouts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`employee_id` integer NOT NULL REFERENCES `employees`(`id`),
	`order_json` text DEFAULT '[]' NOT NULL,
	`hidden_json` text DEFAULT '[]' NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `board_layouts_gym_employee` ON `board_layouts` (`gym_id`, `employee_id`);
