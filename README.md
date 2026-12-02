# Unified Band Music Lab v0.1.1
Open index.html in Chrome on a computer (or serve the folder as a static website on approved hosting). No install or external service needed. Some managed Chromebooks block local files; use district-approved static hosting if necessary. Do not upload student data.

Try instrument selection, pitch level, notation mode, color/labels, rhythm vocabulary, tempo and playback. Click a note card to hear its sounding pitch. The UI is a teacher validation lab, not a student-ready learning platform.

Source: engine.js, template.html (replace /*ENGINE*/ with engine.js to rebuild index.html), test.js (run `node test.js`). PROJECT_SPEC.md, MUSIC_STANDARDS.md and CURRICULUM.md are the baseline. Keep the original ZIP and version subsequent changes. No third-party libraries required.

Known limitations: instrument timbres are approximate; no MusicXML, accounts, play-along games, persistent progress, fully engraved traditional notation, full chromatic UI or extended fingering library. Actual Chromebook deployment and audio listening still need review. Automated exercise checks and headless Chromium interaction checks are not equivalent to classroom testing.
