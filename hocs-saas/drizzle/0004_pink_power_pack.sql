CREATE TABLE `report_downloads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`assessmentId` int NOT NULL,
	`reportType` enum('article4','board','evidence_pack') NOT NULL,
	`downloadedBy` int NOT NULL,
	`downloadedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `report_downloads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `org_audit_log` MODIFY COLUMN `action` enum('member_added','member_removed','role_changed','invitation_sent','invitation_accepted','invitation_expired') NOT NULL;