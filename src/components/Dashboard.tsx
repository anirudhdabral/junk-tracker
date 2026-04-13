import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import type { JunkEntry } from '../types';

interface DashboardProps {
  entries: JunkEntry[];
}

const Dashboard = ({ entries }: DashboardProps) => {
  // Monthly grouping for Recharts
  const monthlyDataMap = entries.reduce((acc, curr) => {
    const d = new Date(curr.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    acc[key] = (acc[key] || 0) + curr.price;
    return acc;
  }, {} as Record<string, number>);

  const allAvailableMonths = Object.keys(monthlyDataMap).sort();
  
  const [dateRange, setDateRange] = useState({
    from: allAvailableMonths[0] || '',
    to: allAvailableMonths[allAvailableMonths.length - 1] || ''
  });
  
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  // Re-calculate after initialization if entries arrive later
  if (!dateRange.from && allAvailableMonths.length > 0) {
    setDateRange({
      from: allAvailableMonths[0],
      to: allAvailableMonths[allAvailableMonths.length - 1]
    });
  }

  const totalEntries = entries.length;
  const totalSpend = entries.reduce((acc, curr) => acc + curr.price, 0);
  const avgHealth = totalEntries ? (entries.reduce((acc, curr) => acc + curr.healthScore, 0) / totalEntries).toFixed(1) : 0;
  const avoidanceCount = entries.filter(e => e.couldBeAvoided).length;
  const avoidableSpend = entries.filter(e => e.couldBeAvoided).reduce((acc, curr) => acc + curr.price, 0);
  
  const now = new Date();
  const currentMonthEntries = entries.filter(e => {
    const d = new Date(e.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const currentMonthSpend = currentMonthEntries.reduce((acc, curr) => acc + curr.price, 0);

  const getMostFrequent = (arr: string[]) => {
    if (arr.length === 0) return 'N/A';
    const counts = arr.reduce((acc, curr) => {
      acc[curr] = (acc[curr] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  };

  const commonTrigger = getMostFrequent(entries.map(e => e.trigger));
  const commonLocation = getMostFrequent(entries.map(e => e.location));
  const commonTime = getMostFrequent(entries.map(e => e.timeOfDay));

  const triggers = [...new Set(entries.map(e => e.trigger))];
  const triggerImpact = triggers.map(t => {
    const tEntries = entries.filter(e => e.trigger === t);
    const drop = tEntries.reduce((acc, curr) => acc + (curr.moodBefore - curr.moodAfter), 0) / tEntries.length;
    return { name: t, drop };
  }).sort((a, b) => b.drop - a.drop);
  const worstTrigger = triggerImpact[0]?.name || 'N/A';

  const weekdayEntries = entries.filter(e => {
    const day = new Date(e.createdAt).getDay();
    return day !== 0 && day !== 6;
  });
  const weekdaySpend = weekdayEntries.reduce((acc, curr) => acc + curr.price, 0);
  const weekendSpend = totalSpend - weekdaySpend;

  const chartData = allAvailableMonths
    .filter(monthKey => monthKey >= dateRange.from && monthKey <= dateRange.to)
    .map(key => {
      const [year, month] = key.split('-');
      const date = new Date(Number(year), Number(month) - 1);
      return {
        key,
        name: date.toLocaleString('default', { month: 'short' }),
        spend: monthlyDataMap[key]
      };
    });

  const maxSpend = chartData.length > 0 ? Math.max(...chartData.map(d => d.spend)) : 0;
  const chartCeiling = maxSpend + 500;

  const containerVars = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVars = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const formatMonthName = (key: string) => {
    if (!key) return 'N/A';
    const [year, month] = key.split('-');
    return new Date(Number(year), Number(month) - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
  };

  return (
    <motion.div variants={containerVars} initial="hidden" animate="show" className="space-y-8 mb-16">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Total Investment', val: `₹${totalSpend.toLocaleString()}`, sub: 'Lifetime logs', color: 'brand-primary' },
          { label: 'This Month', val: `₹${currentMonthSpend.toLocaleString()}`, sub: `${currentMonthEntries.length} items logged`, color: 'brand-secondary' },
          { label: 'Health Index', val: `${avgHealth}`, sub: 'Scale of 1-5', color: 'brand-accent', bar: (Number(avgHealth)/5)*100 },
          { label: 'Avoidable Loss', val: `₹${avoidableSpend.toLocaleString()}`, sub: `${avoidanceCount} impulsive logs`, color: 'regret' }
        ].map((stat, i) => (
          <motion.div key={i} variants={itemVars} className="glass card-hover p-6 rounded-[2rem] flex flex-col justify-between group">
            <div>
               <span className="text-[10px] font-black uppercase opacity-40 tracking-[0.2em] block mb-2">{stat.label}</span>
               <span className={`text-2xl md:text-3xl font-black text-${stat.color} group-hover:scale-110 transition-transform origin-left block`}>{stat.val}</span>
            </div>
            <div className="mt-4">
               {stat.bar !== undefined && (
                 <div className="w-full h-1 bg-slate-100 rounded-full mb-2 overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${stat.bar}%` }} className={`h-full bg-${stat.color}`} />
                 </div>
               )}
               <p className="text-[10px] font-bold opacity-40">{stat.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <motion.div variants={itemVars} className="md:col-span-2 glass p-8 rounded-[2.5rem] min-h-87.5 flex flex-col relative">
          <div className="flex justify-between items-center mb-8 px-2">
            <div>
              <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-60 flex items-center gap-2">
                <span>📉</span> Expenditure Trend
              </h3>
              <p className="text-[10px] font-bold opacity-30 mt-1 uppercase">
                {formatMonthName(dateRange.from)} - {formatMonthName(dateRange.to)}
              </p>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setIsPopupOpen(!isPopupOpen)}
                className="bg-slate-100 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center gap-2"
              >
                <span>📅</span> Range
              </button>

              <AnimatePresence>
                {isPopupOpen && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="fixed inset-0 z-40"
                      onClick={() => setIsPopupOpen(false)}
                    />
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: 10 }} 
                      animate={{ opacity: 1, scale: 1, y: 0 }} 
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-6 z-50 overflow-hidden"
                    >
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black uppercase opacity-40 ml-1">From Month</label>
                          <select 
                            value={dateRange.from}
                            onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                            className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase outline-none focus:border-brand-primary"
                          >
                            {allAvailableMonths.map(m => (
                              <option key={m} value={m}>{formatMonthName(m)}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black uppercase opacity-40 ml-1">To Month</label>
                          <select 
                            value={dateRange.to}
                            onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                            className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black uppercase outline-none focus:border-brand-primary"
                          >
                            {allAvailableMonths.filter(m => m >= dateRange.from).map(m => (
                              <option key={m} value={m}>{formatMonthName(m)}</option>
                            ))}
                          </select>
                        </div>
                        <button 
                          onClick={() => setIsPopupOpen(false)}
                          className="w-full py-3 bg-brand-primary text-white rounded-xl text-[9px] font-black uppercase tracking-widest mt-2 shadow-lg shadow-brand-primary/20"
                        >
                          Apply Range
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          <div className="flex-1 w-full" style={{ height: '240px' }}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 25 }}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} 
                    dy={12}
                    interval={0}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }}
                    domain={[0, chartCeiling]}
                    width={40}
                  />
                  <Tooltip 
                    cursor={{ stroke: '#8b5cf6', strokeWidth: 2, strokeDasharray: '5 5' }}
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '12px 20px', background: '#ffffff' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 900, color: '#8b5cf6' }}
                    labelStyle={{ display: 'none' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="spend" 
                    stroke="#8b5cf6" 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorSpend)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-20">
                <span className="text-4xl mb-4">⌛</span>
                <span className="font-black uppercase text-xs tracking-widest">Awaiting data in range</span>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div variants={itemVars} className="glass p-8 rounded-[2.5rem] flex flex-col justify-between card-hover">
           <div>
             <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-60 mb-8">
               <span>🧬</span> Deep Patterns
             </h3>
             <div className="space-y-6">
                {[
                  { label: 'Frequent Trigger', val: commonTrigger, icon: '🔥' },
                  { label: 'Danger Hotspot', val: commonLocation, icon: '📍' },
                  { label: 'Peak Hour', val: commonTime, icon: '🕒' },
                  { label: 'Mood Killer', val: worstTrigger, icon: '💀', highlight: true }
                ].map((p, i) => (
                  <div key={i} className="flex flex-col gap-1 group/p">
                    <span className="text-[9px] font-black uppercase opacity-40 flex items-center gap-1.5 ">
                      {p.icon} {p.label}
                    </span>
                    <span className={`text-[13px] font-black capitalize ${p.highlight ? 'text-regret' : ''}`}>{p.val}</span>
                  </div>
                ))}
             </div>
           </div>
        </motion.div>
      </div>

      <motion.div variants={itemVars} className="flex flex-wrap gap-3">
          {[
            { label: 'WD Spend', val: `₹${weekdaySpend.toLocaleString()}`, c: 'brand-primary' },
            { label: 'WE Spend', val: `₹${weekendSpend.toLocaleString()}`, c: 'brand-secondary' },
            { label: 'Recovery Goal', val: `₹${avoidableSpend.toLocaleString()}`, c: 'orange-500' }
          ].map((tag, i) => (
            <div key={i} className="glass px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] flex items-center gap-3 border-none hover:scale-105 transition-transform shadow-sm">
              <span className={`text-${tag.c}`}>{tag.label}:</span> 
              <span className="font-black">{tag.val}</span>
            </div>
          ))}
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
