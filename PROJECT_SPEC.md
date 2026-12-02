# Unified Band Interactive Learning Platform — project specification
Version 0.1 | Development baseline

## Purpose
Enable independent, accessible instrumental practice on school Chromebooks, complementing ensemble instruction and providing pathways toward traditional ensembles. Independence is not defined as mandatory removal of accommodations.

## Approved scope
Trumpet, alto saxophone, flute, retuned violin. Viola and percussion deferred. No student-identifiable data, login, recordings or network dependencies in this prototype. Chromebook compatibility must be tested in the actual district environment.

## Architecture
Shared event timeline (degree, onset, duration, rhythmic grouping) drives notation and audio. Instrument profiles map pitch degrees to written and sounding pitches and source fingerings. A separate curriculum constrains exercise generation. UI scaffolds are independently configurable. Keep changes versioned, preserve approved behavior, and add regression tests for every musical bug.

## Roadmap
0.1: teacher-facing music lab; review and validate musical output. Next: pitch identification and fingering matching activities using validated engine; then rhythm activities and live-rendered play-alongs. Later: MusicXML, composition, adaptive learning, and district-approved accounts/progress/teacher dashboard. No paid services needed for offline prototype. Production hosting and privacy approval not yet established.
