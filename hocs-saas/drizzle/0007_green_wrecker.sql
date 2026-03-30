CREATE TABLE `support_tickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int,
	`userId` int,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`subject` varchar(500) NOT NULL,
	`message` text NOT NULL,
	`tier` varchar(32) NOT NULL DEFAULT 'starter',
	`status_ticket` enum('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
	`resolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `support_tickets_id` PRIMARY KEY(`id`)
);
