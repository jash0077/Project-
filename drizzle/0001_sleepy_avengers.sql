CREATE TABLE `parcelStatusEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parcelId` int NOT NULL,
	`actorUserId` int NOT NULL,
	`status` enum('booked','pickup_scheduled','picked_up','in_transit','out_for_delivery','delivered','delivery_failed','cancelled') NOT NULL,
	`location` varchar(180),
	`note` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parcelStatusEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parcels` (
	`id` int AUTO_INCREMENT NOT NULL,
	`trackingNumber` varchar(20) NOT NULL,
	`customerId` int NOT NULL,
	`senderName` varchar(160) NOT NULL,
	`senderPhone` varchar(32) NOT NULL,
	`senderAddress` text NOT NULL,
	`recipientName` varchar(160) NOT NULL,
	`recipientPhone` varchar(32) NOT NULL,
	`recipientAddress` text NOT NULL,
	`parcelDescription` varchar(240) NOT NULL,
	`weightGrams` int NOT NULL,
	`serviceLevel` enum('standard','express') NOT NULL DEFAULT 'standard',
	`status` enum('booked','pickup_scheduled','picked_up','in_transit','out_for_delivery','delivered','delivery_failed','cancelled') NOT NULL DEFAULT 'booked',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parcels_id` PRIMARY KEY(`id`),
	CONSTRAINT `parcels_trackingNumber_unique` UNIQUE(`trackingNumber`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `courierRole` enum('customer','staff') DEFAULT 'customer' NOT NULL;--> statement-breakpoint
ALTER TABLE `parcelStatusEvents` ADD CONSTRAINT `parcelStatusEvents_parcelId_parcels_id_fk` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `parcelStatusEvents` ADD CONSTRAINT `parcelStatusEvents_actorUserId_users_id_fk` FOREIGN KEY (`actorUserId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `parcels` ADD CONSTRAINT `parcels_customerId_users_id_fk` FOREIGN KEY (`customerId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `parcel_events_timeline_idx` ON `parcelStatusEvents` (`parcelId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `parcels_customer_idx` ON `parcels` (`customerId`);--> statement-breakpoint
CREATE INDEX `parcels_status_idx` ON `parcels` (`status`);--> statement-breakpoint
CREATE INDEX `parcels_created_idx` ON `parcels` (`createdAt`);