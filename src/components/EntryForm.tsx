import { useState } from "react";
import { motion } from "framer-motion";
import type {
  JunkEntry,
  EntryType,
  TimeOfDay,
  Trigger,
  Location,
} from "../types";
import { TRIGGERS, TIMES_OF_DAY, TYPES, HEALTH_SCORES } from "../types";

interface EntryFormProps {
  onAddEntry: (entry: JunkEntry) => void;
}

const StarRating = ({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
}) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center px-1">
      <span className="text-[10px] font-black uppercase opacity-40 tracking-widest">
        {label}
      </span>
      <span className="text-[10px] font-black opacity-30">{value}/5</span>
    </div>
    <div className="flex gap-1.5 p-2 bg-slate-50 border border-slate-100 rounded-2xl justify-center items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.button
          key={star}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={() => onChange(star)}
          className={`text-xl transition-all ${star <= value ? "grayscale-0" : "grayscale opacity-20"}`}
        >
          {star <= value ? "⭐" : "☆"}
        </motion.button>
      ))}
    </div>
  </div>
);

const EntryForm: React.FC<EntryFormProps> = ({ onAddEntry }) => {
  const [formData, setFormData] = useState({
    item: "",
    price: "",
    date: new Date().toISOString().split("T")[0],
    type: "solid" as EntryType,
    timeOfDay: "afternoon" as TimeOfDay,
    trigger: "craving" as Trigger,
    location: "home" as Location,
    healthScore: 3,
    moodBefore: 3,
    moodAfter: 3,
    couldBeAvoided: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.item || !formData.price) return;
    onAddEntry({
      id: crypto.randomUUID(),
      item: formData.item,
      type: formData.type,
      price: Number(formData.price),
      timeOfDay: formData.timeOfDay,
      trigger: formData.trigger,
      location: formData.location,
      healthScore: formData.healthScore,
      moodBefore: formData.moodBefore,
      moodAfter: formData.moodAfter,
      couldBeAvoided: formData.couldBeAvoided,
      createdAt: new Date(formData.date).getTime(),
    });
    setFormData({
      item: "",
      price: "",
      date: new Date().toISOString().split("T")[0],
      type: "solid",
      timeOfDay: "afternoon",
      trigger: "craving",
      location: "home",
      healthScore: 3,
      moodBefore: 3,
      moodAfter: 3,
      couldBeAvoided: true,
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex md:items-center justify-between flex-col md:flex-row mb-8">
        <div>
          <h2 className="text-xl font-black text-brand-primary tracking-tighter flex items-center gap-2">
            <span className="text-2xl">✨</span> New Log
          </h2>
          <p className="text-[10px] font-bold opacity-30 uppercase tracking-[0.2em] mt-1 ml-9">
            Capture the moment
          </p>
        </div>
        <div className="flex flex-row gap-2 items-center justify-between bg-secondary/30 py-4 rounded-2xl ">
          <div className="space-y-0.5">
            <h4 className="font-black text-[12px] uppercase flex items-center gap-2">
              {formData.couldBeAvoided ? (
                <span className="text-orange-600">🛑 Impulse</span>
              ) : (
                <span className="text-brand-accent">✅ Mindful</span>
              )}
            </h4>
            <p className="text-[10px] font-bold opacity-30 leading-snug max-w-75">
              {formData.couldBeAvoided
                ? "will be tracked as avoidable spend."
                : "will be tracked as an intentional choice."}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setFormData({
                ...formData,
                couldBeAvoided: !formData.couldBeAvoided,
              })
            }
            className={`w-14 h-7 shrink-0 rounded-full transition-all relative shadow-inner ${formData.couldBeAvoided ? "bg-orange-500" : "bg-brand-accent"}`}
          >
            <motion.div
              animate={{ x: formData.couldBeAvoided ? 30 : 4 }}
              className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg"
            />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest ml-1">
              What did you eat?
            </label>
            <input
              type="text"
              placeholder="e.g. Burger"
              className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none transition-all font-bold placeholder:opacity-20 text-sm"
              value={formData.item}
              onChange={(e) =>
                setFormData({ ...formData, item: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest ml-1">
              Price (₹)
            </label>
            <input
              type="number"
              placeholder="0"
              className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none transition-all font-bold placeholder:opacity-20 text-sm"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest ml-1">
              Entry Date
            </label>
            <input
              type="date"
              className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none transition-all font-bold text-sm"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { label: "Type", key: "type", options: TYPES },
            { label: "Time", key: "timeOfDay", options: TIMES_OF_DAY },
            { label: "Trigger", key: "trigger", options: TRIGGERS },
          ].map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label className="text-[10px] font-black uppercase opacity-40 tracking-widest ml-1">
                {field.label}
              </label>
              <select
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-brand-primary outline-none transition-all font-bold capitalize appearance-none cursor-pointer text-sm"
                value={(formData as any)[field.key]}
                onChange={(e) =>
                  setFormData({ ...formData, [field.key]: e.target.value })
                }
              >
                {field.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black uppercase opacity-40 tracking-widest">
                  Health Grade
                </label>
              </div>
              <select
                className="w-full p-3.5 rounded-xl bg-white border border-slate-200 focus:border-brand-accent outline-none font-black text-sm"
                value={formData.healthScore}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    healthScore: Number(e.target.value),
                  })
                }
              >
                {HEALTH_SCORES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase opacity-40 tracking-widest ml-1">
                Source
              </label>
              <select
                className="w-full p-3.5 rounded-xl bg-white border border-slate-200 focus:border-brand-primary outline-none font-bold capitalize text-sm"
                value={formData.location}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: e.target.value as Location,
                  })
                }
              >
                {["home", "office", "outside", "other"].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StarRating
              label="Before"
              value={formData.moodBefore}
              onChange={(v) => setFormData({ ...formData, moodBefore: v })}
            />
            <StarRating
              label="After"
              value={formData.moodAfter}
              onChange={(v) => setFormData({ ...formData, moodAfter: v })}
            />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          className="w-full py-4 bg-linear-to-r from-brand-primary via-brand-secondary to-orange-500 text-white font-black rounded-2xl shadow-xl transition-all text-[10px] uppercase tracking-[0.3em]"
        >
          Confirm Entry
        </motion.button>
      </form>
    </motion.div>
  );
};

export default EntryForm;
