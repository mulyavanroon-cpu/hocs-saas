CREATE TABLE `digest_sends` (
	`id` int AUTO_INCREMENT NOT NULL,
	`triggered_by` enum('cron','manual') NOT NULL DEFAULT 'cron',
	`triggered_by_user_id` int,
	`lookback_days` int NOT NULL,
	`recipient_count` int NOT NULL,
	`update_count` int NOT NULL,
	`sent_at` bigint NOT NULL,
	CONSTRAINT `digest_sends_id` PRIMARY KEY(`id`)
);
