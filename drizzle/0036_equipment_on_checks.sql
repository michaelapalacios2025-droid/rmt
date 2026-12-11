ALTER TABLE `equipment_checks` ADD COLUMN `equipment_id` integer REFERENCES `equipment`(`id`);
--> statement-breakpoint
ALTER TABLE `equipment_checks` ADD COLUMN `equipment_ref` text DEFAULT '' NOT NULL;
