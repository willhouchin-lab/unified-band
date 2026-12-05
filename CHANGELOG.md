# v0.19 — Student dashboard and profile foundation
- Approved navy/cream/orange lesson-first dashboard with real tab-local lesson progress, grouped Read/Listen/Play/Create navigation, responsive layout, plain-language three-step setup and editable profile. 30 selectable avatar identities; artwork loader supports the separately prepared 42-image art pack (30 avatars and 12 activity icons); fallback icons until installed. Existing activity layouts and musical behavior preserved; add compact profile corner and direct mode links. Nickname stays in sessionStorage, avatar ID/instrument/settings in localStorage, no remote student records. Trophy Case placeholder; achievement logic deferred.
- 72 profile assertions, 15 simulated setup/dashboard interactions, 1,581 lesson and 19,492 progress assertions passed; generated student pages exactly match build. Browser appearance, asset installation and school device review pending.

# v0.18 — Consolidated student activity refinement
- Educator approved v0.17 listening revisions. Functional review: Note Detective color-only visual support below answers, default color on in free practice, teacher color presets retained, solfège labels suppressed even in legacy lessons; teacher/lesson support UI omits label option for this activity. Fingering Match black-and-white reverse prompt, larger pitch options, direct SVG key/valve/string/finger targets with accessible keyboard activation, hand/construction icon. Shared chart-ui.js also used by Platform Adventure references.
- Rhythm Detective plays rhythm on lowest selected pitch of student instrument, compact top-right play/stop, numbered tinted answers. Rhythm Echo uses electronic snare and pulse-synchronized Listen/2/3/4 and Now your turn/Rea/dy/Play visual count-in. Rhythm Builder starts/clears to four genuinely empty beat cells, palette underneath, no staff, no automatic filling; half-note ownership and explicit rests retained. Playback available for a complete sounding measure.
- Play Your Instrument includes physical/virtual keyboard modes, D/R/M/F/S and on-screen note buttons; sampled fixed-length attacks, no automatic scoring. Keyboard voice is independent of play-along audio. Platform Adventure replaces visible practice/challenge selection with 60/80/100/120 BPM difficulty buttons, three selectable worlds (space, original provisional superhero/medieval SVG art), melody/electronic backing always on, honors system reduced-motion preference without manual option, shared fingering charts. Keep space-adventure.html and legacy lesson mode IDs for link compatibility. Intermediate difficulty names provisional. Song Library behavior unchanged; adventure link label renamed.
- Pitch Detective uses two-step simplified instructions and synchronized DO/mystery visual cues. Melody Maker direct staff pitch/rhythm placement via drag or tap, optional keyboard placement tools, explicit blank beats, paired eighths editable separately, validated duration and half-note ownership, existing undo/redo, playback, draft and adventure transfer. Source/teacher library and lesson completion preserved.
- 1,421 new model checks, 228,532 composition, 361,166 listening and 7,675 shared renderer/mock-audio checks passed; generated student pages exactly match build. Simulated Note Detective, Rhythm Lab, Play Your Instrument, Pitch Detective, adventure and maker checks passed (19 checks); fingering model/target tests passed, initial simulated reverse prompt test assumed pressed valves and was corrected by using truly black chart strokes; full physical click/drag, browser audio/visual and Chromebook review pending.

# v0.17 — Melody Echo keyboard and Melody Puzzle neutral slots
- Melody Echo uses D/R/M/F/S keys and matching touch buttons, limited to selected pitches. Sampled student instrument sounds; automatic exact pitch-sequence checks after the expected number of attacks, ignoring rests, rhythm, timing and duration. Repeated pitches require separate key presses; held-key autorepeat ignored. Undo, clear, retry, optional reveal/play-along and skip/next phrase. Lesson completion remains learner-confirmed.
- Melody Puzzle missing pitches use full-staff-height neutral dashed slots with duration labels underneath, no notehead or pitch-specific stem. Filled notes return to actual staff position. Visible eighth notes next to an empty slot use individual flags until paired notes are filled. Imported repertoire prompts unchanged.
- Passed 360,377 listening model assertions, 2,858 repertoire checks, 7,675 shared renderer/mock-audio checks and 56 simulated interface checks across four instruments. Real keyboard latency, touch, audio and visual review pending.

# v0.16 — My Teaching Library and student instrument inheritance
- Educator approved v0.15 lesson navigation. Add local teacher resource library for adapted music, single-activity resources and structured lessons. Save from Music Designer and Teacher Studio, reopen/update or save a copy, search/filter by resource type and collection, rename, duplicate, delete, preview and copy student links. Music resources retain adapted score, practice settings and selected excerpt; not original XML or note editing. Lesson resources preserve exact validated lesson payload. JSON backup/import merges, skips exact duplicates, preserves conflicting versions as separate resources and validates before storage. Browser-local only, shared browser profile access possible; no student records, server, account, sync or remote backup. Limit 200 resources / 1.8M JSON characters. Shared links remain snapshots independent of library edits.
- All structured lesson activities inherit saved student instrument, including old links with explicit instrument fields; remove redundant lesson and teacher lesson-step instrument selection. Other lesson settings, progress bitmask and completion behavior preserved. If no saved profile, standard Trumpet default applies; change instrument at student home. Music Designer preview instrument and standalone music links remain configurable.
- 47 library/instrument model assertions, 1,581 existing lesson checks, 19,492 progress checks, 2,858 repertoire checks, 21 simulated editor/library/lesson interface checks and exact generated-page build comparison passed. Actual browser storage/export/download/import and school Chromebook verification pending. Melody Echo/Puzzle revisions remain pending educator discussion, not changed here.

# v0.15 — direct lesson navigation and progress
- Structured activities display a completion control in their lesson banner. Explicit completion records that individual step, opens the next incomplete activity directly, and returns to the overview when every step is completed. No automatic musical assessment or mastery claim.
- Lesson overview shows an actual per-step checklist and progress bar, permits revisiting any activity, resumes the next incomplete step, and offers confirmed reset. Progress is scoped to the exact lesson content in browser-tab session storage; refresh and back navigation retain it, but closing the tab may discard it. No student identity, score, server record or cross-device persistence. Storage failure is reported instead of silently advancing.
- 19,492 progress model assertions, 1,581 legacy lesson checks, 2,858 repertoire lesson checks, and 15 simulated navigation/dashboard checks passed. All three generated student pages match their build outputs. Real browser/device review pending.

# v0.14 — repertoire-derived structured lessons
- Educator confirmed actual Jingle Bells MusicXML import worked in v0.13. Music Designer can create an editable seven-step lesson from an imported melody or selected two-measure section. Store the adapted score once in a version-2 lesson link; preserve version-1 lessons. Note Detective and Fingering Match use extracted vocabulary; Rhythm Detective/Echo target actual measure rhythms, Melody Echo/Puzzle use actual one-measure event timelines, score practice and Space Adventure retain the complete chosen excerpt. Rhythm distractors may be generated from the same vocabulary. Skip fully silent measures for listening/rhythm prompts; preserve all rests in performance. Teachers can edit/reorder/remove steps, select linked sections and supports, reopen shared links; imported steps derive exact pitch/rhythm settings from the chosen section. No source score upload, account or remote records. Invalid imported rhythm/listening links cannot silently start generated practice.
- 2,858 repertoire-lesson model checks, 1,581 legacy lesson checks, 34 simulated page checks before final invalid-link guard, and generated-page build comparison passed. Browser, classroom link sharing, actual educator repertoire and touch/audio review pending. Fixed one-measure listening prompts and paired-measure section choices are provisional; arbitrary named phrases, persistent library, expanded import/editing and final UI deferred.

# v0.13 — Music Designer import review and Note Detective default
- Educator reports Teacher Studio promising; deeper review pending. Note Detective free practice starts with colored notation (subject to the student's color support preference) and no text on the note. Individual label support can be enabled without resetting the question. New teacher Note Detective activities and sample lessons default labels off; explicit existing teacher lesson settings remain respected. Generated student build matches updated file.
- Music Designer reads local uncompressed score-partwise MusicXML, selects one part and 1–16 complete 4/4 measures, requires explicit source concert/written instrument convention and sounding tonic octave, validates exact pitch intervals and supported rhythm types. Adapts Do–Sol to selected target instrument register. Rejects unsupported notes, ties, chords, tuplets, dotted rhythms, multiple voices, pickups, repeats and out-of-range pitches. Directions, lyrics, articulation, original metadata and accompaniment are not retained; teacher selects practice tempo. Preview score/audio and generate self-contained score-practice and Space Adventure links, reopen adapted links. No upload of original file, remote storage, full score editor, compressed MXL, custom music within multi-step lesson links or MusicXML export yet. Use existing Melody Maker for original composition.
- 2,155 import model/renderer/schedule checks using fixture trees, 23,661 repertoire checks, 1,581 lesson checks, 7,675 renderer/mock-audio regressions and 15 Note Detective interface checks passed. Student build exact match. Native browser DOMParser/file picker, live deployment, listening and real teacher files still need review. Final odd-measure score row no longer adds an empty extra bar.

# v0.12 — Teacher Studio and Structured Lessons
- Educator confirmed Melody Maker functional behavior; UX redesign deferred. Virtual Ensemble moved to low priority. Student dashboard has Free Practice (all eight activities) and Structured Lessons. Three provisional literacy/instrument-skills lessons plus a six-step Hot Cross Buns pathway.
- Teacher Studio builds single-activity or up to eight-step lessons with activity/mode, instrument (fixed or student choice), exact pitch/rhythm vocabulary, tempo, initial supports, optional song/excerpt, objective and instructions. Edit, reorder, remove, preview, copy and reopen lesson links. Validated versioned URL fragments contain teaching content only, not student records; no backend, accounts, assignment tracking or persistent teacher library. Student advances by self-confirmation, can revisit steps and enable additional supports. Lesson settings do not overwrite free-practice preferences. Return banner on all eight activities; nested Song Library/Melody Maker adventure links preserve context during normal navigation. Teacher links may be long; classroom-platform sharing needs review.
- 1,581 model checks, 19 simulated teacher/runner checks before final import/invalid-link refinements, and 49 final bridge checks passed. Eleven page scripts syntax-checked. Actual browser/classroom link sharing and pedagogy review pending. Music Designer, MusicXML import, persistent library and detailed technique instruction deferred.

# v0.11 — Melody Maker review
- Add eighth student activity with four measures of 4/4, rhythm and pitch palettes constrained to the selected vocabulary, two independently selectable eighth-note pitches, draggable symbol preview, tap/keyboard beat placement, half-value continuation, eraser, undo/redo, clear and editable example. Replacement clears any overlapping whole symbols; half values cannot cross barlines.
- Empty beats differ from authored rests; score/audio preview uses temporary silent quarter rests for empty beats only. Playback uses calibrated instrument samples, optional electronic drums, four-beat count-in, local tempo, repeat and shared notation. Require all 16 beats intentionally filled and at least one sounding note for Space Adventure. No forced melodic contour or ending, grading, microphone, names in composition data or permanent storage. Validated tab-session draft enables return from Adventure; blocked storage prevents transfer with clear feedback. Missing/invalid draft is explicitly identified before generated practice fallback.
- 228,532 composition model checks and 165 simulated interface checks across 17 flows passed. Browser, actual drag/touch, musical playback and educator review pending. Four measures and beat-grid editor are provisional; no MusicXML or long-term save/export yet.

# v0.10 — Song Library review
- Educator confirmed Listening Lab audio works after v0.9.1; functional refinements deferred. Add seventh student activity, Song Library, with original beginner adaptations of Hot Cross Buns, Mary Had a Little Lamb, and the opening Ode to Joy theme (simplified cadence rhythm). All melodies predate modern copyright; no third-party arrangements copied. Display required pitch/rhythm vocabulary and compare to student's home selection; explicitly allow exploring unfamiliar notes without changing home preferences.
- Practice entire song or two-measure sections with local +/- tempo, four-beat count-in, optional sampled melody/electronic drum backing, repeat section, score highlight and optional fingering references. Repeats include a fresh count-in. Song/section and local tempo transfer into existing Space Adventure (including longer songs and speed challenge); no automatic pitch or rhythm substitution. No harmonic backing arrangements, song imports, data storage or microphone assessment yet.
- 23,661 repertoire model checks and 72 simulated library/adventure checks across eight instrument/page configurations passed. Browser playback and educator review of arrangements pending.

# v0.9.1 — browser audio startup and recovery
- Educator reported no sound in Listening Lab. Request media playback audio-session type where supported before resuming AudioContext; bound resume wait, detect interrupted startup, and use visible retry/error guidance. Listening Lab provides a collapsible neutral-tone sound test, independent of question scoring. No automatic timbre substitution; all approved samples, pitches and timing unchanged. Refresh versioned shared audio imports. 7,675 renderer/mocked-audio checks passed. Physical-device silence not reproduced; live site unavailable from development environment, actual audible playback needs educator verification.

# v0.9 — Listening Lab review
- Sixth student activity with three illustrated entry cards: Pitch Detective, Melody Echo and Melody Puzzle. Existing local samples, instrument profiles, selected pitch/rhythm sets and practice settings retained. Pitch Detective uses a fixed Do reference and a selected target; reference is not constrained by the selected vocabulary. Echo and Puzzle use one complete four-beat phrase with at least two attacks and only selected rhythmic values. Echo playback, optional score reveal and count-in play-along; no microphone or automated performance rating. Puzzle masks one to three sounding pitches while preserving rhythm, accepts drag/drop and tap/keyboard placement, and permits retries. Pitch Detective and Puzzle each use 10-question first-attempt scoring; Echo is open-ended. No saved student data.
- Shared renderer adds opt-in single-bar and pitch-mask modes; preserves default spacing. 273,524 model assertions, 7,673 notation/mocked-audio regression assertions before final minor mask-fill adjustment, and 560 simulated page checks across 32 configurations passed. Actual browser rendering, auditory review, device drag/touch and Chromebook testing pending. Single-measure phrase length, mask density and scoring are review-stage defaults.

# v0.8.3 — simplify drum backing
- Remove drum kit selection per educator direction. Electronic kit only, with existing on/off control; retain unused acoustic assets in repository. No changes to samples, melody, timing or other controls. Inline script syntax and selector removal validated; device playback pending.

# v0.8.2 — short-decay electronic drum kit
- Educator approves Iowa MF trumpet tone; preserve bank and calibrated pitch register. Educator found acoustic kick too boomy. Space Adventure defaults to an original 808-inspired electronic kit with a 180 ms kick, crisp snare and alternating closed hats. Moderate playback gains; retain Virtuosity acoustic kit via two buttons and backing-off control. Rhythm schedule and melody unchanged. Original generated WAVs, no Roland or other third-party samples.
- 7,653 renderer/mock-audio regressions, 26 reproducibility/waveform checks, 9 simulated kit-selection/scheduling checks passed. Actual listening, browser deployment and Chromebook review pending.

# v0.8.1 — Iowa MF trumpet and Virtuosity drumset
- Add four Iowa non-vibrato mezzo-forte trumpet recordings from documented processed mirror and four CC0 Virtuosity acoustic drum hits. Default sampled trumpet now loads Iowa; previous VSCO bank retained. Space Adventure uses actual drum samples rather than oscillator percussion. Preserve pitch targets, event timeline and count-in. Runtime octave guard checks decoded trumpet samples before playback. Direct original Iowa archive download unavailable; browser decode and educator listening pending. 7,653 renderer/mock-audio checks passed including synthetic octave guard tests.

# v0.8 — student UI/UX and expanded rhythms review
- Add player landing with tab-only display name and instrument emoji buttons; collapsible notes/rhythms sidebar and practice supports, +/- tempo; no visible student dropdowns. Add illustrated mode choices, direct note audition, trumpet arrow cues, beat-aligned Rhythm Detective and graphical drag/drop Builder with tap fallback.
- Add independent quarter/paired-eighth/quarter-rest/half-note/half-rest selections to student melodies, Rhythm Lab and Space Adventure. Preserve exact selected pitch/rhythm sets and four-beat bars. Half-note Echo measures attacks, not duration. Preserve original review activity pages and audio assets.
- 222,677 student model, 178,899 adventure model, 16,557 expanded-rhythm model and 7,641 renderer/mocked audio checks passed, plus 247 mocked page checks. No actual browser/audio audition or hardware drag validation. Browser confirmed prior v0.7.1 spacing. New samples, avatars and extended trumpet registers deferred.

# v0.7.1 — global notation spacing
- Remove fixed phantom leading space from two-measure systems. Reserve actual clef, key signature and first-system time signature space only; divide usable music area equally between measures. Give first and last notes/rests at least 32 SVG units from barlines or preceding header; ensure eighth-note spacing and note highlighting follow the new coordinates.
- Apply to shared Bravura and comparison renderers, Play Your Instrument and Space Adventure score. Correct original standalone Music Lab's four-measure layout and static example as well. One-note and single-measure rhythm tasks unchanged (no internal barlines). Preserve all notes, rhythms, colors, audio, staff positions and game timings.
- 7,641 renderer/mock-audio assertions passed, including dense eighth-note measures across all four instruments, staff and label modes. Original renderer checked in 24 configurations (768 event clearance checks). Actual browser and educator visual review pending. Space Adventure v0.7 educator reported functioning nicely; graphical quality still review-stage.

# v0.7 — Space Adventure review prototype
- Add separate Space Adventure student activity and fifth homepage tile. Reusable beat-to-platform timing engine, five-line staff, pitch colors/labels, duration-proportional platforms, Bravura quarter rests, animated astronaut, original layered SVG Crystal Moon-inspired scene and synchronized optional score.
- Adventure Practice and three-round Speed Challenge (+10 BPM per round, cap 140); generated melodies use exact selected pitch set and rhythm vocabulary. Four-beat count-in, calibrated sample melody, optional original synthesized percussion and metronome, reduced jumping motion, fingering reference. No microphone or performance scoring; no student data stored. Existing activities unchanged.
- Passed 166,157 model assertions and 580 simulated page checks across 16 play-through configurations before final minor display adjustments. Browser rendering, audio/device behavior and graphical quality review remain pending. Procedural vector art is a first-pass theme, not the approved high-polish video quality baseline. Song Adventure and additional themes deferred.

# v0.6.1 — student five-line staff and independent pitch toggles
- Educator requested removal of reduced-staff option and independent Do/Re/Mi/Fa/Sol selection. Student notation always uses five lines, including rhythm-only student notation. Teacher-review pages remain unchanged. Default Do/Re/Mi, keep at least one pitch selected; legacy level preferences migrate to their original pitch sets.
- Exact selected pitch sets control Note Detective, all Fingering Match modes and generated melodies; Rhythm Lab remains independent of pitch. Melody ends on lowest selected degree if Do is not selected. Preserve colors, tuning and fingerings.
- Passed 219,317 preference, quiz and melody assertions, plus 434 simulated page checks across all 31 nonempty subsets in five student views. Real browser/Chromebook review pending.

# v0.6 — student platform preview
- Separate student homepage at v03/student.html and four linked student views. Device-local, validated preferences and link-based fallback; no student identifiers, accounts or saved scores. Shared navigation, consistent cards, large controls, optional learning supports and mode selection.
- Generate student Note Detective, Fingering Match and Rhythm Lab views from review activity sources using node v03/build-student.js; preserve all original review pages. Play Your Instrument uses approved Bravura and calibrated samples, optional chart-derived fingering reference and generated four-measure melodies constrained by pitch and rhythm preferences.
- Passed 2,308 preference assertions and five mocked page-flow smoke sessions (15 checks). Actual rendering, touch/audio latency and school Chromebook testing pending. Student interface is a review prototype. Teacher-assigned paths and progress storage deferred.

# v0.5 — Rhythm Lab review prototype
- Add Rhythm Detective, Echo and Builder using a single four-beat event timeline, Bravura rhythm glyphs, Ta, Ta-di and quarter rests. Optional syllable labels, beat guides, adjustable tempo, touch/Space input and retryable echo scoring. No changes to prior activities or approved musical engine.
- Passed 4,262 rhythm-model checks and 1,216 simulated page-control checks across 48 interface sessions. Real browser/audio latency and Chromebook review pending.
- Educator confirmed Fingering Match v0.4.1 works; preserve this baseline.

# v0.4.1 — flute Sol fingering correction
- Educator confirmed first finger down on flute Sol (F5). Correct shared profile to T, 1, 2, 3, 4, P and enable Do–Sol in all three Fingering Match modes. Preserve pitch, audio, palette and all other fingerings.
- 37,420 fingering assertions across 1,200 simulated sessions; shared pitch tests and inline syntax checks passed. Device review pending.

# Proposed v0.4 — Fingering Match teacher-review prototype
- Add three chart-derived practice modes with optional color, solfège, reduced/full staff, calibrated sample playback, untimed sessions, retries and first-attempt summary.
- Distinguish trumpet Do/Sol by partial; require explicit partial selection in builder. Defer flute Sol until chart review. Preserve existing games and musical engine.
- Add 34,291 fingering/model assertions across 1,100 simulated sessions. Browser/device and chart fidelity review pending.

# v0.3.3 — restore intended sounding register
- Based on educator listening feedback, remove the redundant v0.3.1 octave-down offset while preserving the measured v0.3.2 sample roots. All playback modes now use nominal concert pitch. Trumpet/sax Do Bb3; flute/violin Do Bb4. No notation, fingering or palette changes.
- Update register tests and cache-bust audio/engine/sample requests. Educator approved v0.3.3 playback on December 2, 2026. Preserve as baseline; Chromebook and comprehensive accessibility validation remain outstanding.

# v0.3.2 — measured wind sample root correction
- Corrected root MIDI metadata of six wind samples by +12 after spectral analysis showed their recorded pitches were an octave above their previous labels. Original sample bytes and source-root labels preserved.
- Playback target register, written notation, violin, and approved Sol color unchanged. Versioned audio and sample URLs to avoid stale cached assets.
- Added real WAV spectral root regression checks; listening/device validation pending.

# v0.3.1 — educator review adjustments
- Sol color changed globally to #00805E, including the legacy Music Lab and Note Detective.
- Trumpet, flute and alto saxophone playback lowered 12 semitones; violin unchanged. Written notation and fingering profiles unchanged. Reference labels distinguish nominal instrument and playback pitches.
- Added register and palette regression tests, including all playback modes. Actual audio audition and device deployment validation pending.

# Proposed v0.3 — separate Notation & Audio Lab
- Added v03/index.html as a separate review application with shared Bravura renderer, responsive two-measure systems, independent notation supports and a legacy-style comparison.
- Added official Bravura v1.482 (verified font version) with OFL license and matching compact engraving metadata.
- Added ten CC0 source recordings across trumpet, flute, alto saxophone, solo violin and piano, with source paths and blob SHAs, on-demand bank loading and sample-based playback. Wind/string clips trimmed and level-scaled; two piano FLACs remain original.
- Added fixed comparison fixture, generated exercises, count-in, playback highlighting, reference pitches, written/sounding/fingering text and original/neutral audio comparison.
- Passed 1,737 renderer and mocked-audio assertions; all ten asset headers verified and eight WAV roots checked with coarse autocorrelation. Actual browser decoding, audible listening, long-note loops, complete sample coverage, true perceived loudness and device testing pending.
- No changes to original Music Lab or Note Detective; no new student data collection. Not deployed; review before integration.

# Proposed v0.2 — Note Detective
- Added separate, untimed visual pitch identification activity with ten-question sessions, neutral answer buttons, retry feedback, and independent staff/color/label settings.
- Added session-model tests. Browser and classroom validation pending. Music Lab unchanged.

# v0.1.1
- Fixed blank static score preview: embedded first exercise, visible browser warning, deterministic startup, score above controls.

# Changelog
## 0.1 — initial development lab
- Added four instrument profiles and chart-derived fingerings, core pitch and color library, transposition, degree math and rhythmic event generation.
- Added reduced/full/treble staff modes, selectable scaffolds, four-measure generation, synthesized playback with count-in and highlighting, fingering reference and source notes.
- Added randomized invariant tests and initial project specifications.
- No student-facing games or hosting yet.


## Arcade / Pitch Runner review prototype
- Separate Crystal Moon arcade page and hub, linked from student dashboard on review branch; original Platform Adventure unchanged.
- Canvas-rendered original procedural pixel-art prototype, fixed 24-step Do/Re/Mi pitch course, S/D/F keyboard and touch controls, four falls, score/combo/crystals, adjustable response window and untimed practice. Uses approved instrument pitch mappings and existing sample banks; no persistent scores or student data.
- Model checks passed in development isolate; Node regression file added. Actual browser, Chromebook, sound and visual review outstanding. Prototype is pitch-triggered discrete platform jumping, not continuous auto-run or rhythm scoring. No soundtrack or external game library in this first pass. Review before deployment.
