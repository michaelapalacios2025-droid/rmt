CREATE TABLE `equipment_checks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`date` text NOT NULL,
	`shift_start_time` text DEFAULT '' NOT NULL,
	`time_completed` text,
	`staff_name` text DEFAULT '' NOT NULL,
	`floor_area` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`result` text,
	`follow_up_notes` text DEFAULT '' NOT NULL,
	`follow_up_needed` integer DEFAULT 0 NOT NULL,
	`signed_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`submitted_at` integer,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `equipment_check_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`check_id` integer NOT NULL,
	`label` text NOT NULL,
	`guidance` text DEFAULT '' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`result` text DEFAULT 'pending' NOT NULL,
	FOREIGN KEY (`check_id`) REFERENCES `equipment_checks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `equipment_check_issues` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`check_id` integer NOT NULL,
	`equipment_id` integer,
	`machine_ref` text NOT NULL,
	`condition` text DEFAULT '' NOT NULL,
	`action_taken` text DEFAULT '' NOT NULL,
	`safety_defect` integer DEFAULT 0 NOT NULL,
	`notified` text DEFAULT '' NOT NULL,
	`photo_blob_key` text,
	`status` text DEFAULT 'open' NOT NULL,
	`resolved_by` text DEFAULT '' NOT NULL,
	`resolved_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`check_id`) REFERENCES `equipment_checks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`equipment_id`) REFERENCES `equipment`(`id`) ON UPDATE no action ON DELETE no action
);
