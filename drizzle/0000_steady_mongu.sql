CREATE TABLE `chats` (
	`id` varchar(21) NOT NULL,
	`user_id` varchar(255) NOT NULL DEFAULT 'anonymous',
	`title` varchar(500) NOT NULL,
	`model` varchar(100),
	`search_mode` varchar(50),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` varchar(21) NOT NULL,
	`chat_id` varchar(21) NOT NULL,
	`role` varchar(20) NOT NULL,
	`content` text NOT NULL,
	`sources` json,
	`tool_calls` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `user_id_idx` ON `chats` (`user_id`);--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `chats` (`created_at`);--> statement-breakpoint
CREATE INDEX `chat_id_idx` ON `messages` (`chat_id`);--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `messages` (`created_at`);