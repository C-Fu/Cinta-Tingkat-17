/**
 * Cinta Tingkat 17 — Episod 1: Jiran Baru
 * Full 60-second shot list & dialogue timeline.
 *
 * Shots 01–07 (00:00–00:30): Exact verbatim treatment from Copilot chat Turn 12.
 * Shots 08–14 (00:30–01:00): Continuation completing Episode 1's synopsis cliffhanger
 * using Environment Mood Board 02 interior references (17-08 living room, 17-09 office).
 */

export const TOTAL_DURATION = 60.0;

export const SHOTS = [
  {
    id: 1,
    code: 'S01',
    start: 0.0,
    end: 4.0,
    title: 'First Clash at 17-08',
    type: 'MS',
    lens: '35mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Farah struggles with a large cardboard box outside unit 17-08. Door 17-09 swings open forcefully behind her.',
    lines: [
      {
        start: 1.9,
        end: 3.9,
        speaker: 'HAKIM (O.S.)',
        bm: '“Boleh tak jangan buat bising?!”',
        en: '“Can you stop making noise?!”',
      },
    ],
  },
  {
    id: 2,
    code: 'S02',
    start: 4.0,
    end: 8.0,
    title: 'Hakim Appears at 17-09',
    type: 'MCU',
    lens: '50mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Slight low angle from Farah’s view. Rack focus from the door handle to Hakim’s irritated face at unit 17-09.',
    lines: [
      {
        start: 4.3,
        end: 7.8,
        speaker: 'HAKIM',
        bm: '“Dari tadi bunyi hentak-hentak. Orang tengah kerja lah!”',
        en: '“All that banging since earlier. I’m trying to work!”',
      },
    ],
  },
  {
    id: 3,
    code: 'S03',
    start: 8.0,
    end: 12.0,
    title: 'Farah Holds Her Ground',
    type: 'MCU',
    lens: '50mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Slow push-in as Farah lowers the moving box, adjusts her dusty-pink hijab, and replies with sharp sarcasm.',
    lines: [
      {
        start: 8.5,
        end: 11.9,
        speaker: 'FARAH',
        bm: '“Encik, saya baru pindah. Bukan tengah buat renovation.”',
        en: '“Sir, I just moved in. I’m not renovating.”',
      },
    ],
  },
  {
    id: 4,
    code: 'S04',
    start: 12.0,
    end: 17.0,
    title: 'Corridor Confrontation',
    type: '2-SHOT',
    lens: '35mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Hakim steps out into the corridor pointing at the stacked boxes; Farah fires back defensively.',
    lines: [
      {
        start: 12.3,
        end: 15.1,
        speaker: 'HAKIM',
        bm: '“Habis tu, kotak-kotak ni nak biar sampai bila?”',
        en: '“Then how long are you leaving these boxes here?”',
      },
      {
        start: 15.2,
        end: 16.9,
        speaker: 'FARAH',
        bm: '“Sekejap je lah!”',
        en: '“Just for a moment!”',
      },
    ],
  },
  {
    id: 5,
    code: 'S05',
    start: 17.0,
    end: 22.0,
    title: 'Arms Crossed',
    type: 'OTS',
    lens: '50mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Over-the-shoulder behind Hakim. Farah crosses her arms tightly as the argument heats up.',
    lines: [
      {
        start: 17.3,
        end: 19.6,
        speaker: 'HAKIM',
        bm: '“Baru pindah dah menyusahkan jiran.”',
        en: '“Just moved in and already troubling neighbours.”',
      },
      {
        start: 19.7,
        end: 21.9,
        speaker: 'FARAH',
        bm: '“Encik ni memang tak ada adab ke?”',
        en: '“Do you really have no manners?”',
      },
    ],
  },
  {
    id: 6,
    code: 'S06',
    start: 22.0,
    end: 26.0,
    title: 'Stare-Down of Egos',
    type: 'TIGHT 2S',
    lens: '50mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Symmetrical tight two-shot. Hakim raises a sarcastic eyebrow; neither neighbour backs down.',
    lines: [
      {
        start: 22.2,
        end: 24.4,
        speaker: 'HAKIM',
        bm: '“Kalau semua jiran macam awak, memang pening kepala saya.”',
        en: '“If all neighbours were like you, I’d lose my mind.”',
      },
      {
        start: 24.5,
        end: 25.9,
        speaker: 'FARAH',
        bm: '“Bagus. Pening terus!”',
        en: '“Good. Keep losing it!”',
      },
    ],
  },
  {
    id: 7,
    code: 'S07',
    start: 26.0,
    end: 30.0,
    title: 'The Door Slam',
    type: 'MS → CU',
    lens: '35mm',
    mood: 'Petang · 5:30 PM',
    moodColor: '#e6a96c',
    location: 'corridor',
    desc: 'Hakim storms back inside 17-09 and slams the door. Quick push-in on Farah’s disbelieving glare.',
    lines: [
      {
        start: 27.4,
        end: 29.9,
        speaker: 'FARAH',
        bm: '“Ya Allah… jiran apa aku dapat ni?”',
        en: '“Oh God… what kind of neighbour did I get?”',
      },
    ],
  },
  {
    id: 8,
    code: 'S08',
    start: 30.0,
    end: 35.0,
    title: 'Stepping Inside 17-08',
    type: 'MS',
    lens: '35mm',
    mood: 'Senja · 6:10 PM',
    moodColor: '#d98a5f',
    location: 'corridor',
    desc: 'Farah sighs and brings Danish into unit 17-08 while carrying the final moving box.',
    lines: [
      {
        start: 30.5,
        end: 32.8,
        speaker: 'DANISH',
        bm: '“Mama, uncle tadi marah kita ke?”',
        en: '“Mama, was that uncle angry at us?”',
      },
      {
        start: 32.9,
        end: 34.9,
        speaker: 'FARAH',
        bm: '“Tak ada apa sayang. Jom masuk.”',
        en: '“It’s nothing, sweetheart. Come inside.”',
      },
    ],
  },
  {
    id: 9,
    code: 'S09',
    start: 35.0,
    end: 40.0,
    title: 'Rumah Farah (17-08)',
    type: 'MS',
    lens: '35mm',
    mood: 'Dalam Rumah · Warm',
    moodColor: '#e3b07c',
    location: 'farah_room',
    desc: 'Golden dusk spills into Farah’s new living room as Danish sets down his blue backpack and soccer ball.',
    lines: [
      {
        start: 35.6,
        end: 39.6,
        speaker: 'FARAH',
        bm: '“Sabar, Farah… hari pertama je ni.”',
        en: '“Stay patient, Farah… it’s only day one.”',
      },
    ],
  },
  {
    id: 10,
    code: 'S10',
    start: 40.0,
    end: 45.0,
    title: 'Rumah Hakim (17-09)',
    type: 'MS',
    lens: '35mm',
    mood: 'Ruang Kerja · Warm Lamp',
    moodColor: '#d49a6a',
    location: 'hakim_room',
    desc: 'In his architect office next door, Hakim taps a pen beside blueprints — then his smartphone rings.',
    lines: [
      {
        start: 41.3,
        end: 44.5,
        speaker: 'SFX',
        bm: '(Telefon berdering di atas meja arkitek…)',
        en: '(Phone buzzes on the architect’s desk…)',
      },
    ],
  },
  {
    id: 11,
    code: 'S11',
    start: 45.0,
    end: 50.0,
    title: 'Through the Thin Wall',
    type: 'MCU',
    lens: '50mm',
    mood: 'Senja · 6:45 PM',
    moodColor: '#c98268',
    location: 'farah_room',
    desc: 'Farah pauses beside the shared wall separating 17-08 and 17-09 as a tense voice carries through.',
    lines: [
      {
        start: 45.8,
        end: 49.6,
        speaker: 'SFX',
        bm: '(Suara lelaki kedengaran sayup dari sebelah dinding…)',
        en: '(A muffled male voice carries through the shared wall…)',
      },
    ],
  },
  {
    id: 12,
    code: 'S12',
    start: 50.0,
    end: 55.0,
    title: 'The Overheard Call',
    type: 'MCU',
    lens: '50mm',
    mood: 'Ruang Kerja · Dusk',
    moodColor: '#a68294',
    location: 'hakim_room',
    desc: 'Standing by the shared wall on his phone, Hakim speaks harshly — creating Episode 1’s big misunderstanding.',
    lines: [
      {
        start: 50.3,
        end: 54.9,
        speaker: 'HAKIM (ON PHONE)',
        bm: '“Aku dah cakap, aku tak nak ada perempuan dengan anak kecil dalam hidup aku!”',
        en: '“I already told you, I don’t want a woman with a small child in my life!”',
      },
    ],
  },
  {
    id: 13,
    code: 'S13',
    start: 55.0,
    end: 58.0,
    title: 'Cliffhanger Reaction',
    type: 'CU',
    lens: '50mm',
    mood: 'Senja · Dramatic',
    moodColor: '#c59393',
    location: 'farah_room',
    desc: 'Close-up push-in on Farah’s stunned, hurt face pressed near the wall as a heartbeat thumps.',
    lines: [
      {
        start: 55.5,
        end: 57.9,
        speaker: 'FARAH',
        bm: '“…Apa dia cakap?”',
        en: '“…What did he just say?”',
      },
    ],
  },
  {
    id: 14,
    code: 'S14',
    start: 58.0,
    end: 60.0,
    title: 'Bersambung…',
    type: 'WS',
    lens: '35mm',
    mood: 'Senja · Dusk Skyline',
    moodColor: '#c59393',
    location: 'corridor',
    desc: 'Pull-back along Level 17 corridor at dusk showing closed doors 17-08 and 17-09 side by side.',
    lines: [],
  },
];

export function getShotAtTime(t) {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, t));
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    if (clamped >= SHOTS[i].start) return SHOTS[i];
  }
  return SHOTS[0];
}

export function getActiveLine(t) {
  const shot = getShotAtTime(t);
  for (const line of shot.lines) {
    if (t >= line.start && t <= line.end) return line;
  }
  return null;
}
