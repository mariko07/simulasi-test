CREATE TABLE `articles` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`summary` text,
	`content` text NOT NULL,
	`category` varchar(128),
	`read_time_minutes` int,
	`published_at` datetime,
	`author` varchar(255),
	`tags` json,
	`meta_title` varchar(255),
	`meta_description` text,
	`image_url` text,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `attempts` (
	`id` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`package_id` varchar(64) NOT NULL,
	`user_package_id` varchar(64),
	`mode` varchar(16) NOT NULL,
	`status` varchar(32) NOT NULL,
	`started_at` datetime NOT NULL,
	`deadline_at` datetime NOT NULL,
	`completed_at` datetime,
	`time_spent_seconds` int NOT NULL DEFAULT 0,
	`answers` json NOT NULL,
	`flagged_question_ids` json NOT NULL,
	`total_score` int NOT NULL DEFAULT 0,
	`max_score` int NOT NULL DEFAULT 0,
	`result` json,
	CONSTRAINT `attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` varchar(64) NOT NULL,
	`slug` varchar(128) NOT NULL,
	`name` varchar(255) NOT NULL,
	`tagline` text,
	`description` text,
	`image_url` text,
	`available` boolean NOT NULL DEFAULT true,
	`display` json,
	`subcategories` json,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` varchar(64) NOT NULL,
	`order_number` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`top_up_plan_id` varchar(64) NOT NULL,
	`rupiah_amount` int NOT NULL,
	`base_points` int NOT NULL,
	`bonus_points` int NOT NULL,
	`payment_method` varchar(32) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'pending',
	`created_at` datetime NOT NULL,
	`paid_at` datetime,
	`ledger_credited` boolean NOT NULL DEFAULT false,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_order_number_unique` UNIQUE(`order_number`)
);
--> statement-breakpoint
CREATE TABLE `package_questions` (
	`package_id` varchar(64) NOT NULL,
	`question_id` varchar(64) NOT NULL,
	`position` int NOT NULL,
	CONSTRAINT `package_questions_package_id_question_id_pk` PRIMARY KEY(`package_id`,`question_id`)
);
--> statement-breakpoint
CREATE TABLE `packages` (
	`id` varchar(64) NOT NULL,
	`category_id` varchar(64) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`points_cost` int NOT NULL DEFAULT 0,
	`duration_minutes` int NOT NULL,
	`access_days` int NOT NULL DEFAULT 30,
	`max_attempts` int NOT NULL DEFAULT 3,
	`is_published` boolean NOT NULL DEFAULT false,
	`is_featured` boolean NOT NULL DEFAULT false,
	`is_upcoming` boolean NOT NULL DEFAULT false,
	`sections` json NOT NULL,
	`syllabus` json,
	`sample_question` json,
	`reviewer_name` varchar(255),
	`reviewer_role` varchar(255),
	`tags` json,
	CONSTRAINT `packages_id` PRIMARY KEY(`id`),
	CONSTRAINT `packages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `partner_leads` (
	`id` varchar(64) NOT NULL,
	`institution_name` varchar(255) NOT NULL,
	`contact_person` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(32),
	`institution_type` varchar(32) NOT NULL,
	`estimated_students` int,
	`message` text,
	`status` varchar(32) NOT NULL DEFAULT 'baru',
	`created_at` datetime NOT NULL,
	CONSTRAINT `partner_leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `point_corrections` (
	`id` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`points_delta` int NOT NULL,
	`reason` text NOT NULL,
	`reference` varchar(255) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'pending',
	`requested_by` varchar(64) NOT NULL,
	`requested_at` datetime NOT NULL,
	`approved_by` varchar(64),
	`approved_at` datetime,
	CONSTRAINT `point_corrections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `point_ledger` (
	`id` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`type` varchar(32) NOT NULL,
	`points_delta` int NOT NULL,
	`balance_after` int NOT NULL,
	`reference_id` varchar(64) NOT NULL,
	`description` text NOT NULL,
	`created_at` datetime NOT NULL,
	`performed_by` varchar(255),
	CONSTRAINT `point_ledger_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` varchar(64) NOT NULL,
	`category_id` varchar(64) NOT NULL,
	`section` varchar(128) NOT NULL,
	`sub_topic` varchar(255),
	`body` text NOT NULL,
	`options` json NOT NULL,
	`correct_option_id` varchar(1) NOT NULL,
	`explanation` text,
	`points_correct` int NOT NULL DEFAULT 1,
	`points_wrong` int NOT NULL DEFAULT 0,
	`status` varchar(32) NOT NULL DEFAULT 'draft',
	`version` int NOT NULL DEFAULT 1,
	`reviewer_notes` text,
	`updated_at` datetime NOT NULL,
	CONSTRAINT `questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `support_tickets` (
	`id` varchar(64) NOT NULL,
	`ticket_number` varchar(64) NOT NULL,
	`user_id` varchar(64),
	`user_name` varchar(255) NOT NULL,
	`user_email` varchar(255) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`priority` varchar(32) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'open',
	`created_at` datetime NOT NULL,
	CONSTRAINT `support_tickets_id` PRIMARY KEY(`id`),
	CONSTRAINT `support_tickets_ticket_number_unique` UNIQUE(`ticket_number`)
);
--> statement-breakpoint
CREATE TABLE `top_up_plans` (
	`id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`rupiah_price` int NOT NULL,
	`base_points` int NOT NULL,
	`bonus_points` int NOT NULL DEFAULT 0,
	`is_popular` boolean NOT NULL DEFAULT false,
	`badge` varchar(128),
	CONSTRAINT `top_up_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_packages` (
	`id` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`package_id` varchar(64) NOT NULL,
	`purchased_at` datetime NOT NULL,
	`expires_at` datetime NOT NULL,
	`attempts_used` int NOT NULL DEFAULT 0,
	`max_attempts` int NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'active',
	CONSTRAINT `user_packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`password_hash` varchar(255),
	`role` varchar(32) NOT NULL DEFAULT 'member',
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`phone` varchar(32),
	`avatar` text,
	`points` int NOT NULL DEFAULT 0,
	`created_at` datetime NOT NULL,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
ALTER TABLE `attempts` ADD CONSTRAINT `attempts_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `attempts` ADD CONSTRAINT `attempts_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `attempts` ADD CONSTRAINT `attempts_user_package_id_user_packages_id_fk` FOREIGN KEY (`user_package_id`) REFERENCES `user_packages`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_top_up_plan_id_top_up_plans_id_fk` FOREIGN KEY (`top_up_plan_id`) REFERENCES `top_up_plans`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_questions` ADD CONSTRAINT `package_questions_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_questions` ADD CONSTRAINT `package_questions_question_id_questions_id_fk` FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `packages` ADD CONSTRAINT `packages_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `point_corrections` ADD CONSTRAINT `point_corrections_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `point_corrections` ADD CONSTRAINT `point_corrections_requested_by_users_id_fk` FOREIGN KEY (`requested_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `point_corrections` ADD CONSTRAINT `point_corrections_approved_by_users_id_fk` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `point_ledger` ADD CONSTRAINT `point_ledger_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `support_tickets` ADD CONSTRAINT `support_tickets_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_packages` ADD CONSTRAINT `user_packages_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_packages` ADD CONSTRAINT `user_packages_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE no action ON UPDATE no action;