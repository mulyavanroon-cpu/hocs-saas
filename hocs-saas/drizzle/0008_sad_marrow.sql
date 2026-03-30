CREATE TABLE `api_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`keyHash` varchar(64) NOT NULL,
	`keyPrefix` varchar(12) NOT NULL,
	`scopes` varchar(512) NOT NULL DEFAULT '["read"]',
	`lastUsedAt` timestamp,
	`expiresAt` timestamp,
	`revokedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `api_keys_keyHash_unique` UNIQUE(`keyHash`)
);
--> statement-breakpoint
CREATE TABLE `best_practice_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`summary` text NOT NULL,
	`body` text NOT NULL,
	`dimension` varchar(100),
	`category` enum('case_study','template','framework','guide') NOT NULL DEFAULT 'guide',
	`industry` varchar(100),
	`size_band` varchar(50),
	`tags` text,
	`author_label` varchar(255),
	`published_at` int,
	`created_at` int NOT NULL,
	`updated_at` int NOT NULL,
	CONSTRAINT `best_practice_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `community_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`author_token` varchar(64) NOT NULL,
	`author_industry` varchar(100),
	`author_size_band` varchar(50),
	`dimension` varchar(100),
	`title` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`moderator_note` text,
	`moderated_at` int,
	`created_at` int NOT NULL,
	`updated_at` int NOT NULL,
	CONSTRAINT `community_posts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `community_reactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`post_id` int,
	`reply_id` int,
	`author_token` varchar(64) NOT NULL,
	`type` enum('helpful','insightful') NOT NULL,
	`created_at` int NOT NULL,
	CONSTRAINT `community_reactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `community_replies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`post_id` int NOT NULL,
	`author_token` varchar(64) NOT NULL,
	`author_industry` varchar(100),
	`author_size_band` varchar(50),
	`body` text NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`created_at` int NOT NULL,
	CONSTRAINT `community_replies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `demo_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`organisation` varchar(255),
	`role` varchar(255),
	`message` text,
	`status` enum('new','contacted','qualified','closed') NOT NULL DEFAULT 'new',
	`created_at` int NOT NULL,
	CONSTRAINT `demo_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `learning_modules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`dimension` varchar(100) NOT NULL,
	`estimated_minutes` int NOT NULL DEFAULT 15,
	`content_blocks` text NOT NULL DEFAULT ('[]'),
	`sort_order` int NOT NULL DEFAULT 0,
	`published_at` int,
	`created_at` int NOT NULL,
	CONSTRAINT `learning_modules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `learning_pathways` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`dimensions` text NOT NULL DEFAULT ('[]'),
	`module_ids` text NOT NULL DEFAULT ('[]'),
	`target_role` varchar(100),
	`estimated_minutes` int NOT NULL DEFAULT 60,
	`published_at` int,
	`created_at` int NOT NULL,
	CONSTRAINT `learning_pathways_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pulse_schedules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`cadence` enum('monthly','quarterly','biannual') NOT NULL DEFAULT 'quarterly',
	`recipientEmails` json NOT NULL,
	`reminderDaysBefore` int NOT NULL DEFAULT 7,
	`enabled` tinyint NOT NULL DEFAULT 1,
	`nextRunAt` timestamp,
	`lastRunAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pulse_schedules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheduled_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`reportType` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`cadence` enum('weekly','monthly','quarterly','biannual') NOT NULL DEFAULT 'quarterly',
	`recipients` json NOT NULL,
	`includeModules` json,
	`lastRunAt` timestamp,
	`nextRunAt` timestamp,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduled_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_learning_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`module_id` int NOT NULL,
	`pathway_id` int,
	`completed_at` int NOT NULL,
	`score` int,
	CONSTRAINT `user_learning_progress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`url` varchar(1024) NOT NULL,
	`secret` varchar(255),
	`events` json NOT NULL,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`lastTriggeredAt` timestamp,
	`failureCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `org_audit_log` MODIFY COLUMN `action` enum('member_added','member_removed','role_changed','invitation_sent','invitation_accepted','invitation_expired','assessment_created','assessment_launched','assessment_closed','assessment_viewed','report_downloaded','data_exported','user_login','user_logout','org_settings_updated','custom_question_created','custom_question_deleted','business_unit_created','business_unit_deleted','pulse_scheduled','pulse_completed','api_key_created','api_key_revoked') NOT NULL;--> statement-breakpoint
ALTER TABLE `organizations` ADD `onboardingDismissed` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `organizations` ADD `ssoEnabled` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `organizations` ADD `ssoProvider` varchar(64);--> statement-breakpoint
ALTER TABLE `organizations` ADD `ssoEntityId` varchar(512);--> statement-breakpoint
ALTER TABLE `organizations` ADD `ssoSsoUrl` varchar(512);--> statement-breakpoint
ALTER TABLE `organizations` ADD `ssoCertificate` text;--> statement-breakpoint
ALTER TABLE `organizations` ADD `scimEnabled` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `organizations` ADD `scimToken` varchar(256);--> statement-breakpoint
ALTER TABLE `organizations` ADD `rbacModel` varchar(32) DEFAULT 'standard' NOT NULL;--> statement-breakpoint
ALTER TABLE `organizations` ADD `customRoles` json;