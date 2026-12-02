# Musical and notation standards — v0.1

Approved: movable Do anchored to concert B-flat; five-line Unified Clef places Do on second line (bottom=0 diatonic steps); reduced two-line staff starts at Do and expands with pitch vocabulary. Three-line reduced staff with Sol is an implementation decision, not a mandatory progression. Colors and solfège labels independently configurable; traditional notation available. Boomwhacker colors use movable-Do mapping, per https://funmusicco.com/boomwhackers/ (unofficial digital reference; Fa and Fi/Se share the same code). Sol overrides the reference palette: #00805E, repeated in all octaves. Pitch and audio share the event timeline; playback register is an explicit instrument-profile-derived offset.

## Core instrument assumptions (review required)
Trumpet written C4 / sounds Bb3; Eb alto sax written G4 / sounds Bb3; flute written/sounding Bb4; violin sounds Bb4, written as sounding pitch. Violin tuned Ab3 Eb4 Bb4 F5. Conventional violin transition after returning to normal tuning is unresolved. Chart Ti corresponds to A below Do. Source diagrams: Unified Band Fingering Charts (2).pdf pp. 1–4, as supplied by educator. Preserve their actual fingerings. Flute Sol shows left index lifted; verify this before student use. Violin Ti chart marks third finger on Eb string; A requires raised third finger (tritone); verify tape/position convention before enabling Ti. Upper-register arrows for trumpet Sol and La retained. No unverified extended fingering choices presented to students. Current UI covers Do–Sol only.

## Chromatics and extended range
Pitch engine supports semitone math and arbitrary diatonic offsets. Enharmonic spelling, accidentals, chromatic staff rendering, range constraints and complete extended fingering library require subsequent validation. The full palette is defined in engine.js; all colors repeat at the octave. Core notation uses conventional 4/4, quarter notes, paired eighth notes, quarter rests. Rhythm expansion is a future milestone. Traditional rendering is a custom draft, not an engraving-grade renderer.

## Audio
Default instrument-like synthesis; piano-like and pure-tone options. Not real instrument samples. Four-beat audible count-in; metronome adjustable. Written and sounding pitch use the instrument profile. No microphones or recordings.

## Superseded playback register adjustment — v0.3.1 (historical)
Educator requested all wind playback one octave lower than the initial engine. Trumpet and alto saxophone Do play Bb2 (MIDI 46), flute Do plays Bb3 (MIDI 58), violin remains Bb4 (MIDI 70). This is an audio-register adjustment, not a change to written notation, fingerings or physical instrument transposition. All sound modes (including piano and neutral reference) use playbackMidi; the reference UI distinguishes nominal instrument pitch and actual playback pitch. Sample transposition may sound less natural below the recorded range; review with educator.

## v0.3.2 sample calibration
Wind sample metadata uses measured recorded pitch, not filename-derived pitch. Six wind roots corrected upward by 12 semitones so the existing playbackMidi targets are actually produced. Do not apply an additional octave offset to the pitch engine for this bug. Violin unchanged. Spectral regression checks verify actual sample energy at the calibrated root versus the lower octave.

## Educator-approved playback baseline — v0.3.3
Educator reports v0.3.2 is one octave too low. Remove the extra v0.3.1 playback offset, retain measured sample roots from v0.3.2. Playback equals nominal concert pitch: trumpet and alto saxophone Do Bb3 (MIDI 58, 233.08 Hz); flute and violin Do Bb4 (MIDI 70, 466.16 Hz). Written notation, fingerings, Sol #00805E, and violin playback unchanged. This supersedes the historical octave-down rule. Educator approved the v0.3.3 playback on December 2, 2026. Preserve these absolute sounding pitches, calibrated sample roots and Sol #00805E across all subsequent activities. Do not reintroduce the historical octave offset. This approval confirms playback review, not comprehensive Chromebook or extended-range/fingering validation.
