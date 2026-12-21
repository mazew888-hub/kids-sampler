# Echo Pop — Product Outline Reconstruction

**Status:** Working product baseline reconstructed from conversations on December 19–20, 2026.  
**Purpose:** Establish a durable source of truth for product direction, decisions, open questions, and implementation follow-up.  
**Repository:** `mazew888-hub/kids-sampler`

> **Documentation rule:** Do not silently turn an idea, inference, or code observation into a confirmed product decision. Keep the status labels below current. When a decision changes, record what changed and why rather than erasing the history.

## Status key

- **Confirmed** — explicitly established by the user.
- **Proposed** — a direction under consideration, not yet approved.
- **Open** — needs a product decision.
- **Needs verification** — requires checking the current implementation or recovering missing discussion context.
- **Superseded** — no longer the current direction; retain only as decision history.

---

## 1. Product vision

### Confirmed

Echo Pop is fundamentally about **music-making and experimentation**, not about exploring a world. It should feel like a creative musical playground that invites children to experiment, discover, compose, and play.

The intended audience is approximately **ages 4 through adults**.

Echo Pop should be excellent at enabling people to:
- Make melodies.
- Build compositions and songs, from short ideas to longer-form pieces.
- Create rhythms and beats.
- Combine and manipulate sounds.
- Improvise and jam.
- Record and transform everyday sounds.
- Discover unusual musical textures and unexpected combinations.

The goal is not simply to provide a collection of isolated mini-games. The modes should offer different ways to create and experiment with music, with meaningful connections between them.

### Product principles

- The music and creative activity are the center of the experience.
- The core experience should be rewarding without requiring progression or unlocking.
- Discoveries and additional possibilities can emerge over time, but should not obscure the immediate creative experience.
- Unexpected responses and playful experimentation are valuable when they support musical discovery.
- Keep the experience accessible to a broad age range without making it feel limited to very young children.

---

## 2. Overall experience and navigation

### Confirmed

- The opening screen has three destinations: **New Game**, **Continue**, and **Gallery**.
- **New Game** starts in the **Record** experience.
- **Continue** restores the **entire creative environment exactly where it was left off**, including the active mode, musical material, unfinished work, artwork, and settings.
- There are **three save slots**. The exact New Game slot-selection and overwrite behavior remains open; do not assume it without recovering the original decision.
- A **compact mode selector remains visible** so the child can move between modes without having to return to a separate world or hub.
- Record is the starting point for creating source material; the other modes are where children experiment with and play those sounds in different ways.

### Proposed / unresolved

- The earlier Home World concept included an explorable hub, fast-travel Stage Select, full-screen modes, and transitions or exits that reconnected modes to the world.
- The user later said the Home World was becoming a distraction and was considering cutting it.
- **Current status: Open.** Do not treat the Home World as part of the committed design. The music-first direction and always-visible compact mode selector reduce the need for a world hub, but the final cut decision should be recorded explicitly.

### Navigation follow-up

- Preserve the distinction between starting a fresh game and continuing a previous one.
- Verify how the active mode and full creative state are captured and restored for Continue.
- Avoid adding navigation structure that competes with music-making.

---

## 3. Record, sound editing, and Buddies

### Confirmed

- Recording is the entry point for making source material.
- After recording, there is an editing step where the child cuts each part to the **exact audio span** they want assigned to an individual Buddy.
- The selected edit is authoritative: the Buddy should use the chosen audio span.
- Replacing a recording must not leave stale audio from the previous recording playing or attached to a Buddy.
- Buddies are the child's sound sources and should manifest differently in different areas or modes.
- Buddy behavior should support musical experimentation rather than become a distraction from it.
- The Record screen is where the experience starts; the other modes should let children experiment and play with the sounds in distinct ways.
- Generic or substitute sounds must not silently replace the child's recorded material.

### Shared Buddy source and mode-specific treatment — Confirmed architecture

The shared musical foundation is the child's current Buddy assignments. Every mode should use those current source sounds rather than silently substituting generic material.

The modes remain distinct creative and listening experiences. They are not merely different interfaces for one generic sound player.

The child deliberately initiates transformations; the app should not unexpectedly alter a Buddy's sound.

The transformation model has two scopes:

- **Buddy-level edits:** changes that alter the Buddy's sound itself. These belong to the Buddy and travel with it when the child moves to another mode. The original Buddy identity and source remain recognizable/preserved.
- **Mode-specific treatments:** instrument, performance, or environment treatments that belong to the mode where they were created. They do not automatically follow the Buddy elsewhere.

Each mode remembers its own Buddy settings/treatment. Returning to a mode should restore that mode's treatment rather than forcing the child to rebuild it.

A prior assistant summary described a **Silly Voices** concept for transforming recorded Buddy sound rather than the child's live voice, with examples such as Chipmunk, Dino, Robot, Alien, Echo Cave, and Backwards. However, the current code explicitly comments that Silly Voices was removed on December 18. Treat its return and exact transformation set as **unresolved**, not as a confirmed feature requirement. Do not conflate it with Piano's instrument choices or the current app-wide Cave/Radio/Underwater effects.

This establishes the following state model:

1. **Source identity:** the recorded and edited audio span assigned to each Buddy.
2. **Buddy-level state:** transformations deliberately attached to that Buddy and intended to travel with it.
3. **Mode-level state:** each mode's own instrument, performance, or environment treatment for the Buddy; it is remembered by that mode and does not automatically travel.
4. **Session state:** the broader creative environment, including active mode and unfinished work, restored by Continue.
5. **Gallery creation:** a saved audiovisual creation that remains in the shared Gallery independently of the active session and save slot.

Re-recording or changing a Buddy's edited source must update the shared source identity consistently. It must not leave stale audio playing in another mode. The exact behavior when a source changes while mode-specific treatments exist still needs specification; do not silently discard or unpredictably carry those treatments. Buddy-level edits must be child-initiated, and the original Buddy identity must remain intact.

### Proposed cross-mode source contract — implementation target

For any mode that plays a Buddy, its source should resolve in this order:

1. The Buddy's current recorded and edited audio span.
2. A sound the child has deliberately selected from the Buddy-sound Library, where that mode supports Library assignment.
3. An explicit unavailable/empty state if neither source exists.

A synthesized or generic sound must not silently impersonate the child's Buddy recording. If a mode intentionally offers synthesis as a separate instrument or creative source, it should be presented as such rather than as a fallback recording.

**Status:** The source hierarchy is a proposed implementation contract derived from the confirmed user constraints. Confirm mode-specific exceptions during the product-level mode pass.

### Design implications to preserve

- Treat each Buddy as a meaningful representation of a sound source, not merely a decorative character.
- Make the relationship between the recorded/edited sound and the Buddy's behavior understandable.
- When a mode transforms, layers, or processes a Buddy's sound, preserve a clear connection to the child's original material.
- Any fallback behavior (for example, when a microphone or recording is unavailable) must be explicit and must not misrepresent substitute audio as the child's recording.

### Needs verification

- Exact Buddy count, assignment rules, and whether a Buddy can hold multiple clips.
- What happens when a child re-records, re-edits, deletes, or replaces a Buddy's sound.
- Microphone permission-denied and unavailable-device behavior.
- Whether all modes currently consume the edited Buddy audio consistently.

---

## 4. Modes and musical capabilities

The product should be organized around modes that provide distinct ways to work with the child's sounds. The list below reflects modes discussed or known to exist; it is not a claim that the final mode roster is closed.

### Record and edit — Confirmed

Capture sounds, then edit each part to the precise span assigned to a Buddy. This is the starting point for creating source material.

### Beats — Existing mode; behavior needs verification

A rhythm/beat-making space. The implementation has previously been observed to share audio buffers with Record; verify the current code and intended interaction before changing it.

### Drums — Existing mode; behavior needs verification

A percussion-focused space. A prior code inspection suggested synthesized fallback sounds may be used; verify whether and when those sounds are used, and ensure they do not silently substitute for user-created Buddy material.

### Jam — Existing mode; behavior needs verification

An improvisational/jamming space. A prior code inspection suggested hard-coded oscillators and a weak connection to recorded Buddy material. Verify the current implementation and define how Jam should use the child's sounds.

### Piano — Existing mode; behavior needs verification

A piano-oriented musical space. Preserve its distinct musical purpose while ensuring it fits the shared creative environment.

### Singing / pitch practice — Discussed experience; implementation status needs verification

A practice flow was described:
1. The child taps a button to begin.
2. A countdown gives them time to get ready.
3. The child sings the musical phrase.
4. The app plays back the phrase on piano.
5. The child can retry or continue through a sequence represented by falling notes, with a familiar rhythm-game readability.
6. A speed slider lets the child slow the material to a manageable pace.
7. The intended top speed is the tempo at which the child originally sang the phrase. The slider allows them to slow it down; the experience may also begin slowly and increase as they demonstrate success.
8. Visual feedback should build on the visual language already established in the app.

**Open details:** exact scoring/feedback model, retry versus continue behavior, how the sung tempo is measured, and how speed adapts.

### Current nine-mode roster — recovered

The nine destinations/modes recovered from the product discussion are:

1. **Record** — capture and edit source sounds.
2. **Library** — a place for saved/favorited Buddy sounds; the current implementation uses it this way. It is not yet established as the Gallery for audiovisual creations.
3. **Beats** — rhythm and beat creation.
4. **Tunes** — melodic pattern creation from Buddy sounds.
5. **Piano** — direct instrument play, timbre exploration, and singing/pitch practice.
6. **Drums** — percussion-focused creation.
7. **Jam** — improvisation and spontaneous musical exploration.
8. **DJ** — sound manipulation and performance; exact intended interaction needs product-level definition.
9. **Paint** — visual creation/response; clarify its relationship to music-generated artwork.
10. **Songs** — longer-form composition and song-building; exact arrangement model needs definition.

This is the **user-discussed destination set**, not an assertion that the current code's mode tray matches it one-for-one. The current code tray actually lists Record, Beats, Tunes, Piano, Drums, Jam, Paint Music, Song Maker, and DJ; Library is accessed as a shelf/destination outside that tray. The earlier reconstruction incorrectly grouped Tunes and Piano together. The user has clarified that they are very different experiences and must remain separate modes. The remaining roster discrepancy is Library: it is a Buddy-sound utility outside the current nine-item mode tray, not a replacement for either Tunes or Piano.

The nine destinations' detailed designs are not all finished. Keep the recovered set visible and resolve purpose and connections at the product level rather than reopening the roster as a blank-slate interview.

---

## 4A. Mode architecture — responsibility map

This is a product-level working map that separates each experience's intended creative role from what the current code already does. It is not a final interaction specification. The purpose is to prevent modes from collapsing into variations of the same activity while making their shared Buddy source material consistent.

| Destination / experience | Intended creative responsibility | Current implementation evidence | Product status / unresolved boundary |
|---|---|---|---|
| **Record** | Capture sounds and edit the exact source span assigned to each Buddy. | Microphone recording, take editing, Buddy pads, trim handles, and auto-chopping exist. | Core responsibility confirmed. Verify the first-use experience, re-recording replacement, and source-buffer refresh across modes. |
| **Library** | Keep and reuse favorite Buddy sounds as a source palette. | Separate Library stores reusable Buddy audio and metadata; it can preview, rename, reuse, and share/import audio. | Distinct from the audiovisual Gallery. Confirm whether Library is a mode destination, a dock/shelf utility, or both. |
| **Beats** | Build and perform rhythmic patterns using the child's Buddy sounds. | Step sequencer uses the parent app's Buddy pads, beat patterns, tempo, and hit/save functions. | Core responsibility supported by current code. Define whether patterns are mode-specific state and how they are carried into Songs. |
| **Tunes** | Build melodic patterns from Buddy sounds, using a visual note grid and selected Buddy source. | Eight-row melodic step grid; selecting a Buddy and placing notes triggers that pad at the selected pitch. | Separate mode from Piano. Its pattern-building interaction is distinct from direct keyboard/instrument play. |
| **Piano** | Play notes directly as an instrument, explore timbres, and use the keyboard as a musical surface. Singing a melody into the app and playing it back as falling notes is an additional practice/discovery path. | Keyboard, instrument/sound wheel, and microphone pitch-detection / hum-along flow exist. | Core role supported. The full practice flow (countdown, retry/continue, target tempo and adaptive speed) needs comparison with the agreed concept. |
| **Drums** | Play Buddy sounds as a hands-on percussion instrument and create rhythmic performances. | Drum-pad performance and repeated rolls exist; it uses Buddy audio when available and contains synthesized fallback sounds. | Preserve the Buddy-first requirement. Any intentional synthesized instruments must be distinct and clearly presented, not silent substitutes for a child's recording. |
| **Jam** | Improvise, experiment, and make music spontaneously, potentially with another player. | Current implementation is a two-player, turn-based ring prototype with generated tones and stand-in Buddy envelopes. | The prototype's two-player mechanic is an existing capability, not yet a fully reconciled product decision. Define whether Jam is free improvisation, turn-taking, collaborative composition, or supports more than one of these. |
| **DJ** | Perform and transform recorded Buddy sounds through hands-on manipulation, playback, and effects. | Buddy-buffer playback, turntable/scratch interaction, pitch/reverse controls, and effects exist. | Strong fit with Buddy-source model. Define which transformations are attached to the Buddy and which remain local to DJ. |
| **Paint Music / Paint** | Draw gestures that become musical events, connecting visual expression directly to sound. | Drawn strokes are converted into notes and played using a selected Buddy source. | Core interaction exists. Define what is saved as mode state and how the visual drawing contributes to an audiovisual Gallery creation. |
| **Songs / Song Maker** | Assemble and revisit longer-form musical ideas using material created in other modes. | Stores up to eight tape/chapter snapshots of Beats and Tunes patterns; loading a tape restores those patterns into Beats and Tunes. | Strong foundation for composition. Define whether this is the primary long-form arrangement space, how it incorporates Piano/Jam/DJ/Paint material, and how complete audiovisual creations are captured. |

### Navigation and roster reconciliation — Open

The code currently exposes nine items in its mode tray: Record, Beats, Tunes, Piano, Drums, Jam, Paint Music, Song Maker, and DJ. The Buddy-sound Library is accessed separately from the dock.

An earlier product-level reconstruction incorrectly grouped **Tunes and Piano** together and counted **Library** among the nine destinations. The user has now explicitly clarified that Tunes and Piano are very different and must remain separate modes. Do not merge them. The remaining discrepancy is whether Library was ever intended to be counted as a mode destination; current code accesses it separately from the dock.

For now, keep these concepts separate in the architecture:
- **Opening destinations:** New Game, Continue, Gallery.
- **Creative modes in the current code:** the nine-item tray listed above.
- **Buddy-sound Library:** a separate reusable-sound utility.
- **Audiovisual Gallery:** the shared collection of saved complete creations.

The Tunes/Piano question is resolved: they are separate modes. The remaining roster reconciliation concerns Library's navigation status and the relationship between the recovered destination list and the current nine-item tray. Resolve that from the broader product architecture, not by reopening the distinction between Tunes and Piano.

## 5. Creative continuity and shared musical material

### Confirmed

Echo Pop should feel like one continuous creative environment, not a sequence of unrelated sessions.

- Moving between modes should preserve the shared creative state.
- Children should be able to build new music, move between modes, and continue experimenting without losing their work.
- Sounds and musical material created in one place should be reusable or layerable elsewhere where that connection makes musical sense.
- Each mode may create its own audiovisual artwork.
- A child can deliberately save an individual artwork/creation to a library.
- Saving an artwork does **not** end the broader creative session.
- Children can continue moving between modes after saving and continue building on their music.

### Open / needs definition

- The exact list of Buddy-level edits that travel with the Buddy versus mode-specific instrument/environment treatments.
- How the original Buddy identity is preserved and represented after child-initiated sound transformations.
- How a Buddy source edit/re-record affects existing Buddy-carried and mode-specific treatments in every mode.
- Which modes support deliberate Library assignment and which use only the current Buddy recording.
- Whether mode changes preserve live playback, sequencer state, arrangement state, and temporary edits in every case.
- How conflicts are handled when a source sound is edited after it has been used in another mode.
- The exact boundary between a saved, named creation and the ongoing unsaved session.

---

## 6. Saving, Gallery, and sharing

### Confirmed

- The experience has three save slots.
- **New Game** begins in Record. The exact slot-selection and overwrite behavior is still open.
- **Continue** restores the entire creative environment exactly where it was left off, including the active mode and work/settings.
- **Gallery** is one shared collection independent of save slots; it shows creations across sessions. The current code's **Library** is a separate Buddy-sound library.
- Individual audiovisual creations can be saved to a library without ending the current creative session.
- Gallery is for personal, on-device viewing and audiovisual sharing/export. It is **not** a public community gallery or social network.
- Sharing should preserve the relationship between the music and its visual artwork. The accepted direction is to share a complete audiovisual creation, not only an audio file or static image.
- Multiple creations should be saved automatically without requiring children to manage files manually.

### Gallery deletion interaction — Confirmed

Reuse the familiar Buddy drag-to-trash interaction:
- Drag the item to the trash.
- Pull it back to cancel.
- Close the lid to finalize deletion.
- The interaction should not require reading instructions.

### Needs verification / open

- Exact New Game slot-selection/overwrite behavior, plus the save triggers and retention policy for automatically saved Gallery creations.
- Whether Gallery supports rename, duplicate, reorder, and preview.
- Exact export/share format, quality, duration, and platform constraints.
- Whether saved creations capture a snapshot of the music and artwork or remain linked to editable source material.

---

## 7. Visual and audio identity

### Confirmed direction

- Build on the visual language already established in the app.
- Music-generated or music-responsive artwork is a central part of the experience, not an unrelated decoration.
- Modes may have their own visual personality while still feeling like parts of the same product.
- Visual feedback should make musical actions and changes feel legible and rewarding.
- Avoid world-building or visual spectacle that distracts from making and experimenting with music.

### Reference / open

The art direction is strongly tied to **Narita Boy** as a reference. This is an influence for the visual language, not an instruction to copy its aesthetic. The shared Echo Pop identity should hold across the product while each mode has its own visual personality. The artwork is created by the music: it reacts live, moving, shifting, and forming as the music develops into a distinctive audiovisual piece.

Musical inspiration references discussed include **Mr Wobbles, Reggie Watts, and Aaron Batzdorff**, particularly for unexpected combinations, improvisation/spontaneous discovery, and rich, unusual textures.

---

## 8. Pause, level selection, and terminology

### Confirmed

- The screen currently called **Channels** functions as the **Level Select**.
- “Channels” is leftover television language from an earlier concept.
- The functionality should remain; the wording should eventually move toward an arcade-style term.
- The user is not in a rush to make this wording change.

### Needs verification

- Inspect the current pause menu and actual behavior in each mode before documenting it as fact.
- Verify the current menu options, navigation destinations, and audio pause/resume behavior.
- A prior discussion mentioned Continue and Photo Mode (Coming Soon) in some contexts, but these should be checked against the current code rather than assumed to be universal.

---

## 9. Existing implementation — audit, not product decisions

The initial repository review has now established several concrete implementation facts; see `docs/IMPLEMENTATION_AUDIT.md` for source paths and implications. Key gaps against the product direction:

- The current app stores one creative state in IndexedDB, not three independently selectable save slots.
- The current startup code loads that one saved state automatically (or seeds a demo take if none exists); the visible startup/Continue/New Game flow needs to be reconciled with the agreed session model.
- The current mode variable initializes to Record; the saved state does not visibly include the active mode. Exact Continue restoration is therefore not implemented by the inspected state-save path.
- The current Library stores favorite/reusable Buddy sounds. A separate audiovisual Gallery experience was not found in the inspected code.
- Beats and Drums can access the parent app's Buddy/pad state; Jam is currently a standalone two-player prototype using generated tones and stand-in Buddy envelopes.
- The user-discussed nine-destination set differs from the current nine-item mode tray (see Section 4).

The following are preliminary observations from a prior code review. They are **not** confirmed product behavior and must be rechecked against the current default branch before implementation planning:

- Startup appeared to trigger recording automatically.
- A demo take appeared to be seeded but hidden until a recording action.
- Record and Beats appeared to share audio buffers.
- Drums appeared to have synthesized fallback audio.
- Jam appeared to use hard-coded oscillators and to be disconnected from recorded Buddy material.
- Piano was present in the codebase.

For each observation, determine:
1. What the code does now.
2. Whether that behavior is intentional.
3. What the intended product behavior is.
4. What changes are required, if any.

Do not mistake a code workaround or placeholder for an approved product decision.

---

## 10. Product decisions and unresolved questions

### Confirmed decision register

| Area | Decision |
|---|---|
| Product center | Music-making and experimentation, not world exploration |
| Audience | Approximately ages 4 through adults |
| Opening screen | New Game, Continue, Gallery |
| New Game | Starts in Record; exact save-slot selection/overwrite behavior remains open |
| Continue | Restores the entire creative environment exactly where it was left off |
| Save slots | Three; exact New Game slot-selection/overwrite behavior remains open |
| Mode navigation | Compact selector remains visible |
| Recording | Child edits the exact audio span assigned to each Buddy |
| Re-recording | Must not leave stale prior audio |
| Buddies | Manifest differently across areas/modes |
| Creative continuity | Mode switching preserves shared creative state |
| Saved artwork | Multiple audiovisual creations are saved automatically without requiring child file management; saving does not end the session |
| Gallery | One shared collection independent of save slots; personal on-device viewing plus audiovisual sharing/export; no public community gallery |
| Gallery deletion | Drag to trash; pull back to cancel; close lid to confirm |
| Channels | Existing Level Select function stays; name can change later |
| Home World | Not confirmed; user considering cutting it |

### Open decisions / recovery targets

1. Recover the remaining interview question wording and option meanings; preserve raw answer fragments without guessing what missing options meant.
2. Decide whether Home World is removed entirely; it remains under consideration, not a committed feature.
3. Define the shared creative state and mode-to-mode continuity contract.
4. Reconcile the user-discussed destination set with the current mode tray, especially Library versus Gallery and Tunes versus Piano.
5. Define each mode's creative purpose and map its Buddy-carried versus mode-specific transformations; preserve each mode's own Buddy treatment.
6. Specify the three-slot New Game flow, including slot selection/overwrite behavior, and exact Continue restoration; compare against the single-state implementation.
7. Define audiovisual Gallery creation, retention, and export behavior.
8. Define fallback behavior for microphone/recording failures.
9. Complete the pause-menu and audio-state audit.

---

## 11. Working process and change control

This document is the product-level baseline, not a substitute for detailed design specs or implementation tickets.

For future work:
- Read this document before proposing changes to Echo Pop.
- Maintain a separate decision log when decisions are made or changed.
- Use the status labels consistently.
- Keep confirmed decisions intact unless the user explicitly changes them.
- When a new decision has knock-on effects, identify the affected sections, modes, data/state contracts, and implementation areas.
- Work in coherent product-level passes. Avoid turning every detail into a separate interview question.
- Ask only when a decision materially blocks progress or when the source discussions do not establish the answer.
- After a substantial discussion, update the outline and decision log before moving to an unrelated area.
- Keep the outline, decision log, and implementation audit consistent with one another.

## 12. Immediate next steps

1. Recover and reconcile the full December 19–20 interview, especially the missing question wording and complete mode roster.
2. Expand this reconstruction into the canonical product outline, preserving confirmed decisions and clearly marking unresolved ones.
3. Create a dated decision log with the source conversation/date and rationale for each decision.
4. Audit the current repository implementation against the outline, beginning with startup/navigation, Record/edit/Buddy audio, mode transitions, save slots, Gallery, and pause behavior.
5. Review the resulting outline at the product level before turning it into implementation tasks.

---

**Baseline integrity note:** This reconstruction is intentionally conservative. Where the exact discussion or implementation evidence is unavailable, it says so rather than filling gaps with assumptions.


## 13. Recovered interview evidence (partial)

This section preserves answer evidence where the full original question wording has not yet been recovered. Letter answers are not interpreted without their corresponding option text.

### Round 1

- Audience: “Probably 4 through adults.”
- Answers recorded: Q1 A, Q2 B, Q3 A. The exact question wording and option meanings are not currently available in the recovered context.

### Round 2

**Q1 — capabilities to excel at (multiple selections):**
- Making melodies.
- Building compositions and songs.
- Creating rhythms and beats.
- Combining sounds.
- Unexpected sounds and combinations.
- Manipulating sounds.
- Improvising and jamming.
- Recording and transforming everyday sounds.
- Unusual musical textures.

**Q2 — desired musical character:**
- Selected **D**, meaning the music should be able to move among all three qualities: playful/surprising/chaotic; musical/harmonious; and strange/unconventional.

**Q8 — recovered answer fragment:**
- Answer: “Not always.”
- Related clarification: Piano is a musical-instrument mode; Buddies are one way to manipulate piano sounds. The art is created by the music and moves, shifts, and forms with it.
- The original Q8 wording is not currently available, so do not infer the precise proposition to which “Not always” referred.

### Round 3

- Q10 C, Q11 C, Q12 A.
- Q13 C: multiple creations should be saved automatically without requiring children to manage files.
- Q14 C: share/export the combined audiovisual creation.
- Exact question wording and remaining option meanings are not currently available in the recovered context. Preserve raw answer evidence where interpretation is not grounded.

### Gallery interview follow-up

- The opening screen has three destinations: New Game, Continue, and Gallery.
- Gallery is one shared collection, independent of save slots, showing creations across sessions.
- Q15 answer A was recorded; the exact option wording is not available. The prior assistant interpreted it as a single chronological visual collection, so retain that interpretation as provisional until the original option text is recovered.
- Gallery deletion interaction answer: B, favoring a playful physical interaction. The trash area appears when a creation is selected or dragged; dragging to it, pulling back to cancel, and closing the lid to confirm are the established interaction details.
- Q16 and Q17–Q20 exact wording/answers have not been recovered.

### Additional interview direction recovered

- Every mode uses the child's current Buddy sound assignments.
- Transformations are child-initiated; the app must not unexpectedly alter a Buddy's sound.
- Buddy-level sound edits travel with the Buddy, while mode-specific instrument/environment treatments stay with their mode.
- Each mode remembers its own Buddy settings/treatment; the original Buddy identity is preserved.
- A prior summary described Silly Voices as transforming recorded Buddy sounds, not live voice; current code comments say Silly Voices was removed December 18. Whether to restore it is unresolved.
- Modes are distinct listening/creative experiences rather than interchangeable views of one sound player.

- Music is the playground, not the world.
- Mode capabilities should be apparent and immediately usable; hidden discoveries can deepen the experience over time.
- The core experience should be excellent without requiring the child to discover hidden features first.
- Modes should be distinct, with connections between them where those connections make sense.
- Real-time musical play, editing/arranging, saving, sharing, cross-mode development, and responsive visual reactions all matter.
- Visuals should amplify the music, not compete with it.
- Musical inspirations: Mr Wobbles, Reggie Watts, and Aaron Batzdorff.

**Recovery limitation:** The available conversation summaries do not currently contain the exact wording for every interview question or all answer options. This is intentionally recorded as missing evidence rather than reconstructed from letter selections.
