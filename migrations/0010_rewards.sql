ALTER TABLE ub_assignments ADD COLUMN reward TEXT NOT NULL DEFAULT 'star' CHECK(reward IN ('star','music','bolt','crown','none'));
ALTER TABLE ub_activity_assignments ADD COLUMN reward TEXT NOT NULL DEFAULT 'star' CHECK(reward IN ('star','music','bolt','crown','none'));
