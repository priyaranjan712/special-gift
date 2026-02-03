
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
      <BackgroundEffects />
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
