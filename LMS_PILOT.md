# Unified Band pilot LMS foundation

The staging-only foundation adds a read-only GET /api/lms/health endpoint and migrations/0001_lms.sql. No existing student or teacher pages are modified.

1. Bind the dedicated pilot D1 database as DB in the Cloudflare Pages environment serving staging.
2. Apply migrations/0001_lms.sql in that database's SQL console (or via wrangler d1 execute).
3. Redeploy staging, then GET /api/lms/health. Expected response: {"ok":true,"status":"ready","schema":1}.

The connectivity check, teacher login, classroom creation, student enrollment and lesson assignment creation are implemented. Student login and remote progress reporting are not yet implemented. Do not enter actual student data. Students receive a globally unique two-character ID (A1 through Z0, 260 total) and a random four-digit PIN, including leading zeroes. PINs are stored as a keyed HMAC using the teacher secret with a student-specific domain and ID; rotating the teacher secret requires resetting student PINs. Resetting an old long student code upgrades its alias without losing progress. Revoked IDs are not reused. Before enabling student login, implement persistent server-side rate limits per ID and source, generic credential errors and expiring HttpOnly Secure SameSite cookies. Short PINs are for supervised pilot use, not a substitute for district-approved authentication. Server-side authorization must check class ownership and student membership on every request, with abuse protection and CSRF checks. The schema enforces cross-class isolation for progress records; application authorization is still required. Completion is student-reported, not evidence of mastery.

Use fictional accounts until district approval of hosting, student data handling, and retention. Do not commit credentials or real identifiers. Keep production main unchanged until review.

## Student sign-in milestone
Apply migrations/0002_login_limits.sql to the dedicated D1 pilot database before testing. Student login, instrument selection and assignment retrieval are now implemented at /v03/student-classroom.html. Login is limited to 5 valid-format attempts per ID, 60 per source, 180 globally per 10-minute fixed window; source identifiers are keyed hashes and stale buckets are purged on accepted attempts. These limits can temporarily deny access and are not a complete security assessment. Use fictional accounts only. Lesson launch works independently of remote progress; completion synchronization and existing dashboard integration remain pending. The original student dashboard and lesson files are unchanged.

## Assigned lesson progress
The student portal launches the existing structured lesson runner with a classroom assignment ID and expected student alias. The runner retrieves the authenticated student and assignment before showing content. It saves the two progress milestones to D1 (guide complete, lesson complete) and only shows the completion dialog after a successful server response. Progress is monotonic, bound to the authenticated student's class and assignment, and does not use local free-practice progress. Students can resume after guide completion on another device, or replay a completed lesson. Teacher refresh retrieves the latest status. No new migration is needed. Test only with fictional students until approval. Existing local-only lesson mode is retained. Main student dashboard integration and feedback collection remain pending.

## Integrated homepage pilot
The verified student classroom portal remains available as a fallback and links to student.html?classroom=1. The existing homepage detects the authenticated student, saves the selected instrument and avatar to the student's existing D1 profile, uses the classroom ID instead of a nickname, and renders assigned lesson progress, trophies and lesson links from D1 rather than browser-only completion. The original free practice activities/settings remain local. Classroom mode signs out via the student API. Local no-account mode remains available if no classroom session is active; an explicitly requested classroom mode fails closed. No schema changes. Test on fictional accounts, including different students on the same device. Activity assignment and feedback capture remain pending.

## Student entry flow
Student sign-in redirects to the integrated homepage. New students choose an instrument and avatar once; accounts that already have an instrument but lack an avatar choose only the avatar. Returning students with complete profiles go directly to the dashboard. Instrument changes are made through Edit Profile; the legacy instrument-only endpoint no longer changes stored profiles. A read-only standalone assignment fallback for complete profiles is available at student-classroom.html?fallback=1. No database migration required.

## Activity assignment pilot
Apply migrations/0003_activity_assignments.sql. Teacher Studio assigns one configured non-imported activity to a classroom; students launch it using their own instrument and explicitly report practice completion. No score or automatic assessment. Existing lessons remain independent. Teacher roster Remove permanently deletes the account and cascading progress/sessions; revoked IDs are retained, deleted IDs may be reused. New IDs are randomly chosen from the unused pool. Use fictional accounts only.

## Teacher PIN reveal
Apply migrations/0004_pin_vault.sql exactly once. Newly generated or reset PINs are encrypted with AES-256-GCM, a fresh random IV, and a domain-separated HKDF key derived from the existing server secret. The encrypted value is bound to the student's internal ID, class, alias and current verifier. Only the authenticated teacher can explicitly reveal an active student's PIN; normal roster and student API responses do not contain PINs or ciphertext. Existing hash-only PINs remain valid but must be reset once to enable reveal. Revocation erases the encrypted value; removal cascades as before. Rotating the server secret requires resetting student PINs. If the migration is not applied, existing enrollment continues in hash-only mode. Use fictional accounts until approval; recoverable PINs increase exposure if teacher access is compromised.

## Teacher workspace and individual assignments
The classroom workspace has Assignments, Students and Progress views, per-class summary counts, library/studio navigation, and confirmed assignment removal. Apply migrations/0005_individual_assignments.sql once to enable targeting one active student or the whole class. Existing assignments default to whole class. Both listing and progress writes enforce recipient restrictions. Removing an assignment permanently deletes its progress; removing a student also removes their individually targeted assignments. No scores or mastery claims. If the migration is not installed, class-wide assignments continue to work.

## Multi-activity classroom assignments
Teacher Studio now accepts one to eight configured non-imported activities as a single assignment. Existing participation tracking is retained: not started, in progress, or student-reported complete for the entire sequence. Each activity opens with its saved settings and the student's instrument. No separate per-activity persistence or scoring yet. No schema change. The teacher sees a reason when the assignment button is disabled.

## Library assignment picker
Teacher Classroom includes Curriculum, My Library and New resource sources. The picker reads the existing browser-local teaching library; saved non-imported activities and lessons are assignable directly, using the existing assignment API and a snapshot of the saved resource. Imported-music resources remain unsupported for classroom assignments. No migration required. Library data is not account-synced.

## Per-activity classroom lesson progress
Apply migrations/0006_activity_steps.sql once. Custom assignments open directly on their activity overview; each step opens in the same tab, and a completed activity saves its bit in D1 and offers Return to lesson. Quiz result screens trigger completion; open-ended practice uses a student-reported Finish activity button. Teacher summary status remains compatible. Legacy complete assignments are treated as all activities complete; previously started assignments have no known individual completion and start at zero. Built-in lesson progress remains unchanged. Existing free practice and local lesson mode remain independent.

## Assigned activity retry threshold
Scored activities use first-attempt correctness with a 70% threshold. Below threshold, completion is not saved until the learner retries successfully or explicitly chooses Continue anyway. Previously completed steps are not cleared on retry. Pitch Echo has ten sequences in assigned mode; skipping a sequence counts as incorrect for this threshold. Free Practice and unscored activities retain prior behavior. Accuracy is a client-side instructional cue, not a persisted mastery score or secure assessment. No migration required.

## Assigned lesson continuation
Retry screens use a yellow palette. Continue lesson launches the next unfinished activity in lesson order, wrapping to an earlier incomplete activity if needed. Continue anyway saves completion and advances directly; the last completion returns to the overview. No migration required.

## Melody Challenge
Former Music Generator retains its existing activity ID and assignment links. Listen is unscored; Play Along captures keypress onsets against the scheduled audio clock. One-to-one ordered timing matches award separate melody (pitch within 0.45 beats) and rhythm (onset within 0.20 beats) credit. Missed and extra notes reduce accuracy; each score must reach 70%. Assigned melodies use deterministic seeds so retries repeat the same melody. Note duration and real instrument microphone input are not assessed. Scores are client-side instructional feedback, not persisted; existing completion and override behavior retained. No migration needed.

Melody Challenge now uses simple Listen and Start buttons (Stop only during playback). Tempo follows the selected activity configuration. Overall rating is the equally weighted average of pitch and rhythm, rounded down; medals require both individual scores to reach 70%. Bronze: 70–79%, silver: 80–89%, gold: 90–100%. Scores and medals are displayed but not persisted.

## Sustained virtual instrument
Shared UBAudioLab.noteOn and UBKeyboard press/release lifecycle now preserve instrument sample attack, loop a crossfaded sustain segment, and release with a short fade. Melody Challenge and Pitch Echo exploration use the shared keyboard. Physical keyup, pointerup/cancel/lost capture, window blur, hidden tab and page exit stop voices. Existing one-shot note previews and scheduled audio are unchanged. Melody Challenge still scores onsets only, not duration.

Rhythm Echo uses a single 4-beat count-in, 4-beat listening phrase, and immediate 4-beat response (12 beats total). The center pulse animation and single beat row follow the audio clock; the phase switches from blue Listen to orange Your turn. Reduced motion keeps the beat indicators but disables bouncing. Existing response accuracy and lesson completion rules retained.

Rhythm Echo visual cue now expands only on actual rhythm onsets during the model phrase and on accepted student taps during the response. The central circle stays centered; rests remain still. Count-in overlay and independent beat-number row are unchanged. Reduced motion uses an outline flash rather than scaling.

## Intro lesson visual alignment
Rhythm Detective is the reference. New scoped intro-activity.css aligns Note Detective and Note-to-Fingering with numbered tinted answer cards, consistent feedback, and full-width notation prompts; Rhythm Echo and Melody Challenge share the same card and instruction styling. Existing assessment, scoring, audio and lesson progression are unchanged. Other Finger Finder variants retain their original layouts.

Refined after visual review: restored original Note Detective and Note-to-Fingering layouts (including responsive compact behavior); retained plain-language instructions and highlighted key action words. Pitch-name answer buttons derive exact colors from UB.pitch and honor the note color support toggle; reverse fingering-to-note answers have pitch-colored outlines when color support is enabled. Note-to-fingering options remain neutral so their backgrounds do not reveal the answer. The notation prompt is enlarged. Rhythm Detective, Rhythm Echo and Melody Challenge retain their mechanics and established designs.
