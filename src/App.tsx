import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import Dashboard from './components/Dashboard';
import EntryForm from './components/EntryForm';
import EntryList from './components/EntryList';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { JunkEntry } from './types';

function App() {
  const [entries, setEntries] = useLocalStorage<JunkEntry[]>('junk-tracker', []);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const addEntry = (entry: JunkEntry) => {
    setEntries([entry, ...entries]);
    setIsFormOpen(false);
  };

  const deleteEntry = (id: string) => {
    if (confirm('Permanently remove this entry from your audit?')) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed top-0 left-0 w-full h-1 bg-linear-to-r from-brand-primary via-brand-secondary to-orange-500 z-100" />
      
      <main className="container mx-auto px-6 max-w-5xl pt-16 md:pt-8">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 md:mb-10 text-center space-y-4"
        >
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter leading-none">
               Junk<span className="text-brand-primary">Tracker</span>
            </h1>
            <p className="text-xs md:text-sm opacity-40 font-bold uppercase tracking-[0.4em]">
               Mindful Consumption & Financial Audit
            </p>
        </motion.header>

        <section className="mb-20">
           <Dashboard entries={entries} />
        </section>
        
        <div className="grid grid-cols-1">
          <section id="entry-list">
            <EntryList entries={entries} onDelete={deleteEntry} />
          </section>
        </div>
      </main>

      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsFormOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-brand-primary rounded-full shadow-[0_15px_40px_-10px_rgba(139,92,246,0.6)] flex items-center justify-center text-white text-3xl z-90 hover:bg-brand-secondary transition-colors"
      >
        <span>+</span>
      </motion.button>

      {/* Entry Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-200 flex items-center justify-center md:p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsFormOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 50 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="relative w-full h-full md:h-auto md:max-w-2xl bg-white md:rounded-[2.5rem] shadow-2xl overflow-y-auto md:max-h-[90vh]"
            >
              <div className="p-2 sticky top-0 right-0 flex justify-end z-10">
                 <button 
                  onClick={() => setIsFormOpen(false)}
                  className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-colors"
                 >
                   ✕
                 </button>
              </div>
              <div className="px-6 pb-6 -mt-8">
                <EntryForm onAddEntry={addEntry} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      
    </div>
  );
}

export default App;
