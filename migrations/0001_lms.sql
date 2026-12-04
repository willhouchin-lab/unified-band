-- Unified Band pilot schema v1. Apply only to the dedicated pilot D1 database.
-- No student names, emails, disability information or recordings.
CREATE TABLE IF NOT EXISTS ub_schema (
  version INTEGER PRIMARY KEY CHECK(version = 1)
);
CREATE TABLE IF NOT EXISTS ub_teachers (
  id TEXT PRIMARY KEY NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ub_classes (
  id TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES ub_teachers(id) ON DELETE CASCADE,
  label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 80),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ub_students (
  id TEXT PRIMARY KEY NOT NULL,
  class_id TEXT NOT NULL REFERENCES ub_classes(id) ON DELETE CASCADE,
  alias TEXT NOT NULL CHECK(length(alias) BETWEEN 1 AND 32),
  code_hash TEXT NOT NULL UNIQUE,
  instrument TEXT CHECK(instrument IN ('Flute','Trumpet','Alto saxophone','Violin')),
  avatar_id TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(class_id, alias), UNIQUE(class_id, id)
);
CREATE TABLE IF NOT EXISTS ub_assignments (
  id TEXT PRIMARY KEY NOT NULL,
  class_id TEXT NOT NULL REFERENCES ub_classes(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL CHECK(lesson_id IN ('make-a-sound','sound-and-silence','two-sounds-per-beat')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(class_id, id)
);
CREATE TABLE IF NOT EXISTS ub_progress (
  class_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  assignment_id TEXT NOT NULL,
  step_mask INTEGER NOT NULL DEFAULT 0 CHECK(step_mask IN (0,1,2,3)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(student_id, assignment_id),
  FOREIGN KEY(class_id, student_id) REFERENCES ub_students(class_id,id) ON DELETE CASCADE,
  FOREIGN KEY(class_id, assignment_id) REFERENCES ub_assignments(class_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS ub_sessions (
  token_hash TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT REFERENCES ub_teachers(id) ON DELETE CASCADE,
  student_id TEXT REFERENCES ub_students(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  CHECK((teacher_id IS NULL) <> (student_id IS NULL))
);
CREATE INDEX IF NOT EXISTS ub_class_teacher ON ub_classes(teacher_id);
CREATE INDEX IF NOT EXISTS ub_progress_assignment ON ub_progress(assignment_id);
CREATE INDEX IF NOT EXISTS ub_session_expiry ON ub_sessions(expires_at);
INSERT OR IGNORE INTO ub_schema(version) VALUES(1);
