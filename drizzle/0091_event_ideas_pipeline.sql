CREATE TABLE `event_ideas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`proposed_date` text DEFAULT '' NOT NULL,
	`proposed_start_time` text DEFAULT '' NOT NULL,
	`cost_cents` integer,
	`visibility` text DEFAULT 'team' NOT NULL,
	`status` text DEFAULT 'under_review' NOT NULL,
	`submitted_by_employee_id` integer REFERENCES `employees`(`id`),
	`submitted_by_name` text DEFAULT '' NOT NULL,
	`decided_by` text DEFAULT '' NOT NULL,
	`decided_at` integer,
	`decision_note` text DEFAULT '' NOT NULL,
	`gym_event_id` integer REFERENCES `gym_events`(`id`),
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `event_idea_files` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`idea_id` integer NOT NULL REFERENCES `event_ideas`(`id`),
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`file_name` text DEFAULT '' NOT NULL,
	`blob_key` text NOT NULL,
	`mime_type` text DEFAULT '' NOT NULL,
	`size_bytes` integer DEFAULT 0 NOT NULL,
	`uploaded_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `event_rsvps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`idea_id` integer REFERENCES `event_ideas`(`id`),
	`gym_event_id` integer REFERENCES `gym_events`(`id`),
	`first_name` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`contact_method` text DEFAULT 'text' NOT NULL,
	`added_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
