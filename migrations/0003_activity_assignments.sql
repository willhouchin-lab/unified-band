CREATE TABLE IF NOT EXISTS ub_activity_assignments (
 id TEXT PRIMARY KEY NOT NULL,
 class_id TEXT NOT NULL REFERENCES ub_classes(id) ON DELETE CASCADE,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 70),
 config TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(class_id,id)
);
CREATE TABLE IF NOT EXISTS ub_activity_progress (
 class_id TEXT NOT NULL,
 student_id TEXT NOT NULL,
 assignment_id TEXT NOT NULL,
 step_mask INTEGER NOT NULL CHECK(step_mask IN (1,3)),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(student_id,assignment_id),
 FOREIGN KEY(class_id,student_id) REFERENCES ub_students(class_id,id) ON DELETE CASCADE,
 FOREIGN KEY(class_id,assignment_id) REFERENCES ub_activity_assignments(class_id,id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS ub_activity_class ON ub_activity_assignments(class_id);
CREATE INDEX IF NOT EXISTS ub_activity_progress_assignment ON ub_activity_progress(assignment_id);
