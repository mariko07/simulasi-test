CREATE TABLE `subcategories` (
	`id` varchar(64) NOT NULL,
	`category_id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`position` int NOT NULL DEFAULT 0,
	CONSTRAINT `subcategories_id` PRIMARY KEY(`id`),
	CONSTRAINT `subcategories_category_slug_unique` UNIQUE(`category_id`,`slug`)
);
--> statement-breakpoint
ALTER TABLE `questions` ADD `subcategory_id` varchar(64);--> statement-breakpoint
ALTER TABLE `questions` ADD `image_url` text;--> statement-breakpoint
ALTER TABLE `questions` ADD `source_hash` varchar(64);--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_category_hash_unique` UNIQUE(`category_id`,`source_hash`);--> statement-breakpoint
ALTER TABLE `subcategories` ADD CONSTRAINT `subcategories_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `subcategories_category_position_idx` ON `subcategories` (`category_id`,`position`);--> statement-breakpoint
ALTER TABLE `questions` ADD CONSTRAINT `questions_subcategory_id_subcategories_id_fk` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `questions_subcategory_idx` ON `questions` (`subcategory_id`);