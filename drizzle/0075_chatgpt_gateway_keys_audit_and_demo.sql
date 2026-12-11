CREATE TABLE `gateway_keys` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
  `employee_id` integer REFERENCES `employees`(`id`),
  `person_name` text NOT NULL DEFAULT '',
  `label` text NOT NULL DEFAULT '',
  `scope` text NOT NULL DEFAULT 'read',
  `key_prefix` text NOT NULL DEFAULT '',
  `key_hash` text NOT NULL DEFAULT '',
  `created_by` text NOT NULL DEFAULT '',
  `created_at` integer NOT NULL,
  `last_used_at` integer,
  `revoked_at` integer,
  `revoked_by` text NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE `gateway_audit_log` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
  `key_id` integer REFERENCES `gateway_keys`(`id`),
  `person_name` text NOT NULL DEFAULT '',
  `action` text NOT NULL DEFAULT '',
  `detail` text NOT NULL DEFAULT '',
  `success` integer NOT NULL DEFAULT 1,
  `created_at` integer NOT NULL
);
