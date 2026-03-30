CREATE TABLE `ai_generation_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`feature` varchar(100) NOT NULL,
	`org_id` int NOT NULL,
	`model_hint` varchar(100) NOT NULL DEFAULT 'gpai',
	`prompt_token_estimate` int,
	`output_token_estimate` int,
	`was_downloaded` tinyint NOT NULL DEFAULT 0,
	`human_review_acknowledged` tinyint NOT NULL DEFAULT 0,
	`acknowledged_at` int,
	`created_at` int NOT NULL,
	CONSTRAINT `ai_generation_log_id` PRIMARY KEY(`id`)
);
