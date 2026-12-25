# Cinta Tingkat 17 — Episod 1: Jiran Baru

An interactive **1-minute (01:00) Three.js 3D web animation** bringing Episode 1 of the Malaysian microdrama *Cinta Tingkat 17* to life in the browser.

**Live Demo:** https://c-fu.github.io/Cinta-Tingkat-17/

> *"Rumah dekat, hati jauh. Kadang-kadang cinta cuma dipisahkan oleh satu dinding."*

---

## Overview

- **Story:** Single mother **Farah** (Unit `17-08`) moves into Apartment Seri Mawar with her 6-year-old son **Danish**, only to clash immediately with **Hakim** (Unit `17-09`), the sharp-tongued architect working from home next door.
- **Format:** Vertical **9:16** microdrama cinema stage (toggleable to **16:9**), 14 directed shots, deterministic 60-second timeline.
- **Audio:** Self-contained procedural **Web Audio API** sound effects & ambience (door slams, box thud, phone buzz, muffled neighbor murmur, heartbeat thump, dusk chords) plus optional Bahasa Melayu `speechSynthesis` **Voice** toggle.
- **Subtitles:** Dual **Bahasa Melayu + English** dialogue captions.

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` and click **Play Episode 1**.

### Production Build

```bash
npm run build
npm run preview
```

---

## Playback Controls & Shortcuts

| Action | Control / Key |
| --- | --- |
| Play / Pause | **Play** button or `Space` |
| Restart | **Restart** button or `R` |
| Seek / Jump Shots | Drag timeline scrubber, **Prev / Next**, or `←` / `→` |
| Toggle Subtitles (BM + EN) | `CC` pill or `S` |
| Toggle BM Speech Synthesis | `Voice` pill |
| Toggle SFX & Ambience | `Audio` pill or `M` |
| Switch Aspect Ratio | `9:16` / `16:9` pill |
| Playback Speed | `0.5×` / `1×` / `1.5×` / `2×` pill |

---

## Episode 1 Shot List (00:00 – 01:00)

| Shot | Time | Type / Lens | Description |
| --- | --- | --- | --- |
| S01 | `00:00–00:04` | MS · `35mm` | Farah carries a heavy box outside `17-08`; door `17-09` swings open forcefully. |
| S02 | `00:04–00:08` | MCU · `50mm` | Hakim stands irritated in doorway `17-09` confronting her about the noise. |
| S03 | `00:08–00:12` | MCU · `50mm` | Farah lowers the box, adjusts her dusty-pink hijab, and replies sarcastically. |
| S04 | `00:12–00:17` | 2-Shot · `35mm` | Hakim steps out gesturing at the stacked boxes; Farah fires back defensively. |
| S05 | `00:17–00:22` | OTS · `50mm` | Over-the-shoulder confrontation as Farah crosses her arms. |
| S06 | `00:22–00:26` | Tight 2S · `50mm` | Symmetrical stare-down of egos between Farah and Hakim. |
| S07 | `00:26–00:30` | MS → CU · `35mm` | Hakim storms back inside `17-09` and slams the door; push-in on Farah. |
| S08 | `00:30–00:35` | MS · `35mm` | Farah and Danish enter `17-08` with the final moving box at dusk. |
| S09 | `00:35–00:40` | MS · `35mm` | Interior **Rumah Farah (`17-08`)** living room at golden dusk. |
| S10 | `00:40–00:45` | MS · `35mm` | Interior **Rumah Hakim (`17-09`)** architect office; his phone buzzes on the desk. |
| S11 | `00:45–00:50` | MCU · `50mm` | Farah freezes by the shared wall as a tense voice carries through. |
| S12 | `00:50–00:55` | MCU · `50mm` | Hakim speaks harshly on the phone beside the shared wall (cliffhanger setup). |
| S13 | `00:55–00:58` | CU · `50mm` | Shocked close-up reaction on Farah as a heartbeat thumps. |
| S14 | `00:58–01:00` | WS · `35mm` | Dusk corridor pull-back showing closed units `17-08` and `17-09` (*Bersambung…*). |

> Shots **S01–S07** follow the exact verbatim 30-second treatment; **S08–S14** complete Episode 1's cliffhanger using Mood Board 02's interior references.

---

## Project Structure

```text
├── index.html          # Theater UI shell & transport controls
├── vite.config.js      # Vite configuration
├── src/
│   ├── main.js         # Three.js renderer, player loop, scrubber & shortcuts
│   ├── director.js     # Deterministic shot-by-shot camera, lighting & posing
│   ├── environment.js  # Level 17 corridor, doors, interiors, skyline & props
│   ├── characters.js   # Articulated Farah, Hakim & Danish 3D rigs + expressions
│   ├── shots.js        # 60s shot list, lenses, moods & BM/EN dialogue cues
│   ├── textures.js     # Procedural PBR canvas textures & signage plaques
│   ├── audio.js        # Web Audio API SFX, dusk ambience & optional BM TTS
│   └── styles.css      # Warm-charcoal & dusty-pink cinema styling
└── source_documents/   # Story bible, treatments, notes & visual references
```

---

## Source Documents & References

- [Synopsis](source_documents/Synopsis.md)
- [Synopsis Episodik](source_documents/Synopsis%20Episodik.md) · [Notes](source_documents/Synopsis%20Episodik%20Nota.md)
- [Character Bible](source_documents/Character%20Bible.md)
- [Farah Character Reference](source_documents/Farah.md) · [Farah.png](source_documents/Farah.png)
- [Episode 1 Treatment (00:00–00:30)](source_documents/Episode%201%20Treatment.md) · [Notes](source_documents/Episode%201%20Treatment%20Notes.md)
- [Episode 1 Mood Board 01 Notes](source_documents/Episode%201%20Mood%20Board%20Notes.md) · [Moodboard.png](source_documents/Episode%201%20Moodboard.png)
- [Episode 1 Mood Board 02 Notes](source_documents/Episode%201%20Mood%20Board%202%20Notes.md) · [Moodboard%202.png](source_documents/Episode%201%20Moodboard%202.png)

### Visual Reference Sheets

![Farah 3D Character Reference Sheet](source_documents/Farah.png)

![Episode 1 Environment Mood Board 01](source_documents/Episode%201%20Moodboard.png)

![Episode 1 Environment Mood Board 02](source_documents/Episode%201%20Moodboard%202.png)

---

## Tech Stack

- [Three.js](https://threejs.org/)
- [Vite](https://vitejs.dev/)
- Vanilla ES Modules, CSS3 & Web Audio API
