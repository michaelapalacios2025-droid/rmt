ALTER TABLE `event_ideas` ADD COLUMN `audience` text DEFAULT 'everyone' NOT NULL;
--> statement-breakpoint
ALTER TABLE `event_ideas` ADD COLUMN `audience_custom` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `event_ideas` ADD COLUMN `team_interest` text DEFAULT 'not_sure' NOT NULL;
--> statement-breakpoint
ALTER TABLE `event_rsvps` ADD COLUMN `email` text DEFAULT '' NOT NULL;
--> statement-breakpoint
UPDATE `facility_areas` SET `suggested` = 0 WHERE `suggested` = 1;
--> statement-breakpoint
UPDATE `employees` SET `role` = 'Crew Member' WHERE trim(`role`) = '' AND `name` IN ('Oreste', 'Alexa', 'David', 'Rafael');
