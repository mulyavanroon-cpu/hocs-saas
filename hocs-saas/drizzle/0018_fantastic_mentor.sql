CREATE TABLE `regulatory_subscribers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`consent_given_at` bigint NOT NULL,
	`consent_source` varchar(128) NOT NULL DEFAULT 'regulatory_updates_page',
	`consent_text` text NOT NULL,
	`unsubscribed_at` bigint,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `regulatory_subscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `regulatory_subscribers_email_unique` UNIQUE(`email`)
);
