ALTER TABLE `front_desk_words` ADD `session_taps` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `front_desk_words` ADD `last_tap_at` integer;
