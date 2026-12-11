CREATE TABLE `goal_lines` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`text` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `daily_goals` ADD COLUMN `line_text` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `daily_goals` ADD COLUMN `line_picked` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'A little progress each day adds up to big results.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'I just never gave up and I''ll keep going.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'Don''t quit. The results you''re looking for are already on their way.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'Progress isn''t always loud. Stay locked in, stay consistent, and don''t you dare quit. Your future self is counting on you.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'One rep at a time.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'There''s something sacred about the grind.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'If you think lifting is dangerous, try being weak. Being weak is dangerous.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'You can always be better.', (strftime('%s', 'now') * 1000) FROM `gyms`;
--> statement-breakpoint
INSERT INTO `goal_lines` (`gym_id`, `text`, `created_at`) SELECT `id`, 'From tired & stuck to strong & confident.', (strftime('%s', 'now') * 1000) FROM `gyms`;
