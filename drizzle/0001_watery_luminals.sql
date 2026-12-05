CREATE TABLE `local_model_config` (
	`id` text PRIMARY KEY NOT NULL,
	`secret` text NOT NULL,
	`model` text NOT NULL,
	`thinking` integer NOT NULL,
	`tested` integer NOT NULL
);
