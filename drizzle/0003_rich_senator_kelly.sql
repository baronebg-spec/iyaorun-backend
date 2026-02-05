CREATE TABLE `iyaorun_memory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`type` enum('command','action','screenshot','learning','update','conversation') NOT NULL,
	`content` text NOT NULL,
	`context` json,
	`result` text,
	`success` boolean DEFAULT true,
	`metadata` json,
	CONSTRAINT `iyaorun_memory_id` PRIMARY KEY(`id`)
);
