CREATE TABLE `onboarding_progress` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`employee_id` integer NOT NULL REFERENCES `employees`(`id`),
	`sso_signed_in_at` integer,
	`chatgpt_status` text DEFAULT 'not_asked' NOT NULL,
	`chatgpt_key_id` integer REFERENCES `gateway_keys`(`id`),
	`chatgpt_confirmed_at` integer,
	`completed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `onboarding_progress_gym_employee` ON `onboarding_progress` (`gym_id`, `employee_id`);
