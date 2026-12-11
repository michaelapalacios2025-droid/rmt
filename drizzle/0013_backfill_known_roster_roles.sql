UPDATE employees SET role = 'Trainer' WHERE trim(name) = 'Cory' AND trim(role) = '';
--> statement-breakpoint
UPDATE employees SET role = 'Front Desk' WHERE trim(name) = 'Michael' AND trim(role) = '';
