ALTER TABLE ub_assignments ADD COLUMN target_student_id TEXT REFERENCES ub_students(id) ON DELETE CASCADE;
ALTER TABLE ub_activity_assignments ADD COLUMN target_student_id TEXT REFERENCES ub_students(id) ON DELETE CASCADE;
