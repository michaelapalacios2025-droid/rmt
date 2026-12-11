CREATE TABLE `admin_layouts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`employee_id` integer NOT NULL REFERENCES `employees`(`id`),
	`page` text NOT NULL,
	`order_json` text DEFAULT '[]' NOT NULL,
	`hidden_json` text DEFAULT '[]' NOT NULL,
	`sizes_json` text DEFAULT '{}' NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_layouts_gym_employee_page` ON `admin_layouts` (`gym_id`, `employee_id`, `page`);
