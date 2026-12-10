ALTER TABLE `orders` ADD `idempotency_key` varchar(64);--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_idempotency_key_unique` UNIQUE(`idempotency_key`);--> statement-breakpoint
ALTER TABLE `point_corrections` ADD CONSTRAINT `point_corrections_user_reference_unique` UNIQUE(`user_id`,`reference`);