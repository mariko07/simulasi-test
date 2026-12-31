ALTER TABLE `packages` ADD `subcategory_id` varchar(64);--> statement-breakpoint
ALTER TABLE `packages` ADD `is_premium` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `questions` ADD `tier` varchar(16) DEFAULT 'paid' NOT NULL;--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_tier_valid` CHECK (`questions`.`tier` in ('free','paid','premium'));--> statement-breakpoint
ALTER TABLE `packages` ADD CONSTRAINT `packages_subcategory_id_subcategories_id_fk` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- Questions already offered in a free package stay usable there.
UPDATE `questions` SET `tier` = 'free' WHERE `id` IN (SELECT `package_questions`.`question_id` FROM `package_questions` INNER JOIN `packages` ON `packages`.`id` = `package_questions`.`package_id` WHERE `packages`.`points_cost` = 0);
