export type Entry = {
  id: string;
  occurred_at: string;
  bristol: number | null;
  color: string | null;
  symptoms: string[] | null;
  pain: number | null;
  note: string | null;
};

export const ENTRY_COLUMNS = "id, occurred_at, bristol, color, symptoms, pain, note";

// Bristol stool scale: the standard doctors use for consistency.
export const BRISTOL = [
  { type: 1, label: "Тверді грудочки", hint: "сильний запор" },
  { type: 2, label: "Ковбаска з грудочок", hint: "запор" },
  { type: 3, label: "Ковбаска з тріщинами", hint: "норма" },
  { type: 4, label: "Гладка мʼяка ковбаска", hint: "ідеально" },
  { type: 5, label: "Мʼякі шматочки", hint: "мало клітковини" },
  { type: 6, label: "Кашоподібний", hint: "легкий пронос" },
  { type: 7, label: "Рідкий", hint: "пронос" },
];

export const COLORS = [
  { key: "brown", label: "Коричневий", hex: "#7b4a25" },
  { key: "light_brown", label: "Світло-корич.", hex: "#b8814a" },
  { key: "yellow", label: "Жовтий", hex: "#d8b234" },
  { key: "green", label: "Зелений", hex: "#5f8a35" },
  { key: "black", label: "Чорний", hex: "#1f1a17" },
  { key: "red", label: "Червоний", hex: "#c23b2e" },
  { key: "pale", label: "Світлий / сірий", hex: "#ddd4c6" },
];

export const FEELINGS = [
  { key: "fine", label: "Все чудово", emoji: "😌" },
  { key: "pain_belly", label: "Біль у животі", emoji: "😣" },
  { key: "pain_bm", label: "Біль при випорожненні", emoji: "😖" },
  { key: "straining", label: "Натужування", emoji: "😤" },
  { key: "incomplete", label: "Неповне випорожнення", emoji: "🔁" },
  { key: "urgency", label: "Терміновий позив", emoji: "⏰" },
  { key: "cramps", label: "Спазми", emoji: "🌀" },
  { key: "bloating", label: "Здуття", emoji: "🎈" },
  { key: "gas", label: "Гази", emoji: "💨" },
  { key: "nausea", label: "Нудота", emoji: "🤢" },
  { key: "burning", label: "Печіння / свербіж", emoji: "🔥" },
];

export const NOTICED = [
  { key: "blood_paper", label: "Кров на папері", emoji: "🩸" },
  { key: "blood_stool", label: "Кров у калі", emoji: "🩸" },
  { key: "mucus", label: "Слиз", emoji: "💧" },
  { key: "undigested", label: "Неперетравлена їжа", emoji: "🌽" },
  { key: "floating", label: "Плаває / жирний", emoji: "🛟" },
  { key: "foul", label: "Дуже різкий запах", emoji: "🦨" },
];

export const PAIN = ["Немає", "Легкий", "Помірний", "Сильний"];

const FLAG_SYMPTOMS = new Set(["blood_paper", "blood_stool"]);
const FLAG_COLORS = new Set(["black", "red", "pale"]);

// Things worth showing a doctor: blood, black/red/pale stool, strong pain.
export function hasRedFlag(e: Pick<Entry, "color" | "symptoms" | "pain">) {
  return (
    (e.color !== null && FLAG_COLORS.has(e.color)) ||
    (e.symptoms ?? []).some((s) => FLAG_SYMPTOMS.has(s)) ||
    e.pain === 3
  );
}

export function hasDetails(e: Entry) {
  return e.bristol !== null || e.color !== null || (e.symptoms ?? []).length > 0 || e.pain !== null || !!e.note;
}
