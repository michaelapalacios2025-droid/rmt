CREATE TABLE `front_desk_words` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`employee_id` integer NOT NULL,
	`word` text DEFAULT '' NOT NULL,
	`taps_today` integer DEFAULT 0 NOT NULL,
	`taps_date` text DEFAULT '' NOT NULL,
	`lifetime_taps` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action
);
