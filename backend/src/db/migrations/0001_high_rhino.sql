ALTER TABLE `products` RENAME COLUMN "status" TO "state";--> statement-breakpoint
DROP INDEX `products_status_idx`;--> statement-breakpoint
CREATE INDEX `products_state_idx` ON `products` (`state`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_customers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`address` text NOT NULL,
	`city` text NOT NULL,
	`phone` text NOT NULL,
	`created_by` integer NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_customers`("id", "name", "address", "city", "phone", "created_by", "created_at", "updated_at") SELECT "id", "name", "address", "city", "phone", "created_by", "created_at", "updated_at" FROM `customers`;--> statement-breakpoint
DROP TABLE `customers`;--> statement-breakpoint
ALTER TABLE `__new_customers` RENAME TO `customers`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `customers_created_by_idx` ON `customers` (`created_by`);