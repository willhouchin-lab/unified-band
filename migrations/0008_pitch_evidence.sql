-- Nullable: older activity results have no pitch-level evidence.
ALTER TABLE ub_activity_results ADD COLUMN pitch_evidence TEXT CHECK(pitch_evidence IS NULL OR (length(pitch_evidence)<=2048 AND json_valid(pitch_evidence)));
