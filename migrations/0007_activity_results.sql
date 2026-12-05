-- Pilot-only activity performance history. No names, recordings, or raw input events.
CREATE TABLE IF NOT EXISTS ub_activity_results (
 class_id TEXT NOT NULL,
 student_id TEXT NOT NULL,
 assignment_id TEXT NOT NULL,
 step INTEGER NOT NULL CHECK(step BETWEEN 0 AND 7),
 attempt_id TEXT NOT NULL CHECK(length(attempt_id)=36),
 activity TEXT NOT NULL CHECK(activity IN ('note','finger','rhythm','listen','play')),
 mode TEXT NOT NULL,
 correct INTEGER,
 total INTEGER,
 pitch INTEGER,
 rhythm INTEGER,
 goal INTEGER NOT NULL CHECK(goal IN (50,60,70,80,90,100)),
 instrument TEXT NOT NULL CHECK(instrument IN ('Flute','Trumpet','Alto saxophone','Violin')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(student_id,assignment_id,step,attempt_id),
 FOREIGN KEY(class_id,student_id) REFERENCES ub_students(class_id,id) ON DELETE CASCADE,
 FOREIGN KEY(class_id,assignment_id) REFERENCES ub_activity_assignments(class_id,id) ON DELETE CASCADE,
 CHECK((activity='play' AND correct IS NULL AND total IS NULL AND pitch IS NOT NULL AND rhythm IS NOT NULL AND pitch BETWEEN 0 AND 100 AND rhythm BETWEEN 0 AND 100)
 OR (activity<>'play' AND pitch IS NULL AND rhythm IS NULL AND correct IS NOT NULL AND total IS NOT NULL AND total IN (3,5,10,15,20) AND correct BETWEEN 0 AND total))
);
CREATE INDEX IF NOT EXISTS ub_activity_results_student ON ub_activity_results(class_id,student_id,created_at);
CREATE INDEX IF NOT EXISTS ub_activity_results_assignment ON ub_activity_results(assignment_id);
