UPDATE `checklist_items` SET `active` = 0 WHERE `label` = 'Front desk: iPad recording on when stepping away — review after, delete before shift ends';
--> statement-breakpoint
DELETE FROM `report_checks` WHERE `label` = 'Front desk: iPad recording on when stepping away — review after, delete before shift ends' AND `report_id` IN (SELECT `id` FROM `reports` WHERE `status` = 'draft');
