CREATE TABLE `business_units` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`region` varchar(128),
	`parentUnitId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `business_units_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `custom_questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`text` text NOT NULL,
	`type` enum('likert5','text','yesno','scale10') NOT NULL DEFAULT 'likert5',
	`section` varchar(8) DEFAULT 'G',
	`scoringWeight` float DEFAULT 1,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `custom_questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `custom_responses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`orgId` int NOT NULL,
	`questionId` int NOT NULL,
	`respondentId` varchar(128) NOT NULL,
	`value` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `custom_responses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `org_audit_log` MODIFY COLUMN `action` enum('member_added','member_removed','role_changed','invitation_sent','invitation_accepted','invitation_expired','assessment_created','assessment_launched','assessment_closed','assessment_viewed','report_downloaded','data_exported','user_login','user_logout','org_settings_updated','custom_question_created','custom_question_deleted','business_unit_created','business_unit_deleted','pulse_scheduled','pulse_completed') NOT NULL;--> statement-breakpoint
ALTER TABLE `assessments` ADD `language` enum('en','de','fr','nl','es','it') DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE `pulse_surveys` ADD `autoSchedule` boolean DEFAULT false;