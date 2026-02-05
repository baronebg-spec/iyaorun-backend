CREATE TABLE `autonomy_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`date` timestamp NOT NULL,
	`totalActions` int NOT NULL DEFAULT 0,
	`successfulActions` int NOT NULL DEFAULT 0,
	`failedActions` int NOT NULL DEFAULT 0,
	`instagramLikes` int NOT NULL DEFAULT 0,
	`instagramComments` int NOT NULL DEFAULT 0,
	`instagramFollows` int NOT NULL DEFAULT 0,
	`instagramPosts` int NOT NULL DEFAULT 0,
	`learningDataPoints` int NOT NULL DEFAULT 0,
	`uptime` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `autonomy_stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `desktop_commands` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`commandType` varchar(100) NOT NULL,
	`commandData` json NOT NULL,
	`priority` int NOT NULL DEFAULT 5,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`result` json,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`startedAt` timestamp,
	`completedAt` timestamp,
	CONSTRAINT `desktop_commands_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `desktop_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`clientId` varchar(255) NOT NULL,
	`deviceName` varchar(255),
	`osInfo` varchar(255),
	`version` varchar(50),
	`status` enum('online','offline','idle') NOT NULL DEFAULT 'online',
	`lastPing` timestamp NOT NULL DEFAULT (now()),
	`connectedAt` timestamp NOT NULL DEFAULT (now()),
	`disconnectedAt` timestamp,
	CONSTRAINT `desktop_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `desktop_sessions_clientId_unique` UNIQUE(`clientId`)
);
--> statement-breakpoint
CREATE TABLE `instagram_actions_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`actionType` enum('like','comment','follow','unfollow','post','delete','view') NOT NULL,
	`targetUrl` text,
	`targetUsername` varchar(255),
	`actionData` json,
	`success` boolean NOT NULL DEFAULT true,
	`errorMessage` text,
	`executedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `instagram_actions_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `learning_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`actionType` varchar(100) NOT NULL,
	`actionData` json NOT NULL,
	`context` json,
	`frequency` int NOT NULL DEFAULT 1,
	`confidence` int NOT NULL DEFAULT 50,
	`lastExecuted` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `learning_data_id` PRIMARY KEY(`id`)
);
