CREATE TABLE `org_audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`actorId` int NOT NULL,
	`actorName` varchar(255),
	`targetUserId` int,
	`targetUserName` varchar(255),
	`action` enum('member_added','member_removed','role_changed') NOT NULL,
	`detail` text,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `org_audit_log_id` PRIMARY KEY(`id`)
);
