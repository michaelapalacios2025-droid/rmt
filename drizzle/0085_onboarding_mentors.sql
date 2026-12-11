CREATE TABLE `onboarding_mentors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`mentee_employee_id` integer NOT NULL REFERENCES `employees`(`id`),
	`mentee_name` text DEFAULT '' NOT NULL,
	`mentor_employee_id` integer NOT NULL REFERENCES `employees`(`id`),
	`mentor_name` text DEFAULT '' NOT NULL,
	`assigned_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `onboarding_mentors_gym` ON `onboarding_mentors` (`gym_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX `onboarding_mentors_mentee` ON `onboarding_mentors` (`gym_id`, `mentee_employee_id`);
