# Musical and notation standards — v0.1

Approved: movable Do anchored to concert B-flat; five-line Unified Clef places Do on second line (bottom=0 diatonic steps); reduced two-line staff starts at Do and expands with pitch vocabulary. Three-line reduced staff with Sol is an implementation decision, not a mandatory progression. Colors and solfège labels independently configurable; traditional notation available. Boomwhacker colors use movable-Do mapping, per https://funmusicco.com/boomwhackers/ (unofficial digital reference; Fa and Fi/Se share the same code). Pitch and audio should never be separately authored.

## Core instrument assumptions (review required)
Trumpet written C4 / sounds Bb3; Eb alto sax written G4 / sounds Bb3; flute written/sounding Bb4; violin sounds Bb4, written as sounding pitch. Violin tuned Ab3 Eb4 Bb4 F5. Conventional violin transition after returning to normal tuning is unresolved. Chart Ti corresponds to A below Do. Source diagrams: Unified Band Fingering Charts (2).pdf pp. 1–4, as supplied by educator. Preserve their actual fingerings. Flute Sol shows left index lifted; verify this before student use. Violin Ti chart marks third finger on Eb string; A requires raised third finger (tritone); verify tape/position convention before enabling Ti. Upper-register arrows for trumpet Sol and La retained. No unverified extended fingering choices presented to students. Current UI covers Do–Sol only.

## Chromatics and extended range
Pitch engine supports semitone math and arbitrary diatonic offsets. Enharmonic spelling, accidentals, chromatic staff rendering, range constraints and complete extended fingering library require subsequent validation. The full palette is defined in engine.js; all colors repeat at the octave. Core notation uses conventional 4/4, quarter notes, paired eighth notes, quarter rests. Rhythm expansion is a future milestone. Traditional rendering is a custom draft, not an engraving-grade renderer.

## Audio
Default instrument-like synthesis; piano-like and pure-tone options. Not real instrument samples. Four-beat audible count-in; metronome adjustable. Written and sounding pitch use the instrument profile. No microphones or recordings.
