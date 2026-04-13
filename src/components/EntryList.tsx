import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { JunkEntry } from '../types';

interface EntryListProps {
  entries: JunkEntry[];
  onDelete: (id: string) => void;
}

const StarDisplay = ({ value }: { value: number }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(s => (
      <span key={s} className={`text-xs ${s <= value ? 'grayscale-0' : 'grayscale opacity-10'}`}>⭐</span>
    ))}
  </div>
);

const DetailModal = ({ entry, onClose, onDelete }: { entry: JunkEntry, onClose: () => void, onDelete: (id: string) => void }) => (
  <div className="fixed inset-0 z-205 flex items-center justify-center p-6">
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    />
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }} 
      animate={{ opacity: 1, scale: 1, y: 0 }} 
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
    >
      <div className={`h-2 w-full ${entry.couldBeAvoided ? 'bg-orange-500' : 'bg-brand-accent'}`} />
      <div className="p-8 md:p-10 space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-black tracking-tighter text-slate-800">{entry.item}</h2>
            <p className="text-xs font-bold opacity-30 uppercase tracking-[0.2em] mt-2">
              Logged on {new Date(entry.createdAt).toLocaleDateString()}
            </p>
          </div>
          <span className="text-3xl font-black text-brand-primary tracking-tighter">₹{entry.price}</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Type', val: entry.type, icon: '🍽️' },
            { label: 'Location', val: entry.location, icon: '📍' },
            { label: 'Trigger', val: entry.trigger, icon: '🔥' },
            { label: 'Time', val: entry.timeOfDay, icon: '🕒' }
          ].map((item, i) => (
            <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
               <span className="text-[9px] font-black uppercase opacity-40 block mb-1">{item.label}</span>
               <div className="flex items-center gap-2">
                 <span className="text-sm">{item.icon}</span>
                 <span className="text-sm font-black capitalize text-slate-700">{item.val}</span>
               </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 rounded-3xl border border-slate-100">
          <div className="space-y-2">
            <span className="text-[9px] font-black uppercase opacity-40 block tracking-widest">Mood Before</span>
            <StarDisplay value={entry.moodBefore} />
          </div>
          <div className="space-y-2 border-l border-slate-200 pl-6">
            <span className="text-[9px] font-black uppercase opacity-40 block tracking-widest">Mood After</span>
            <StarDisplay value={entry.moodAfter} />
          </div>
        </div>

        <div className={`flex items-center justify-between p-5 rounded-2xl ${entry.couldBeAvoided ? 'bg-orange-50' : 'bg-emerald-50'}`}>
           <div className="flex items-center gap-3">
             <span className="text-2xl">{entry.couldBeAvoided ? '🛑' : '✨'}</span>
             <div>
                <span className={`text-[10px] font-black uppercase block ${entry.couldBeAvoided ? 'text-orange-600' : 'text-emerald-600'}`}>
                  {entry.couldBeAvoided ? 'Impulsive Entry' : 'Conscious Choice'}
                </span>
                <span className="text-[9px] font-bold opacity-40 uppercase">Audit Status</span>
             </div>
           </div>
           <span className="text-[10px] font-black text-brand-accent">Health Grade: {entry.healthScore}/5</span>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-slate-800 transition-all shadow-xl"
          >
            Dismiss Details
          </button>
          <button 
            onClick={() => { onDelete(entry.id); onClose(); }}
            className="px-6 py-4 bg-regret/10 text-regret rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-regret hover:text-white transition-all border border-regret/20"
          >
            Delete
          </button>
        </div>
      </div>
    </motion.div>
  </div>
);

const EntryList = ({ entries, onDelete }: EntryListProps) => {
  const [selectedEntry, setSelectedEntry] = useState<JunkEntry | null>(null);
  const [isMonthSelectOpen, setIsMonthSelectOpen] = useState(false);

  const allMonthsSet = new Set(entries.map(e => {
    const d = new Date(e.createdAt);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }));
  const availableMonthKeys = Array.from(allMonthsSet).sort((a, b) => b.localeCompare(a));
  
  const currentMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const [viewMonthKey, setViewMonthKey] = useState(availableMonthKeys.includes(currentMonthKey) ? currentMonthKey : (availableMonthKeys[0] || currentMonthKey));

  const formatMonthName = (key: string) => {
    const [year, month] = key.split('-');
    return new Date(Number(year), Number(month) - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const filteredEntries = entries.filter(e => {
    const d = new Date(e.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return key === viewMonthKey;
  }).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end px-4">
        <div>
          <div className="relative inline-block">
             <button 
               onClick={() => setIsMonthSelectOpen(!isMonthSelectOpen)}
               className="text-xl font-black tracking-tighter flex items-center gap-2 hover:text-brand-primary transition-colors cursor-pointer group"
             >
               {formatMonthName(viewMonthKey)}
               <span className="text-[10px] opacity-30 group-hover:opacity-100 transition-opacity">▼</span>
             </button>
             
             <AnimatePresence>
               {isMonthSelectOpen && (
                 <>
                   <div className="fixed inset-0 z-100" onClick={() => setIsMonthSelectOpen(false)} />
                   <motion.div 
                     initial={{ opacity: 0, y: 10, scale: 0.95 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={{ opacity: 0, y: 10, scale: 0.95 }}
                     className="absolute left-0 bottom-full mb-4 w-48 bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 z-110 max-h-60 overflow-y-auto"
                   >
                     {availableMonthKeys.length === 0 ? (
                       <div className="px-4 py-3 text-[10px] font-black uppercase opacity-30">No Records</div>
                     ) : (
                       availableMonthKeys.map(key => (
                         <button
                           key={key}
                           onClick={() => { setViewMonthKey(key); setIsMonthSelectOpen(false); }}
                           className={`w-full text-left px-4 py-3 rounded-2xl text-[10px] font-black uppercase transition-all ${viewMonthKey === key ? 'bg-brand-primary text-white' : 'hover:bg-slate-50 opacity-60'}`}
                         >
                           {formatMonthName(key)}
                         </button>
                       ))
                     )}
                   </motion.div>
                 </>
               )}
             </AnimatePresence>
          </div>
          <p className="text-[10px] uppercase font-bold opacity-30 tracking-[0.2em] mt-1">Audit Trail</p>
        </div>
        <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-4 py-1.5 rounded-full uppercase tracking-widest">
          {filteredEntries.length} Records
        </span>
      </div>
      
      {filteredEntries.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
          className="glass p-16 rounded-[2.5rem] flex flex-col items-center justify-center text-center opacity-40"
        >
          <span className="text-4xl mb-4 grayscale">🍃</span>
          <p className="text-[10px] font-black uppercase tracking-[0.3em]">No activity detected in {formatMonthName(viewMonthKey)}</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <AnimatePresence mode="popLayout">
            {filteredEntries.map((entry) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={entry.id} 
                className="group relative glass rounded-2xl flex flex-col p-4 md:p-5 card-hover overflow-hidden border-none"
              >
                {/* Indicator Strip */}
                <div className={`absolute top-0 left-0 w-1.5 h-full ${entry.couldBeAvoided ? 'bg-orange-400' : 'bg-brand-accent'}`} />
                
                <div className="flex justify-between items-start gap-4 mb-2 pl-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-sm tracking-tight truncate text-slate-700">{entry.item}</h3>
                    <p className="text-[9px] opacity-40 font-black uppercase tracking-widest mt-1">
                      {new Date(entry.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <span className="font-black text-brand-primary text-sm tracking-tighter">₹{entry.price}</span>
                </div>

                <div className="flex items-center justify-between pl-2">
                   <button 
                     onClick={() => setSelectedEntry(entry)}
                     className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-brand-primary transition-all flex items-center gap-1.5"
                   >
                    View Details
                   </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {selectedEntry && (
          <DetailModal 
            entry={selectedEntry} 
            onClose={() => setSelectedEntry(null)} 
            onDelete={onDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default EntryList;
