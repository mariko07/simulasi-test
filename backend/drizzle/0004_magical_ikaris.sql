ALTER TABLE `attempts` ADD `snapshot` json;--> statement-breakpoint
ALTER TABLE `packages` ADD `total_questions` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `scoring` json;