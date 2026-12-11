ALTER TABLE `gyms` ADD COLUMN `google_client_id` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `employees` ADD COLUMN `google_sub` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE `google_link_requests` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
  `google_sub` text NOT NULL DEFAULT '',
  `google_name` text NOT NULL DEFAULT '',
  `google_email` text NOT NULL DEFAULT '',
  `employee_id` integer REFERENCES `employees`(`id`),
  `status` text NOT NULL DEFAULT 'pending',
  `picked_at` integer,
  `decided_by` text NOT NULL DEFAULT '',
  `decided_at` integer,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `google_link_requests_gym_sub` ON `google_link_requests` (`gym_id`, `google_sub`);
