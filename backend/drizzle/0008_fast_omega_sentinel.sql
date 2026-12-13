CREATE TABLE `password_reset_tokens` (
	`id` varchar(64) NOT NULL,
	`user_id` varchar(64) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expires_at` datetime NOT NULL,
	`used_at` datetime,
	`created_at` datetime NOT NULL,
	CONSTRAINT `password_reset_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `password_reset_tokens_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `payment_accounts` (
	`id` varchar(64) NOT NULL,
	`type` enum('bank','qris') NOT NULL,
	`label` varchar(128) NOT NULL,
	`account_number` varchar(64),
	`account_holder` varchar(255) NOT NULL,
	`qr_image_url` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` datetime NOT NULL,
	CONSTRAINT `payment_accounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `orders` ADD `unique_code` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `payment_details` json;--> statement-breakpoint
ALTER TABLE `orders` ADD `proof_image` varchar(64);--> statement-breakpoint
ALTER TABLE `orders` ADD `proof_uploaded_at` datetime;--> statement-breakpoint
ALTER TABLE `orders` ADD `expires_at` datetime;--> statement-breakpoint
ALTER TABLE `orders` ADD `reviewed_by` varchar(64);--> statement-breakpoint
ALTER TABLE `orders` ADD `reviewed_at` datetime;--> statement-breakpoint
ALTER TABLE `orders` ADD `review_note` text;--> statement-breakpoint
ALTER TABLE `password_reset_tokens` ADD CONSTRAINT `password_reset_tokens_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `password_reset_tokens_user_idx` ON `password_reset_tokens` (`user_id`);