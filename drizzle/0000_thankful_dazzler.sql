CREATE TABLE `retirement_plans` (
	`user_email` text PRIMARY KEY NOT NULL,
	`plan_json` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
