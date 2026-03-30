CREATE TABLE `narrative_insights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`assessmentId` int NOT NULL,
	`orgId` int NOT NULL,
	`overallNarrative` text,
	`dimensionNarratives` json,
	`sectionGThemes` json,
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `narrative_insights_id` PRIMARY KEY(`id`),
	CONSTRAINT `narrative_insights_assessmentId_unique` UNIQUE(`assessmentId`)
);
--> statement-breakpoint
CREATE TABLE `regulatory_updates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`externalId` varchar(64),
	`publishedDate` timestamp NOT NULL,
	`title` varchar(512) NOT NULL,
	`summary` text,
	`url` text,
	`tags` json,
	`relevance` enum('critical','important','monitor') NOT NULL DEFAULT 'monitor',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `regulatory_updates_id` PRIMARY KEY(`id`),
	CONSTRAINT `regulatory_updates_externalId_unique` UNIQUE(`externalId`)
);
