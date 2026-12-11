ALTER TABLE `onboarding_progress` RENAME COLUMN `chatgpt_status` TO `claude_status`;
--> statement-breakpoint
ALTER TABLE `onboarding_progress` RENAME COLUMN `chatgpt_key_id` TO `claude_key_id`;
--> statement-breakpoint
ALTER TABLE `onboarding_progress` RENAME COLUMN `chatgpt_confirmed_at` TO `claude_confirmed_at`;
--> statement-breakpoint
UPDATE `gateway_audit_log` SET `action` = 'onboarding_claude_confirmed' WHERE `action` = 'onboarding_chatgpt_confirmed';
--> statement-breakpoint
UPDATE `gateway_audit_log` SET `detail` = REPLACE(`detail`, 'ChatGPT', 'Claude') WHERE `detail` LIKE '%ChatGPT%';
--> statement-breakpoint
UPDATE `gateway_keys` SET `label` = REPLACE(`label`, 'ChatGPT', 'Claude') WHERE `label` LIKE '%ChatGPT%';
