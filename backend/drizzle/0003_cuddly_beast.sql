ALTER TABLE `questions` ADD CONSTRAINT `questions_key_valid` CHECK (`questions`.`correct_option_id` in ('A','B','C','D','E'));--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_scores_nonnegative` CHECK (`questions`.`points_correct` >= 0 and `questions`.`points_wrong` >= 0);--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_version_positive` CHECK (`questions`.`version` > 0);--> statement-breakpoint
ALTER TABLE `subcategories` ADD CONSTRAINT `subcategories_position_nonnegative` CHECK (`subcategories`.`position` >= 0);