# Unified Band Music Lab v0.1.1
Open index.html in Chrome on a computer (or serve the folder as a static website on approved hosting). No install or external service needed. Some managed Chromebooks block local files; use district-approved static hosting if necessary. Do not upload student data.

Try instrument selection, pitch level, notation mode, color/labels, rhythm vocabulary, tempo and playback. Click a note card to hear its sounding pitch. The UI is a teacher validation lab, not a student-ready learning platform.

Source: engine.js, template.html (replace /*ENGINE*/ with engine.js to rebuild index.html), test.js (run `node test.js`). PROJECT_SPEC.md, MUSIC_STANDARDS.md and CURRICULUM.md are the baseline. Keep the original ZIP and version subsequent changes. No third-party libraries required.

Known limitations: instrument timbres are approximate; no MusicXML, accounts, play-along games, persistent progress, fully engraved traditional notation, full chromatic UI or extended fingering library. Actual Chromebook deployment and audio listening still need review. Automated exercise checks and headless Chromium interaction checks are not equivalent to classroom testing.

## Student platform v0.6 preview
Open `v03/student.html` on the hosted website. Choose instrument, notes and practice supports; four activity tiles open simplified student versions. Settings are local to the browser and passed in links for storage-blocked devices. No student names or scores are stored. Original review pages remain available. Run `node v03/build-student.js` to regenerate three student views after editing their original source pages; `node v03/student.test.js` checks preference handling. School Chromebook and device review are pending.

## Space Adventure v0.7
Open `v03/space-adventure.html` through the student homepage. Practice a generated melody in the Crystal Moon-inspired world, or repeat it in three increasing-tempo rounds. Timing and note choices follow student preferences. Original SVG scene and synthesized percussion are prototype assets. Run `node v03/adventure.test.js` for timing invariants. Browser/device and educator review required.

## Student UX v0.8
Student landing, emoji instrument selection, session-only nickname, collapsible settings and mode cards. Expanded exact rhythmic selections support half notes and half rests in student activities. Run node v03/rhythm-expanded.test.js in addition to student/adventure/notation tests. Existing educator review remains available. See UI_UX_STANDARDS.md for decisions and audio candidates.

## Listening Lab v0.9
Open `v03/listening-lab.html` from the student homepage. Pitch Detective, Melody Echo and Melody Puzzle inherit student settings. Listen to a tonic and target, repeat a one-bar phrase on the real instrument, or fill missing pitches through drag/drop or tap. Run `node v03/listening.test.js` and `node v03/test.js`. No recordings or saved performance data; actual device review pending.

## Song Library v0.10
Open `v03/song-library.html` from the student homepage. Select a traditional melody, practice the entire song or two-measure sections, adjust tempo, repeat with count-in, mute melody or backing, or launch the same excerpt in Space Adventure. `node v03/songs.test.js` verifies event timelines, readiness and section accuracy. Original simplified arrangements and device playback require educator review.

## Melody Maker v0.11
Open `v03/melody-maker.html` from student homepage. Choose rhythm and pitch (two pitches for eighths), place/drag into four measures, undo/redo/erase, hear the shared score and play a complete composition in Space Adventure. Drafts are browser-tab session only; no permanent storage, recording or assessment. Run `node v03/compose.test.js`; real browser and educator review pending.

## Teacher Studio and Structured Lessons v0.12
Open `v03/teacher-studio.html` to configure a single activity or sequence up to eight steps. Copy the generated `lessons.html` link; reopen it in Teacher Studio to edit. Student dashboard links to Free Practice and sample Structured Lessons. Activities show a return banner, with student-confirmed step completion. Links contain teaching content only; do not enter student-identifying details. Run `node v03/lessons.test.js`. No accounts, remote progress or MusicXML import yet. Classroom/browser sharing review pending.

## Music Designer v0.13
Open `v03/music-designer.html` from Teacher Studio. Import one part/excerpt from uncompressed MusicXML, select explicit pitch convention and sounding tonic, validate current rhythm/pitch vocabulary, preview adaptation, and copy student score-practice or Space Adventure link. Try Load example first. Source stays local; links contain adapted notes and title only (plus configured practice settings). Custom music lesson embedding and fuller editor/import support deferred. Run `node v03/music-import.test.js`; browser and actual source files require review. Note Detective starts without solfège labels and offers its own label support.

## Repertoire lessons v0.14
Import music in Music Designer, validate, select practice excerpt, then choose Create lesson from music. Teacher Studio opens seven suggested editable activities. Share a versioned lesson link; prior links remain supported. Rhythms and listening prompts use actual bars; full score and Space Adventure share exact excerpt. Run `node v03/repertoire-lessons.test.js` and `node v03/lessons.test.js`. Teacher confirmed basic MusicXML import with Jingle Bells; new lesson workflow needs browser and classroom testing. Named phrases and durable teaching library remain future work.

## Lesson progress v0.15
Complete an activity using its lesson banner to record the step and open the next incomplete activity. The overview displays the recorded checklist and supports replay/reset. Progress stays in the current browser tab; no student identity, server storage or grade. Test `node v03/lesson-progress.test.js`; real browser review pending.

## My Teaching Library v0.16
Open `v03/teaching-library.html` from Teacher Studio or Music Designer. Save adapted music, activities and lessons from their editors; reopen/update, copy, rename, organize by collection, preview/share and export/import JSON backups. Library uses this browser's local storage, not a synced account; export before clearing data or moving computers. Student progress is not in backups. All structured lessons use the student profile instrument; old fixed-instrument fields are retained only for link compatibility. Run `node v03/teaching-library.test.js`; actual browser storage and download review pending.

## Activity refinement v0.18
See student dashboard for updated activities, including Platform Adventure (legacy `space-adventure.html` URL), direct staff Melody Maker and virtual keyboard in Play Your Instrument. `node v03/activity-refinements.test.js` verifies new shared components; existing regression suites remain applicable. Theme artwork and intermediate difficulty labels are provisional, real browser/touch/audio review pending.

## Student dashboard v0.19
Open `v03/student.html`. Initial setup: nickname, instrument, avatar; editable later. Nickname and lesson progress remain tab-local, non-identifying avatar ID and practice settings stay in this browser. The actual 30-avatar/12-activity art is a separately prepared `design-art.js` to replace `v03/design-art.js`; fallback icons remain functional without it. Trophy Case is planned, not yet tracked. Run `node v03/profile.test.js`; real browser review pending.
