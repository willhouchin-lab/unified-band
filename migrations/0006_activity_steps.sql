ALTER TABLE ub_activity_progress ADD COLUMN completed_mask INTEGER CHECK(completed_mask BETWEEN 0 AND 255);
