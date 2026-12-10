ALTER TABLE `users` MODIFY COLUMN `password_hash` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('member','super_admin','editor_soal','reviewer','finance','customer_service') NOT NULL DEFAULT 'member';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `status` enum('active','suspended') NOT NULL DEFAULT 'active';--> statement-breakpoint
ALTER TABLE `packages` ADD CONSTRAINT `packages_points_nonnegative` CHECK (`packages`.`points_cost` >= 0);--> statement-breakpoint
ALTER TABLE `top_up_plans` ADD CONSTRAINT `top_up_plans_price_positive` CHECK (`top_up_plans`.`rupiah_price` > 0);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_points_nonnegative` CHECK (`users`.`points` >= 0);--> statement-breakpoint
CREATE INDEX `articles_published_idx` ON `articles` (`published_at`);--> statement-breakpoint
CREATE INDEX `attempts_user_started_idx` ON `attempts` (`user_id`,`started_at`);--> statement-breakpoint
CREATE INDEX `attempts_package_idx` ON `attempts` (`package_id`);--> statement-breakpoint
CREATE INDEX `orders_user_created_idx` ON `orders` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_status_idx` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `package_questions_question_idx` ON `package_questions` (`question_id`);--> statement-breakpoint
CREATE INDEX `packages_category_published_idx` ON `packages` (`category_id`,`is_published`);--> statement-breakpoint
CREATE INDEX `partner_leads_status_created_idx` ON `partner_leads` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `point_corrections_user_status_idx` ON `point_corrections` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `point_ledger_user_created_idx` ON `point_ledger` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `questions_category_status_idx` ON `questions` (`category_id`,`status`);--> statement-breakpoint
CREATE INDEX `support_tickets_status_created_idx` ON `support_tickets` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `user_packages_user_status_idx` ON `user_packages` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `user_packages_package_idx` ON `user_packages` (`package_id`);--> statement-breakpoint
CREATE INDEX `users_role_idx` ON `users` (`role`);