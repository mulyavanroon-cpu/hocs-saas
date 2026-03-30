ALTER TABLE `org_members` ADD `unsubscribe_token` varchar(64);--> statement-breakpoint
ALTER TABLE `platform_invites` ADD `nudge_sent_at` timestamp;