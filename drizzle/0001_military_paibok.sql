CREATE TABLE `ai_usage` (
	`user_email` text NOT NULL,
	`hour_bucket` text NOT NULL,
	`request_count` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`user_email`, `hour_bucket`)
);
