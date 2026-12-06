# Pitch Runner — Crystal Moon art production plan
Review direction: preserve approved jump feel; continuous running; staff-first pitch reading; visually ambitious original 2D arcade game; keep the existing game area and Unified Band branding. Current Canvas art is a prototype, not the quality target.

## Separate original asset deliverables
| Asset | Proposed production specification |
| --- | --- |
| Character master | Original astronaut, side profile facing right, strong silhouette, consistent proportions, transparent background, fixed feet anchor. |
| Character animation | Separate aligned frames/sheets for idle (4), run (8), jump ascent (3), airborne (2), land (3), fall (4), respawn (4). Frame counts are preliminary. |
| Sky | Seamless deep-space starfield, distant planet and atmospheric glow; independently scrollable. |
| Landscape | Separate distant mountains, near rocky ridges and foreground crystal formations; tile horizontally, transparent layers, consistent lighting and scale. |
| Platform kit | Modular neutral floating rock/technology platform, top/edge/middle pieces, alternate variations; musical pitch colors applied programmatically, not baked into the artwork. |
| Collectibles | Crystal idle animation, pickup burst, trail particles; alpha background. |
| Effects | Landing dust, jet trail, fall/respawn, milestone effects; optional reduced-motion mode. |
| Interface | Cabinet/title treatment, four-life heart icon, score/combo motifs; maintain contrast and keyboard accessibility. |
| Audio | Original loopable music, jump/land/collect/fall cues, preserve audibility of approved instrument sample pitches; mute and separate volume controls to review. |

## Integration constraints
- Preserve five-line staff, Do on second line, Re in space above, Mi on third line. Real noteheads/stems stay vector-rendered at exact pitch coordinates; no baked-in notation or solfège in image assets.
- Separate sprite geometry from hitboxes and animation timing; retain responsive launch from current run position. Current prototype uses fixed 24-pitch course and a 520 ms jump; not yet rhythm scoring or beat synchronization.
- Use local assets with documented provenance, no external runtime services. Save source artwork and optimized transparent sprite frames separately. Review one character/environment before producing variations.
- Target school Chromebook performance, test actual browser/touch/keyboard input, support reduced motion and untimed practice. No persistent student identifiers or scores.

## Review checkpoints
1. Gameplay and notation alignment: continuous run, jumps, missed-input fall, four lives, independent color and solfège toggles.
2. Approve character silhouette and environment visual direction separately.
3. Integrate sprite animation and layered backgrounds; compare with existing jump feel.
4. Add soundtrack/effects, polish, test on school hardware.
