CREATE TABLE `alert_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`telegramChatId` varchar(50),
	`emailAddress` varchar(320),
	`minConfidence` int NOT NULL DEFAULT 70,
	`enableOrderBlockAlerts` int NOT NULL DEFAULT 1,
	`enableFVGAlerts` int NOT NULL DEFAULT 1,
	`enableBOSAlerts` int NOT NULL DEFAULT 1,
	`enableEmailAlerts` int NOT NULL DEFAULT 0,
	`enableTelegramAlerts` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `alert_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `backtest_results` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframe` varchar(5) NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`totalTrades` int NOT NULL,
	`winningTrades` int NOT NULL,
	`losingTrades` int NOT NULL,
	`winRate` varchar(10) NOT NULL,
	`profitFactor` varchar(10) NOT NULL,
	`totalProfit` varchar(20) NOT NULL,
	`maxDrawdown` varchar(10) NOT NULL,
	`parameters` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `backtest_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `break_of_structure` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframe` varchar(5) NOT NULL,
	`type` varchar(10) NOT NULL,
	`price` varchar(20) NOT NULL,
	`timestamp` timestamp NOT NULL,
	`confirmed` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `break_of_structure_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fair_value_gaps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframe` varchar(5) NOT NULL,
	`type` varchar(10) NOT NULL,
	`highPrice` varchar(20) NOT NULL,
	`lowPrice` varchar(20) NOT NULL,
	`midPrice` varchar(20) NOT NULL,
	`timestamp` timestamp NOT NULL,
	`filled` int NOT NULL DEFAULT 0,
	`filledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fair_value_gaps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `monitored_pairs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframes` varchar(255) NOT NULL,
	`enabled` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `monitored_pairs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `order_blocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframe` varchar(5) NOT NULL,
	`type` varchar(10) NOT NULL,
	`highPrice` varchar(20) NOT NULL,
	`lowPrice` varchar(20) NOT NULL,
	`timestamp` timestamp NOT NULL,
	`strength` int NOT NULL,
	`volume` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `order_blocks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `price_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframe` varchar(5) NOT NULL,
	`timestamp` timestamp NOT NULL,
	`open` varchar(20) NOT NULL,
	`high` varchar(20) NOT NULL,
	`low` varchar(20) NOT NULL,
	`close` varchar(20) NOT NULL,
	`volume` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `price_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trading_signals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`pair` varchar(10) NOT NULL,
	`timeframe` varchar(5) NOT NULL,
	`type` varchar(10) NOT NULL,
	`entryPrice` varchar(20) NOT NULL,
	`stopLoss` varchar(20) NOT NULL,
	`takeProfit` varchar(20) NOT NULL,
	`confidence` int NOT NULL,
	`patterns` varchar(255) NOT NULL,
	`llmAnalysis` text,
	`status` varchar(20) NOT NULL DEFAULT 'OPEN',
	`exitPrice` varchar(20),
	`profitLoss` varchar(20),
	`timestamp` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trading_signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `alert_settings` ADD CONSTRAINT `alert_settings_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `backtest_results` ADD CONSTRAINT `backtest_results_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `monitored_pairs` ADD CONSTRAINT `monitored_pairs_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trading_signals` ADD CONSTRAINT `trading_signals_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;