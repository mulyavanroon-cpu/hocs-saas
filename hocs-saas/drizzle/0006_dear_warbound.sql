CREATE TABLE `platform_audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorOpenId` varchar(128) NOT NULL,
	`actorName` varchar(255) NOT NULL,
	`orgId` int NOT NULL,
	`orgName` varchar(255) NOT NULL,
	`action` varchar(64) NOT NULL,
	`fromTier` varchar(32),
	`toTier` varchar(32) NOT NULL,
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `platform_audit_log_id` PRIMARY KEY(`id`)
);
