import type { LogEntry, Patient } from "./types";

export const SEED_PATIENT: Patient = {
  id: "p_maya_chen",
  name: "Maya Chen",
  age: 21,
  conditions: ["Mild persistent asthma", "Seasonal allergies"],
  medications: [
    "Albuterol HFA 90mcg — 2 puffs as needed",
    "Fluticasone 110mcg — 2 puffs twice daily",
    "Loratadine 10mg — once daily",
  ],
  allergies: ["Pollen", "Penicillin (rash)"],
  lastVisitDate: isoDaysAgo(28),
};

function isoDaysAgo(days: number, hour = 9, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function id(prefix: string, n: number) {
  return `${prefix}_${n}`;
}

export function seedEntries(): LogEntry[] {
  const entries: LogEntry[] = [];
  let counter = 0;
  const next = () => id("seed", counter++);

  for (let day = 10; day >= 3; day--) {
    entries.push({
      id: next(),
      createdAt: isoDaysAgo(day, 8, 30),
      type: "vital",
      vital: {
        bpSystolic: 116 + ((day * 3) % 5),
        bpDiastolic: 74 + ((day * 2) % 4),
        glucose: 92 + ((day * 7) % 6),
        pain: day > 6 ? 1 : 2,
        mood: 4,
        sleepHours: 7.5 - ((day % 3) * 0.5),
        weight: 132,
      },
      tags: ["morning"],
    });
  }

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(8, 21, 10),
    type: "voice",
    transcript:
      "I had a little cough today, mostly after walking up the stairs. No wheezing. Took my fluticasone in the morning and at night.",
    text: "Mild exertional cough, no wheezing. Adherent to fluticasone.",
    tags: ["cough", "asthma"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(6, 14, 0),
    type: "symptom",
    text: "Mild chest tightness while jogging, resolved with rest in 5 minutes.",
    tags: ["chest tightness", "exertion"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(5, 22, 30),
    type: "medication",
    medication: {
      name: "Fluticasone",
      taken: false,
      sideEffects: "—",
    },
    text: "Forgot evening fluticasone dose.",
    tags: ["missed-dose"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(4, 9, 15),
    type: "voice",
    transcript:
      "Cough is a little worse than last week, especially in the mornings. Used my albuterol once yesterday after class. Pollen count seems high.",
    text: "Worsening morning cough; used albuterol once yesterday. High pollen exposure.",
    followUps: [
      {
        question: "On a 0–10 scale, how bad is the cough this morning?",
        answer: "Maybe a 4.",
      },
      {
        question: "Any shortness of breath at rest?",
        answer: "No, only when I climb stairs fast.",
      },
    ],
    tags: ["cough", "albuterol", "pollen"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(3, 8, 0),
    type: "vital",
    vital: {
      bpSystolic: 122,
      bpDiastolic: 80,
      glucose: 98,
      pain: 3,
      mood: 3,
      sleepHours: 6,
      weight: 132,
    },
    tags: ["morning"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(2, 19, 45),
    type: "voice",
    transcript:
      "Pretty rough day. Pain in my chest off and on, maybe a 6 out of 10. I missed my evening fluticasone again because I fell asleep early. Pollen is awful.",
    text: "Intermittent chest pain ~6/10. Missed evening fluticasone. High pollen.",
    followUps: [
      {
        question: "Is the chest pain sharp, pressure, or tightness?",
        answer: "More like tightness.",
      },
      {
        question: "Did you use your albuterol?",
        answer: "Yes, once. It helped a little.",
      },
    ],
    tags: ["chest pain", "missed-dose", "albuterol"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(2, 8, 0),
    type: "vital",
    vital: {
      bpSystolic: 134,
      bpDiastolic: 86,
      glucose: 101,
      pain: 6,
      mood: 2,
      sleepHours: 5,
      weight: 131,
    },
    tags: ["morning"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(1, 3, 12),
    type: "voice",
    transcript:
      "Woke up at 3am with severe chest tightness. Hard to breathe. Used my inhaler twice and sat up for an hour before it eased. Scared me.",
    text:
      "Nocturnal severe chest tightness with dyspnea, required 2 albuterol puffs. Resolved after ~1 hour.",
    followUps: [
      {
        question:
          "On a 0–10 scale, how severe was the tightness at its worst?",
        answer: "An 8.",
      },
      {
        question: "Any lip or fingertip color change, or feeling lightheaded?",
        answer: "No, but my heart was racing.",
      },
      {
        question: "Did the symptoms fully resolve, or do they linger?",
        answer: "Mostly gone, but I feel tight in my chest still.",
      },
    ],
    tags: ["red-flag", "chest tightness", "shortness of breath", "nocturnal"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(1, 8, 30),
    type: "vital",
    vital: {
      bpSystolic: 138,
      bpDiastolic: 88,
      glucose: 104,
      pain: 5,
      mood: 2,
      sleepHours: 4,
      weight: 131,
    },
    tags: ["morning", "post-event"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(0, 9, 0),
    type: "question",
    question:
      "Should I increase my controller inhaler if my asthma keeps waking me up at night?",
    tags: ["question"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(0, 9, 5),
    type: "voice",
    transcript:
      "Today I'm tired but okay. No new chest pain. I want to ask Dr. Patel about whether I should change my controller medication and what to do next time I wake up like that.",
    text: "Fatigued, no new chest pain. Wants to discuss controller adjustment and rescue plan.",
    tags: ["concern"],
  });

  entries.push({
    id: next(),
    createdAt: isoDaysAgo(0, 8, 30),
    type: "vital",
    vital: {
      bpSystolic: 124,
      bpDiastolic: 80,
      glucose: 95,
      pain: 3,
      mood: 3,
      sleepHours: 5,
      weight: 131,
    },
    tags: ["morning"],
  });

  return entries.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
