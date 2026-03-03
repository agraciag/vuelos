CREATE TABLE `alerts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`route_id` text NOT NULL,
	`type` text DEFAULT 'drop' NOT NULL,
	`threshold_percent` real,
	`threshold_price` real,
	`enabled` integer DEFAULT true NOT NULL,
	`last_triggered_at` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`route_id`) REFERENCES `routes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `price_snapshots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`route_id` text NOT NULL,
	`source` text NOT NULL,
	`price` real NOT NULL,
	`currency` text DEFAULT 'MXN' NOT NULL,
	`airline` text,
	`stops` integer,
	`duration_minutes` integer,
	`departure_date` text,
	`return_date` text,
	`booking_url` text,
	`raw_data` text,
	`captured_at` text NOT NULL,
	FOREIGN KEY (`route_id`) REFERENCES `routes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `routes` (
	`id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`trip_type` text DEFAULT 'one_way' NOT NULL,
	`departure_date_from` text NOT NULL,
	`departure_date_to` text NOT NULL,
	`return_date_from` text,
	`return_date_to` text,
	`adults` integer DEFAULT 1 NOT NULL,
	`children` integer DEFAULT 0 NOT NULL,
	`infants` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `strategies` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text
);
--> statement-breakpoint
CREATE TABLE `strategy_legs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`strategy_id` text NOT NULL,
	`route_id` text NOT NULL,
	`label` text,
	FOREIGN KEY (`strategy_id`) REFERENCES `strategies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`route_id`) REFERENCES `routes`(`id`) ON UPDATE no action ON DELETE no action
);
