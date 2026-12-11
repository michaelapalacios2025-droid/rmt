CREATE TABLE `playbook_files` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
  `kind` text DEFAULT 'sop' NOT NULL,
  `title` text NOT NULL,
  `file_name` text DEFAULT '' NOT NULL,
  `blob_key` text NOT NULL,
  `mime_type` text DEFAULT 'application/pdf' NOT NULL,
  `size_bytes` integer DEFAULT 0 NOT NULL,
  `uploaded_by` text DEFAULT '' NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `playbook_acknowledgements` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
  `target_kind` text DEFAULT 'doc' NOT NULL,
  `target_id` integer NOT NULL,
  `employee_id` integer REFERENCES `employees`(`id`),
  `employee_name` text DEFAULT '' NOT NULL,
  `created_at` integer NOT NULL
);
