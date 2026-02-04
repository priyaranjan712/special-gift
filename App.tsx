
import React, { useState, useEffect } from 'react';
import { VALENTINE_DAYS, ITI_NICKNAME } from './constants';
import { AppView, ValentineDay } from './types';
import BackgroundEffects from './components/BackgroundEffects';
import DayDetail from './components/DayDetail';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('LOGIN');
  const [password, setPassword] = useState('');
  const [selectedDay, setSelectedDay] = useState<ValentineDay | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ambientMode, setAmbientMode] = useState(true);
  
  const [manuallyUnlocked, setManuallyUnlocked] = useState<number[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.toLowerCase() === ITI_NICKNAME) {
      setView('CALENDAR');
    } else {
      alert("This world is only for Iti. Please enter your name to enter 💙");
    }
  };

  const isUnlockedByDate = (day: ValentineDay) => {
    const now = new Date();
    const dayDate = new Date(day.date + "T00:00:00");
    // Only unlock if today is on or after the scheduled date
    return now >= dayDate;
  };

  const unlockedCount = VALENTINE_DAYS.filter(isUnlockedByDate).length;
  const nextLockedDay = VALENTINE_DAYS.find((day) => !isUnlockedByDate(day));

  const getGreeting = (date: Date) => {
    const hour = date.getHours();
    if (hour < 5) return "Midnight glow";
    if (hour < 12) return "Soft morning";
    if (hour < 18) return "Golden afternoon";
    if (hour < 22) return "Velvet evening";
    return "Late night sparkle";
  };

  const getNextUnlockCountdown = () => {
    if (!nextLockedDay) {
      return "All chapters unlocked.";
    }
    const target = new Date(`${nextLockedDay.date}T00:00:00`);
    const diffMs = target.getTime() - currentTime.getTime();
    if (diffMs <= 0) {
      return `Chapter ${nextLockedDay.id} is opening soon.`;
    }
    const minutes = Math.floor(diffMs / 1000 / 60);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const mins = minutes % 60;
    return `Next chapter in ${days}d ${hours}h ${mins}m.`;
  };

  const handleDayClick = (day: ValentineDay) => {
    if (!isUnlockedByDate(day)) {
      // Small feedback for locked future days
      return;
    }
    setSelectedDay(day);
    setView('DAY_DETAIL');
  };

  const markAsUnlocked = (id: number) => {
    if (!manuallyUnlocked.includes(id)) {
      setManuallyUnlocked([...manuallyUnlocked, id]);
    }
  };

  const renderLogin = () => (
    <div className="min-h-screen flex items-center justify-center p-6 relative z-10">
      <div className="glass p-10 sm:p-14 rounded-[60px] border-2 border-rose-200 shadow-[0_40px_100px_rgba(225,29,72,0.15)] w-full max-w-md text-center space-y-12 animate-reveal-up bg-white/70">
        <div className="relative inline-block">
          <div className="text-8xl animate-float">💝</div>
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 rounded-full border-4 border-white animate-ping"></div>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-5xl sm:text-6xl font-romantic text-rose-950">Privately for Iti</h1>
          <p className="text-rose-700 font-medium tracking-wide text-sm px-4">A journey I built with words, just for you.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] text-rose-400 font-black uppercase tracking-[0.4em]">Identity Verification</p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="YOUR NAME..."
              className="w-full px-8 py-6 rounded-[30px] bg-white/80 border-2 border-rose-100 focus:border-rose-400 focus:outline-none transition-all text-rose-950 text-center text-xl font-bold tracking-widest shadow-inner placeholder:text-rose-200"
            />
          </div>
          
          <button
            type="submit"
            className="w-full py-6 bg-rose-600 text-white rounded-[30px] font-black tracking-widest text-lg shadow-2xl hover:bg-rose-700 active:scale-95 transition-all overflow-hidden hover-glow uppercase"
          >
            Enter Your World
          </button>
        </form>
        
        <p className="text-[10px] text-rose-300 tracking-[0.5em] uppercase font-black">Exclusive Experience 💙</p>
      </div>
    </div>
  );

  const renderCalendar = () => (
    <div className="min-h-screen p-6 relative z-10 flex flex-col items-center">
      <div className="max-w-6xl w-full mx-auto space-y-16 py-12">
        <header className="text-center space-y-6 animate-reveal-up">
          <div className="inline-block px-6 py-2 glass-dark rounded-full border border-rose-200/50 mb-2">
            <span className="text-rose-900 font-black text-[10px] tracking-[0.4em] uppercase">The Valentine Chapters</span>
          </div>
          <h1 className="text-6xl sm:text-8xl font-romantic text-rose-950">8 Days of Iti</h1>
          <p className="text-rose-700 font-elegant italic text-xl sm:text-3xl shimmer-text">"Small moments, designed for you."</p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_1.5fr] items-stretch animate-reveal-up">
          <div className="glass rounded-[50px] border-2 border-rose-100/70 p-8 sm:p-10 space-y-6 shadow-[0_40px_80px_rgba(225,29,72,0.12)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.4em] text-rose-400">Live ambience</p>
                <h2 className="text-3xl sm:text-4xl font-romantic text-rose-950">{getGreeting(currentTime)}</h2>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.4em] text-rose-300 font-black">Local time</p>
                <p className="text-lg sm:text-2xl font-black text-rose-700">{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-rose-600 font-semibold">Unlocked {unlockedCount} of {VALENTINE_DAYS.length} chapters</p>
              <div className="h-3 rounded-full bg-rose-100/60 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-rose-400 to-amber-300 transition-all duration-700"
                  style={{ width: `${(unlockedCount / VALENTINE_DAYS.length) * 100}%` }}
                ></div>
              </div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-rose-400 font-black">{getNextUnlockCountdown()}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="px-4 py-2 rounded-full glass-dark border border-rose-200/40 text-[10px] uppercase tracking-[0.4em] text-rose-700 font-black">
                Adaptive glow
              </div>
              <div className="px-4 py-2 rounded-full glass-dark border border-rose-200/40 text-[10px] uppercase tracking-[0.4em] text-rose-700 font-black">
                Motion luxe
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[50px] border-2 border-rose-100/70 bg-white/60 p-8 sm:p-12 shadow-[0_40px_80px_rgba(225,29,72,0.12)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(251,113,133,0.2)_0%,rgba(255,255,255,0.1)_60%)]"></div>
            <div className="relative z-10 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.4em] text-rose-400 font-black">Signature experience</p>
              <h3 className="text-3xl sm:text-4xl font-romantic text-rose-950">Touch-reactive moments</h3>
              <p className="text-rose-600 text-sm sm:text-base leading-relaxed">
                Every chapter responds to you with soft haptics, floating light, and a live timeline that breathes with the day.
              </p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center text-xl">✨</div>
                <div>
                  <p className="text-sm font-bold text-rose-700">Premium interactive layer</p>
                  <p className="text-[11px] text-rose-400 uppercase tracking-[0.3em] font-black">Always alive</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-10 px-2">
          {VALENTINE_DAYS.map((day, index) => {
            const dateReached = isUnlockedByDate(day);
            const userUnlocked = manuallyUnlocked.includes(day.id);
            const isClickable = dateReached;
            
            return (
              <div
                key={day.id}
                onClick={() => handleDayClick(day)}
                style={{ animationDelay: `${index * 0.15}s` }}
                className={`group relative overflow-hidden glass p-8 sm:p-12 rounded-[50px] border-2 transition-all duration-1000 cursor-pointer text-center space-y-6 animate-reveal-up hover-glow
                  ${dateReached 
                    ? 'border-rose-300 shadow-2xl scale-100 hover:scale-105 active:scale-95 bg-white/60' 
                    : 'border-rose-50/30 opacity-60 grayscale scale-95 cursor-not-allowed bg-white/20'}`}
              >
                {/* Decorative background glow for unlocked items */}
                {dateReached && (
                   <div className="absolute inset-0 bg-rose-100/20 blur-2xl rounded-full scale-0 group-hover:scale-150 transition-transform duration-1000"></div>
                )}

                <div className={`relative z-10 text-6xl sm:text-8xl transition-all duration-1000 transform ${dateReached ? 'group-hover:scale-125 group-hover:rotate-[15deg] drop-shadow-2xl' : 'filter blur-[12px] opacity-40'}`}>
                  {dateReached ? day.emoji : '🔒'}
                </div>
                
                <div className="relative z-10 space-y-2">
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${dateReached ? 'text-rose-500' : 'text-rose-300'}`}>Chapter {day.id}</p>
                  <h3 className="text-2xl sm:text-3xl font-romantic text-rose-950 truncate px-2">
                    {dateReached ? day.title : 'Coming Soon'}
                  </h3>
                  <div className={`mx-auto h-0.5 w-8 rounded-full transition-all duration-700 ${dateReached ? 'bg-rose-400 group-hover:w-16' : 'bg-rose-100'}`}></div>
                  <p className="text-[10px] font-bold text-rose-300 uppercase tracking-[0.2em] pt-2">
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>

                {userUnlocked && (
                   <div className="absolute top-4 right-4 text-rose-500 animate-pulse text-xl">✨</div>
                )}
                
                {!dateReached && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-[2px]">
                    <span className="text-[10px] font-black tracking-[0.5em] text-rose-400 uppercase">Wait for the day 🌙</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <footer className="text-center py-16 space-y-8">
          <div className="flex justify-center space-x-4">
             {VALENTINE_DAYS.map(d => (
               <div key={d.id} className={`w-2.5 h-2.5 rounded-full transition-all duration-1000 shadow-sm ${isUnlockedByDate(d) ? 'bg-rose-500 scale-125' : 'bg-rose-100'}`} />
             ))}
          </div>
          <p className="text-rose-400 font-elegant italic tracking-widest text-lg sm:text-xl shimmer-text">"You are the magic in these pixels, Iti."</p>
        </footer>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#fffafa]">
      <BackgroundEffects ambientMode={ambientMode} />
      {view !== 'LOGIN' && (
        <div className="fixed top-6 right-6 z-40">
          <button
            onClick={() => setAmbientMode((prev) => !prev)}
            className="glass px-4 py-3 rounded-full border border-rose-200/60 text-[10px] uppercase tracking-[0.4em] text-rose-700 font-black shadow-[0_20px_40px_rgba(225,29,72,0.15)] hover:scale-105 transition-transform"
          >
            {ambientMode ? 'Ambient ON' : 'Ambient OFF'}
          </button>
        </div>
      )}
      {view === 'LOGIN' && renderLogin()}
      {view === 'CALENDAR' && renderCalendar()}
      {view === 'DAY_DETAIL' && selectedDay && (
        <DayDetail 
          day={selectedDay} 
          isInitiallyUnlocked={manuallyUnlocked.includes(selectedDay.id)}
          onBack={() => setView('CALENDAR')} 
          onUnlocked={markAsUnlocked}
        />
      )}
    </div>
  );
};

export default App;
