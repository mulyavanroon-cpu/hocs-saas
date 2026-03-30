CREATE TABLE `action_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`assessmentId` int,
	`title` varchar(255) NOT NULL,
	`dimension` enum('psychological_safety','growth_orientation','adaptive_flexibility','conscious_ownership','critical_engagement'),
	`interventionType` varchar(128),
	`description` text,
	`priority` enum('high','medium','low') DEFAULT 'medium',
	`status` enum('not_started','in_progress','completed','cancelled') DEFAULT 'not_started',
	`owner` varchar(255),
	`dueDate` timestamp,
	`progressPct` tinyint DEFAULT 0,
	`euAiActArticle` varchar(32),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `action_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assessment_results` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`orgId` int NOT NULL,
	`overallScore` float NOT NULL,
	`maturityLevel` enum('developing','emerging','established','optimised') NOT NULL,
	`psychologicalSafetyScore` float,
	`growthOrientationScore` float,
	`adaptiveFlexibilityScore` float,
	`consciousOwnershipScore` float,
	`criticalEngagementScore` float,
	`responseCount` int NOT NULL,
	`completionRate` float,
	`calculatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `assessment_results_id` PRIMARY KEY(`id`),
	CONSTRAINT `assessment_results_assessmentId_unique` UNIQUE(`assessmentId`)
);
--> statement-breakpoint
CREATE TABLE `assessments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`type` enum('full','pulse','event_triggered') NOT NULL DEFAULT 'full',
	`status` enum('draft','active','closed','archived') NOT NULL DEFAULT 'draft',
	`deployDate` timestamp,
	`closeDate` timestamp,
	`responseCount` int NOT NULL DEFAULT 0,
	`targetCount` int NOT NULL DEFAULT 0,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assessments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `benchmark_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`industry` varchar(64) NOT NULL,
	`sizeBand` varchar(64) NOT NULL,
	`dimension` enum('psychological_safety','growth_orientation','adaptive_flexibility','conscious_ownership','critical_engagement','overall') NOT NULL,
	`mean` float NOT NULL,
	`median` float NOT NULL,
	`stdDev` float NOT NULL,
	`p25` float,
	`p50` float,
	`p75` float,
	`p90` float,
	`sampleSize` int NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `benchmark_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dimension_scores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`orgId` int NOT NULL,
	`dimension` enum('psychological_safety','growth_orientation','adaptive_flexibility','conscious_ownership','critical_engagement') NOT NULL,
	`attitudeScore` float NOT NULL,
	`behaviourScore` float NOT NULL,
	`compositeScore` float NOT NULL,
	`classification` enum('high_vulnerability','moderate_vulnerability','low_vulnerability') NOT NULL,
	`itemMeans` json,
	`benchmarkPercentile` float,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `dimension_scores_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`assessmentId` int,
	`email` varchar(320) NOT NULL,
	`token` varchar(128) NOT NULL,
	`orgRole` enum('admin','manager','respondent') NOT NULL DEFAULT 'respondent',
	`status` enum('pending','accepted','expired') NOT NULL DEFAULT 'pending',
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `invitations_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `org_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`userId` int NOT NULL,
	`orgRole` enum('admin','manager','respondent') NOT NULL DEFAULT 'respondent',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `org_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`industry` enum('financial_services','healthcare','technology','manufacturing','professional_services','public_sector','retail','energy','education','other'),
	`sizeBand` enum('under_500','500_2000','2001_10000','10001_50000','over_50000'),
	`subscriptionTier` enum('starter','professional','enterprise','enterprise_plus') NOT NULL DEFAULT 'starter',
	`primaryContactEmail` varchar(320),
	`logoUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pulse_surveys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`parentAssessmentId` int,
	`assessmentId` int,
	`cadence` enum('monthly','quarterly','biannual') DEFAULT 'quarterly',
	`status` enum('scheduled','active','completed') DEFAULT 'scheduled',
	`scheduledDate` timestamp,
	`regressionAlertSent` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pulse_surveys_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reminder_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`respondentId` varchar(128) NOT NULL,
	`email` varchar(320),
	`reminderDay` tinyint,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reminder_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `responses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`orgId` int NOT NULL,
	`respondentId` varchar(128) NOT NULL,
	`primaryRole` varchar(64),
	`function` varchar(64),
	`industry` varchar(64),
	`orgSize` varchar(64),
	`aiUsageLevel` varchar(64),
	`aiGovernanceFramework` varchar(64),
	`sectionB` json,
	`sectionC` json,
	`sectionD` json,
	`sectionE` json,
	`sectionF` json,
	`sectionG` json,
	`status` enum('in_progress','completed','abandoned') NOT NULL DEFAULT 'in_progress',
	`currentSection` varchar(8) DEFAULT 'A',
	`completionTimeSeconds` int,
	`socialDesirabilityFlag` boolean DEFAULT false,
	`attentionCheckFailed` boolean DEFAULT false,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`lastSavedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `responses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `risk_patterns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`orgId` int NOT NULL,
	`patternType` enum('silent_automation','diffused_passivity','frozen_governance','lonely_vigilance','confident_blindness') NOT NULL,
	`severity` enum('critical','high','moderate') NOT NULL,
	`affectedDimensions` json,
	`affectedPopulationCount` int,
	`detectedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `risk_patterns_id` PRIMARY KEY(`id`)
);
