# v0.3 audition assets

This is a deliberately limited teacher-review bank, not a final SF2 or production engine. Each sample JSON stores the upstream path, Git blob SHA, root MIDI, license and data. The 8 wind/string recordings were trimmed around onset, averaged to mono, resampled to 22.05 kHz PCM, capped at 3.2 seconds, RMS/peak scaled and edge-faded. Their root note was checked with restricted autocorrelation; cents estimates are coarse, not applied as tuning corrections. Two piano FLACs are unchanged, and browser FLAC decoding and piano root pitches still require validation. No sample looping yet: durations must fit source clips; the long-note audition uses 2 beats at 80 BPM. Two roots per instrument are intentionally sparse; add more after review. No user-uploaded SF2 banks were redistributed.

- VSCO 2 CE: https://github.com/sgossner/VSCO-2-CE (CC0 1.0; Trumpet sustain, Flute non-vibrato sustain, Solo Violin Arco Vib).
- Karoryfer Weresax: https://github.com/sfzinstruments/karoryfer.weresax (CC0 1.0; clean condenser mic, soft dynamic).
- FreePats Upright Piano KW: https://github.com/freepats/upright-piano-KW (CC0 1.0; C4/C5 soft layer).
- Bravura: official OpenType font from https://github.com/steinbergmedia/bravura/blob/master/redist/otf/Bravura.otf, blob a6952f92d2d04de6e5ed961251b228fd25f56d93, with upstream OFL 1.1 license included. Metadata subset transcribed from educator-uploaded v1.482 JSON. The official font is embedded as a local stylesheet asset. Verify matching upstream version before production.

All files local to the application after acquisition; no CDN runtime. Piano levels and acoustic quality still require auditory review. The original synthesis comparison reproduces the previous oscillator choices; the legacy notation comparison is a recreation on the new layout, not a screenshot of the original.
