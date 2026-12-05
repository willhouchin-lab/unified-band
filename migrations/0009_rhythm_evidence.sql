-- Older activity results have no detailed rhythm evidence.
ALTER TABLE ub_activity_results ADD COLUMN rhythm_evidence TEXT CHECK(rhythm_evidence IS NULL OR (length(rhythm_evidence)<=2048 AND json_valid(rhythm_evidence)));
