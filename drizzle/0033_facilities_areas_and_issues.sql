CREATE TABLE `facility_areas` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`name` text NOT NULL,
	`issue_types_json` text DEFAULT '[]' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`suggested` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `facility_issues` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`area_id` integer,
	`area_name` text NOT NULL,
	`issue_type` text NOT NULL,
	`location_detail` text DEFAULT '' NOT NULL,
	`condition` text DEFAULT '' NOT NULL,
	`photo_blob_key` text,
	`urgency` integer,
	`reported_by` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`review_status` text DEFAULT 'not_started' NOT NULL,
	`handled_by` text DEFAULT 'vendor' NOT NULL,
	`estimated_fix_date` text,
	`vendor_scheduled_date` text,
	`fix_cost_cents` integer,
	`review_by` text DEFAULT '' NOT NULL,
	`review_updated_at` integer,
	`resolved_by` text DEFAULT '' NOT NULL,
	`resolved_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`area_id`) REFERENCES `facility_areas`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Bathrooms', '["Door locks","Ventilation","Mold","Flushing","Plumbing"]', 0, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Floors', '["Cracked floors"]', 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Glass & mirrors', '["Broken glass"]', 2, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Windows & vinyl', '["Window damage","Mold on the vinyl","Windows need cleaning"]', 3, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Outside & signage', '["Vegetation needs trimming","Other exterior issues"]', 4, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Front entrance', '["Entrance lights out","Other entrance issues"]', 5, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'TVs', '["TV gone bad"]', 6, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Water fountains', '["Fountain out of order","Fountain not running right"]', 7, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Refrigerators', '["Fridge gone bad"]', 8, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Doors & handles', '["Door handle worn out","Door handle not working"]', 9, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `created_at`) SELECT `id`, 'Keys', '["Key lost","Key gone rogue"]', 10, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Speakers & sound', '["Speaker blown out"]', 11, 1, 0, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Network & Wi-Fi', '["Connectivity issues"]', 12, 1, 0, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Walls & drywall', '["Hole in the wall","Wall damage"]', 13, 1, 0, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Brand artwork & murals', '["Artwork faded","Artwork damaged","Needs the artist back"]', 14, 1, 0, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'HVAC & air conditioning', '["AC not cooling","Unit down","Thermostat issues"]', 16, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Interior lighting', '["Lights out inside"]', 17, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Locker rooms', '["Lockers damaged","Benches damaged","Hooks damaged"]', 18, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Showers', '["Shower heads","Drains","Water temperature"]', 19, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Parking lot', '["Potholes","Faded lines","Lot lighting","Gate issues"]', 20, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Ceiling', '["Leaks from the ceiling","Ceiling stains","Damaged tiles"]', 15, 1, 0, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Safety gear', '["Fire extinguishers","Exit signs","AED","First aid kit"]', 22, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Sanitation stations', '["Spray bottles","Towel dispensers","Sanitizer dispensers"]', 23, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Entry & check-in', '["Turnstile / gate","Check-in scanner"]', 24, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `facility_areas` (`gym_id`, `name`, `issue_types_json`, `sort_order`, `active`, `suggested`, `created_at`) SELECT `id`, 'Pest sightings', '["Bugs or pests spotted"]', 25, 1, 1, (strftime('%s', 'now') * 1000) FROM `gyms`;
