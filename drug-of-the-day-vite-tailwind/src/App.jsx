import React, { useState, useMemo, useEffect } from "react";

// --- Demo data (Ramipril) ---
const drugs = [
  {
    name: "ramipril",
    clues: [
      {
        type: "class",
        label: "Class",
        question: "Select the drug class (1 correct).",
        options: ["ACE inhibitor", "Beta blocker", "ARB", "Calcium channel blocker"],
        correct: ["ACE inhibitor"],
      },
      {
        type: "indications",
        label: "Indications",
        question: "Select all appropriate indications (2 correct).",
        options: ["Hypertension", "Migraine prophylaxis", "Heart failure", "Glaucoma"],
        correct: ["Hypertension", "Heart failure"],
      },
      {
        type: "sideEffects",
        label: "Side effects",
        question: "Select the 4 side effects.",
        options: [
          "Cough",
          "Hyperkalemia",
          "Angioedema",
          "Renal impairment",
          "Rash",
          "Constipation",
          "Photosensitivity",
          "Drowsiness",
        ],
        correct: ["Cough", "Hyperkalemia", "Angioedema", "Renal impairment"],
      },
      {
        type: "mechanism",
        label: "Mechanism of action",
        question: "Select the correct mechanism of action (1 correct).",
        options: [
          "Inhibits ACE → ↓ Angiotensin II",
          "Blocks AT1 receptor",
          "Inhibits renin",
          "Direct vasodilator",
        ],
        correct: ["Inhibits ACE → ↓ Angiotensin II"],
      },
    ],
  },
];

// --- Utility ---
const cx = (...c) => c.filter(Boolean).join(" ");

function Pill({ text, tone = "idle" }) {
  const palette =
    tone === "correct"
      ? "bg-emerald-500 text-white"
      : tone === "incorrect"
      ? "bg-red-500 text-white"
      : "bg-gray-200 text-gray-400";
  return (
    <div
      className={cx(
        "rounded-lg px-3 py-2 text-sm sm:text-base font-extrabold uppercase tracking-wide text-center shadow-sm",
        "transition-colors duration-200",
        palette
      )}
    >
      {text || ""}
    </div>
  );
}

function Option({ label, checked, disabled, state, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className={cx(
        "w-full rounded-lg py-3 text-sm font-semibold shadow border transition-all duration-200",
        state === "correct" && "bg-emerald-500 text-white border-emerald-600",
        state === "incorrect" && "bg-red-500 text-white border-red-600",
        !state &&
          (checked
            ? "bg-indigo-100 border-indigo-300"
            : "bg-white hover:bg-gray-50 border-gray-300"),
        disabled && "opacity-60 cursor-not-allowed"
      )}
    >
      {label}
    </button>
  );
}

export default function App() {
  const [drug] = useState(drugs[0]);
  const [clueIndex, setClueIndex] = useState(0);
  const clue = drug.clues[clueIndex];

  const [selected, setSelected] = useState(() => new Set());
  const [lockedCorrect, setLockedCorrect] = useState(() => new Set());
  const [markedIncorrect, setMarkedIncorrect] = useState(() => new Set());

  useEffect(() => {
    setSelected(new Set());
    setLockedCorrect(new Set());
    setMarkedIncorrect(new Set());
  }, [clueIndex]);

  const maxCorrect = clue.correct.length;

  const optionState = useMemo(() => {
    const map = {};
    clue.options.forEach((o) => {
      if (lockedCorrect.has(o)) map[o] = "correct";
      else if (markedIncorrect.has(o)) map[o] = "incorrect";
      else map[o] = null;
    });
    return map;
  }, [clue, lockedCorrect, markedIncorrect]);

  const toggle = (opt, v) => {
    const next = new Set(selected);
    if (v) next.add(opt);
    else next.delete(opt);
    setSelected(next);
  };

  const submit = () => {
    const nextLocked = new Set(lockedCorrect);
    const nextWrong = new Set(markedIncorrect);

    selected.forEach((opt) => {
      if (clue.correct.includes(opt)) nextLocked.add(opt);
      else nextWrong.add(opt);
    });

    setLockedCorrect(nextLocked);
    setMarkedIncorrect(nextWrong);
    setSelected(new Set());

    if (nextLocked.size >= maxCorrect) {
      setTimeout(() => {
        if (clueIndex < drug.clues.length - 1) setClueIndex((i) => i + 1);
      }, 800);
    }
  };

  // Answer grid like rows (4 per row)
  const chips = [
    ...Array.from(lockedCorrect).map((t) => ({ text: t, tone: "correct" })),
    ...Array.from(markedIncorrect).map((t) => ({ text: t, tone: "incorrect" })),
  ];
  const TOTAL_SLOTS = 12;
  while (chips.length < TOTAL_SLOTS) chips.push({ text: "", tone: "idle" });

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md">
        <header className="text-center mb-6">
          <h1 className="text-xl font-bold">Drug of the Day: {drug.name}</h1>
        </header>

        <div className="mb-6 grid grid-cols-4 gap-2">
          {chips.map((c, i) => (
            <Pill key={i} text={c.text} tone={c.tone} />
          ))}
        </div>

        <h2 className="text-lg font-semibold mb-2">Clue: {clue.label}</h2>
        <p className="text-gray-600 mb-4">{clue.question}</p>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {clue.options.map((opt) => (
            <Option
              key={opt}
              label={opt}
              checked={selected.has(opt)}
              disabled={lockedCorrect.has(opt)}
              state={optionState[opt]}
              onChange={(v) => toggle(opt, v)}
            />
          ))}
        </div>

        <button
          onClick={submit}
          className="w-full bg-blue-600 text-white py-3 rounded-lg shadow hover:bg-blue-700 text-lg font-semibold disabled:opacity-40"
          disabled={selected.size === 0}
        >
          Enter
        </button>
      </div>
    </div>
  );
}
