
import React, { useState, useEffect, useRef } from 'react';
import { CHOCOLATE_MESSAGES } from '../constants';
import { ValentineDay } from '../types';
import MusicPlayer from './MusicPlayer';

interface DayDetailProps {
  day: ValentineDay;
  isInitiallyUnlocked: boolean;
  onBack: () => void;
  onUnlocked: (id: number) => void;
}

const MagicalText: React.FC<{ text: string }> = ({ text }) => {
  const words = text.split(' ');
  return (
    <p className="text-xl sm:text-3xl font-elegant italic text-rose-950 leading-relaxed px-4 magical-text">
      {words.map((word, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.08}s`, marginRight: '0.25em' }}>
          {word}
        </span>
      ))}
    </p>
  );
};

const DayDetail: React.FC<DayDetailProps> = ({ day, isInitiallyUnlocked, onBack, onUnlocked }) => {
  const [unlocked, setUnlocked] = useState(isInitiallyUnlocked);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);
  const [interactionState, setInteractionState] = useState<any>(null);
  const [revealStage, setRevealStage] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  
  // Game/Interaction States
  const [gameScore, setGameScore] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (unlocked) {
      const timer = setTimeout(() => setRevealStage(1), 500);
      return () => clearTimeout(timer);
    }
  }, [unlocked]);

  // Haptic feedback helper
  const triggerHaptic = (pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const addRipple = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    const id = Date.now();
    setRipples((prev) => [...prev, { id, x: clientX, y: clientY }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 800);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.toUpperCase() === day.passcode.toUpperCase()) {
      triggerHaptic([50, 30, 50]);
      setUnlocked(true);
      onUnlocked(day.id);
    } else {
      setError(true);
      triggerHaptic(200);
      setTimeout(() => setError(false), 500);
    }
  };

  const renderInteraction = () => {
    const InteractiveButton = ({ onClick, children, className = "", onMouseDown, onMouseUp, onTouchStart, onTouchEnd }: any) => (
      <button
        onClick={(e) => { addRipple(e); onClick?.(e); }}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className={`relative overflow-hidden group transition-all duration-300 active:scale-95 hover-glow ${className}`}
      >
        {ripples.map((ripple) => (
          <span 
            key={ripple.id}
            className="ripple-effect"
            style={{ 
              position: 'fixed',
              left: ripple.x, 
              top: ripple.y, 
              width: '100px', 
              height: '100px',
              marginLeft: '-50px',
              marginTop: '-50px'
            }} 
          />
        ))}
        {children}
      </button>
    );

    switch (day.id) {
      case 1: // Rose Day: Game "Catch the Petals"
        return (
          <div className="space-y-8 text-center">
            {gameScore < 5 ? (
              <div className="p-10 glass rounded-[50px] space-y-6">
                <p className="font-romantic text-2xl text-rose-800">Iti, catch 5 falling petals to bloom your rose...</p>
                <div className="relative h-48 w-full bg-rose-50/30 rounded-3xl overflow-hidden cursor-crosshair">
                   <InteractiveButton 
                    onClick={() => { setGameScore(s => s + 1); triggerHaptic(30); }}
                    className="absolute animate-bounce text-5xl" 
                    style={{ top: '40%', left: `${20 + (gameScore * 15)}%` }}
                   >
                     🌸
                   </InteractiveButton>
                </div>
                <p className="text-rose-400 font-bold uppercase tracking-tighter">Caught: {gameScore}/5</p>
              </div>
            ) : (
              <div className="animate-reveal-up flex flex-col items-center">
                <div className="text-9xl animate-float drop-shadow-[0_0_50px_rgba(225,29,72,0.6)]">🌹</div>
                <p className="mt-8 font-romantic text-4xl text-rose-900 glow-effect">For the rarest flower I know.</p>
              </div>
            )}
          </div>
        );

      case 2: // Propose Day: Heartbeat Sync
        return (
          <div className="flex flex-col items-center space-y-10">
            <div className="text-center space-y-4">
              <p className="font-romantic text-3xl text-rose-800">"Hold your thumb here to feel my heart..."</p>
              <div className="w-48 h-1 bg-rose-100 mx-auto rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 transition-all duration-100" style={{ width: `${holdProgress}%` }}></div>
              </div>
            </div>

            <InteractiveButton
              onMouseDown={() => { setIsHolding(true); triggerHaptic([10, 100, 10]); }}
              onMouseUp={() => { setIsHolding(false); setHoldProgress(0); }}
              onTouchStart={() => { setIsHolding(true); triggerHaptic([10, 100, 10]); }}
              onTouchEnd={() => { setIsHolding(false); setHoldProgress(0); }}
              className={`w-32 h-32 rounded-full border-4 border-rose-200 flex items-center justify-center text-5xl transition-all duration-500 ${isHolding ? 'scale-125 bg-rose-500 text-white shadow-[0_0_50px_rgba(225,29,72,0.5)] animate-ping' : 'bg-white text-rose-500'}`}
            >
              ❤️
            </InteractiveButton>

            {holdProgress >= 100 && (
              <div className="glass p-8 rounded-[40px] border-2 border-rose-300 animate-reveal-up text-center">
                <p className="font-romantic text-3xl text-rose-950 italic leading-relaxed">
                  "It beats like this every time I see your name on my screen, Iti."
                </p>
              </div>
            )}
          </div>
        );

      case 4: // Teddy Day: The Squish
        return (
          <div className="flex flex-col items-center">
            <InteractiveButton 
              onClick={() => { setGameScore(s => s + 1); triggerHaptic([20, 50, 20]); }}
              className={`text-[150px] transition-all duration-300 select-none ${gameScore % 2 === 0 ? 'rotate-3 scale-110' : '-rotate-3 scale-105'}`}
            >
              🧸
            </InteractiveButton>
            <div className="mt-8 p-6 glass rounded-full border border-rose-100">
               <p className="text-rose-800 font-bold uppercase tracking-[0.3em] text-xs">Squeeze count: {gameScore}</p>
            </div>
            {gameScore > 5 && (
              <p className="mt-6 font-romantic text-3xl text-rose-600 animate-bounce">"Iti, I'm holding this hug for you!"</p>
            )}
          </div>
        );

      case 6: // Hug Day: Full Screen Sensory
        return (
          <div className="relative h-80 flex flex-col items-center justify-center overflow-hidden rounded-[60px] glass border-2 border-rose-200">
            {!interactionState ? (
              <InteractiveButton 
                onClick={() => { 
                  setInteractionState(true); 
                  triggerHaptic([500, 200, 500, 200, 1000]); 
                }}
                className="px-12 py-6 bg-rose-600 text-white rounded-full text-xl font-black tracking-widest shadow-2xl"
              >
                RECEIVE HUG 🤗
              </InteractiveButton>
            ) : (
              <div className="absolute inset-0 bg-rose-500 flex flex-col items-center justify-center animate-pulse p-10 text-center">
                 <div className="text-9xl mb-6">🤗</div>
                 <p className="text-white font-romantic text-4xl leading-tight">
                   Close your eyes, Iti... Feel the warmth from across the miles.
                 </p>
                 <InteractiveButton 
                   onClick={() => setInteractionState(false)} 
                   className="mt-10 text-white/60 text-xs uppercase tracking-widest font-bold"
                 >
                   (End Hug)
                 </InteractiveButton>
              </div>
            )}
          </div>
        );

      case 7: // Kiss Day: Magic Breathe
        return (
          <div className="flex flex-col items-center space-y-12">
            <p className="font-romantic text-3xl text-rose-800 text-center px-4 leading-relaxed">
              "Place your finger on the heart and blow a kiss to the screen..."
            </p>
            <InteractiveButton
              onMouseDown={() => { setIsHolding(true); triggerHaptic(50); }}
              onMouseUp={() => setIsHolding(false)}
              onTouchStart={() => { setIsHolding(true); triggerHaptic(50); }}
              onTouchEnd={() => setIsHolding(false)}
              className={`w-40 h-40 rounded-full glass border-4 flex items-center justify-center transition-all duration-1000 ${isHolding ? 'border-rose-500 scale-150 shadow-[0_0_100px_rgba(225,29,72,0.6)]' : 'border-rose-100 shadow-xl'}`}
            >
              <div className={`text-6xl transition-transform duration-1000 ${isHolding ? 'scale-150 animate-pulse' : 'scale-100'}`}>😘</div>
            </InteractiveButton>
            {isHolding && (
              <div className="fixed inset-0 pointer-events-none bg-rose-400/10 backdrop-blur-[2px] animate-pulse"></div>
            )}
            <div className={`transition-all duration-1000 text-center ${holdProgress >= 100 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
               <p className="font-romantic text-4xl text-rose-950 shimmer-text">"That one reached my soul, Iti."</p>
            </div>
          </div>
        );

      case 8: // Valentine's Day: The Grand Ask
        return (
          <div className="space-y-12 text-center py-4 px-2">
             <div className="relative group">
                <div className="absolute inset-[-60px] bg-rose-400/10 blur-[120px] rounded-full"></div>
                <h3 className="relative z-10 text-5xl sm:text-7xl font-romantic text-rose-950 px-4 leading-tight glow-effect">
                  "Iti, would you make this digital world real and meet me someday?"
                </h3>
             </div>
             <div className="flex flex-col space-y-6 max-w-[360px] mx-auto">
                <InteractiveButton 
                  onClick={() => { setInteractionState('YES'); triggerHaptic([50, 100, 150, 200]); }} 
                  className="px-12 py-6 bg-rose-600 text-white rounded-[30px] shadow-[0_30px_60px_rgba(225,29,72,0.4)] font-black tracking-[0.2em] text-xl hover:-translate-y-2"
                >
                  YES, I'D LOVE THAT! ✨
                </InteractiveButton>
                <InteractiveButton 
                  onClick={() => { setInteractionState('SOON'); triggerHaptic(100); }} 
                  className="px-12 py-5 glass rounded-[30px] text-rose-900 font-black border-2 border-rose-100 tracking-widest hover:bg-white/90"
                >
                  Give me a little time...
                </InteractiveButton>
             </div>
             {interactionState && (
                <div className="mt-16 p-12 glass rounded-[60px] border-2 border-rose-300 shadow-[0_50px_100px_rgba(225,29,72,0.2)] animate-reveal-up bg-white/95">
                   <p className="text-rose-950 font-romantic text-4xl sm:text-5xl leading-snug shimmer-text">
                     {interactionState === 'YES' 
                        ? "You just made my year, Iti. 💙" 
                        : "No rush, Iti. I'm just happy you're in my life. 🌸"}
                   </p>
                </div>
             )}
          </div>
        );

      default:
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10 max-w-sm mx-auto p-4">
            {CHOCOLATE_MESSAGES.map((c, i) => (
              <InteractiveButton
                key={c.id}
                onClick={() => { setInteractionState(c.message); triggerHaptic(30); }}
                className="aspect-square glass rounded-[40px] flex items-center justify-center text-5xl border border-rose-100/30 hover:border-rose-300 group shadow-2xl bg-white/40"
              >
                <span className="group-hover:scale-125 group-hover:rotate-12 transition-transform duration-700">
                  {['🍫', '🍩', '🍪', '🍬', '🧁', '🍰'][i]}
                </span>
              </InteractiveButton>
            ))}
            {interactionState && (
              <div className="col-span-full mt-12 p-10 glass rounded-[60px] border border-rose-200 text-center animate-reveal-up bg-white/70 shadow-2xl">
                 <MagicalText text={interactionState} />
              </div>
            )}
          </div>
        );
    }
  };

  // Logic for the heartbeat/hold sync
  useEffect(() => {
    if (isHolding) {
      holdTimerRef.current = window.setInterval(() => {
        setHoldProgress(p => {
          if (p >= 100) {
            clearInterval(holdTimerRef.current!);
            return 100;
          }
          return p + 2;
        });
        if (day.id === 2) triggerHaptic(10);
      }, 50);
    } else {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    }
    return () => { if (holdTimerRef.current) clearInterval(holdTimerRef.current); };
  }, [isHolding, day.id]);

  if (!unlocked) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-rose-50/95 backdrop-blur-[40px] animate-fade-in overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-rose-200/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-rose-300/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

        <button onClick={onBack} className="absolute top-10 left-10 p-5 text-rose-400 hover:text-rose-700 transition-all glass rounded-full shadow-2xl active:scale-90 bg-white/40">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>

        <div className={`w-full max-w-sm glass p-12 sm:p-16 rounded-[70px] border-2 shadow-[0_50px_100px_rgba(225,29,72,0.15)] transition-all duration-700 ${error ? 'border-red-400 animate-shake bg-red-50/20' : 'border-rose-200 bg-white/70'}`}>
           <div className="relative mb-10 flex justify-center">
              <div className="text-9xl drop-shadow-2xl animate-bounce relative z-10">{day.emoji}</div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-8xl opacity-10 blur-sm">🔒</div>
           </div>
           
           <div className="space-y-4 text-center mb-10">
              <h2 className="text-4xl font-romantic text-rose-950">Unlock {day.title}</h2>
              <div className="inline-block px-4 py-1 bg-rose-100/50 rounded-full border border-rose-200">
                <p className="text-[10px] text-rose-700 uppercase font-black tracking-widest">A secret key for Iti</p>
              </div>
           </div>

           <form onSubmit={handleUnlock} className="space-y-8">
              <div className="space-y-2">
                <p className="text-[10px] text-rose-300 font-black uppercase tracking-[0.5em] text-center">Enter Secret Key</p>
                <input
                  type="text"
                  value={passcode}
                  onChange={(e) => { setPasscode(e.target.value); setError(false); }}
                  placeholder="CODE..."
                  className={`w-full px-8 py-6 rounded-[35px] bg-white border-2 ${error ? 'border-red-300 text-red-500 ring-4 ring-red-100' : 'border-rose-100 text-rose-950'} text-center text-2xl font-black uppercase tracking-[0.5em] outline-none shadow-inner focus:border-rose-500 transition-all placeholder:text-rose-100`}
                  autoFocus
                />
              </div>
              <button type="submit" className="w-full py-6 bg-rose-600 text-white rounded-[35px] font-black tracking-[0.3em] shadow-2xl hover:bg-rose-700 active:scale-95 transition-all uppercase text-lg">Reveal the Chapter</button>
           </form>
           
           <p className="text-center mt-12 text-[10px] uppercase font-black text-rose-300 tracking-[0.4em] italic">Hint: Try "{day.passcode.toLowerCase()}"</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#fffafa] overflow-y-auto overflow-x-hidden selection:bg-rose-200">
      <div className="sticky top-0 z-50 w-full glass px-8 sm:px-12 py-6 flex items-center justify-between border-b border-rose-100/30">
        <button onClick={onBack} className="p-4 text-rose-900 hover:bg-rose-100 rounded-[25px] transition-all bg-white/40 shadow-sm border border-white/60">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <div className="text-center">
           <h4 className="text-[11px] font-black text-rose-400 uppercase tracking-[0.5em]">{day.theme}</h4>
           <h3 className="text-2xl sm:text-4xl font-romantic text-rose-950 truncate max-w-[180px] sm:max-w-none">Chapter {day.id}: {day.title}</h3>
        </div>
        <div className="w-16 h-16 flex items-center justify-center text-4xl glass-dark rounded-[25px] shadow-inner border border-rose-200/50">
          {day.emoji}
        </div>
      </div>

      <main className="flex-1 w-full max-w-4xl mx-auto px-8 py-20 space-y-24">
         <section className={`transition-all duration-1000 ease-out transform ${revealStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-32'}`}>
            <div className="text-center space-y-12">
               <div className="inline-flex items-center space-x-4 px-8 py-3 glass-dark rounded-full border border-rose-200/50 shadow-md">
                  <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping"></div>
                  <span className="text-rose-900 font-black text-[12px] tracking-[0.4em] uppercase italic">Designed for Iti 💙</span>
               </div>
               
               <h1 className="text-7xl sm:text-9xl font-romantic text-rose-900 drop-shadow-2xl animate-float">{day.emoji} {day.title}</h1>
               
               <div className="relative p-14 sm:p-20 glass rounded-[80px] border border-rose-100/50 shadow-[0_50px_120px_rgba(225,29,72,0.12)] bg-white/50 backdrop-blur-3xl overflow-hidden">
                  <MagicalText text={day.content} />
               </div>
            </div>
         </section>

         <section className={`transition-all duration-1000 delay-700 transform ${revealStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-32'} pb-40`}>
            {renderInteraction()}
         </section>
      </main>

      <MusicPlayer url={day.musicUrl} />

      <footer className="fixed bottom-0 w-full glass-dark py-6 px-12 flex justify-between items-center border-t border-rose-200/20 backdrop-blur-[30px]">
         <p className="text-[11px] font-black tracking-[0.6em] text-rose-400 uppercase italic">Your Personal Sanctuary 💙</p>
         <div className="flex space-x-3">
           {[1,2,3,4,5].map(i => <div key={i} className="w-2 h-2 rounded-full bg-rose-400 shadow-sm" />)}
         </div>
      </footer>
    </div>
  );
};

export default DayDetail;
