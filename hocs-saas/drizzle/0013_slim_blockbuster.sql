CREATE TABLE `platform_invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`token` varchar(64) NOT NULL,
	`status` enum('pending','accepted','expired') NOT NULL DEFAULT 'pending',
	`invited_by_user_id` int NOT NULL,
	`invited_by_name` varchar(255),
	`personal_note` text,
	`sent_at` timestamp NOT NULL DEFAULT (now()),
	`accepted_at` timestamp,
	`expires_at` timestamp NOT NULL,
	CONSTRAINT `platform_invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_invites_token_unique` UNIQUE(`token`)
);
