import { cn } from '../lib/utils';
import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, limit, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Bet, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Zap, Trophy, TrendingUp, Target } from 'lucide-react';
import BetCard from '../components/BetCard';
import DailySpinModal from '../components/DailySpinModal';
import CreateBetModal from '../components/CreateBetModal';

export default function Dashboard({ profile }: { profile: UserProfile }) {
  const [bets, setBets] = useState<Bet[]>([]);
  const [showSpin, setShowSpin] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const bets: Bet[] = [];
    let unsubGroup: () => void;
    let unsubGlobal: () => void;

    // Fetch bets from groups the user is a member of
    if (profile.groups && profile.groups.length > 0) {
      const qGroup = query(
        collection(db, 'bets'), 
        where('groupId', 'in', profile.groups.slice(0, 10)),
        orderBy('createdAt', 'desc'), 
        limit(20)
      );
      unsubGroup = onSnapshot(qGroup, (snapshot) => {
        const groupBets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bet));
        setBets(prev => [...groupBets.filter(b => b.status !== 'CANCELLED'), ...prev.filter(b => b.groupId === null)]);
      });
    }

    // Fetch global bets from friends
    if (profile.friends && profile.friends.length > 0) {
      const qGlobal = query(
        collection(db, 'bets'),
        where('groupId', '==', null),
        where('creatorId', 'in', profile.friends.slice(0, 10)),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      unsubGlobal = onSnapshot(qGlobal, (snapshot) => {
        const globalBets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bet));
        setBets(prev => [...prev.filter(b => b.groupId !== null), ...globalBets.filter(b => b.status !== 'CANCELLED')]);
      });
    }

    return () => {
      if (unsubGroup) unsubGroup();
      if (unsubGlobal) unsubGlobal();
    };
  }, [profile.groups, profile.friends]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!profile.lastSpin) {
        setTimeLeft('BEREIT');
        return;
      }
      const last = new Date(profile.lastSpin).getTime();
      const now = new Date().getTime();
      const diff = 6 * 60 * 60 * 1000 - (now - last);
      
      if (diff <= 0) {
        setTimeLeft('BEREIT');
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${h}h ${m}m ${s}s`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [profile.lastSpin]);

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          whileHover={{ y: -5 }}
          className="p-8 rounded-[40px] bg-gradient-to-br from-purple-600 to-purple-900 border border-purple-400/30 shadow-[0_0_30px_rgba(168,85,247,0.2)] relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <Trophy className="w-24 h-24" />
          </div>
          <p className="text-purple-200 text-sm font-bold uppercase tracking-widest mb-1">Dein Rang</p>
          <h2 className="text-4xl font-black italic tracking-tighter text-white mb-4">{profile.rank}</h2>
          <div className="w-full bg-black/20 h-2 rounded-full overflow-hidden">
            <div className="bg-white h-full w-[40%] shadow-[0_0_10px_white]" />
          </div>
          <p className="text-[10px] font-bold text-purple-200 mt-2 uppercase">Nächster Rang: CLOWN (60% verbleibend)</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="p-8 rounded-[40px] bg-white/5 border border-white/10 hover:border-white/20 transition-all"
        >
          <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-400" /> Winrate
          </p>
          <div className="flex items-end gap-2">
            <h2 className="text-5xl font-black italic tracking-tighter text-white">{profile.winrate}%</h2>
            <TrendingUp className="w-6 h-6 text-green-500 mb-2" />
          </div>
          <p className="text-xs text-gray-500 mt-4 font-bold uppercase tracking-tighter">
            {profile.wonBets} Siege / {profile.totalBets} Wetten
          </p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          onClick={() => timeLeft === 'BEREIT' && setShowSpin(true)}
          className={cn(
            "p-8 rounded-[40px] border transition-all cursor-pointer flex flex-col justify-center items-center text-center group",
            timeLeft === 'BEREIT' 
              ? "bg-white/5 border-purple-500/30 hover:bg-purple-500/10" 
              : "bg-white/5 border-white/10 opacity-60 grayscale"
          )}
        >
          <div className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110",
            timeLeft === 'BEREIT' ? "bg-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.5)]" : "bg-white/10"
          )}>
            <Zap className={cn("w-8 h-8", timeLeft === 'BEREIT' ? "text-white fill-white" : "text-gray-500")} />
          </div>
          <h3 className="text-xl font-black italic tracking-tighter">DAILY SPIN</h3>
          <p className="text-xs text-gray-500 font-bold uppercase mt-1">
            {timeLeft === 'BEREIT' ? 'BEREIT ZUM DREHEN!' : `NÄCHSTER SPIN IN ${timeLeft}`}
          </p>
        </motion.div>
      </div>

      {/* Main Arena */}
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-4xl font-black italic tracking-tighter">ARENA FEED</h2>
            <p className="text-gray-500 text-sm">Echtzeit-Vorhersagen aus der Community.</p>
          </div>
          <button 
            onClick={() => setShowCreate(true)}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-black rounded-full font-black text-sm hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95"
          >
            <Plus className="w-5 h-5" />
            WETTE ERSTELLEN
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 [perspective:1000px]">
          <AnimatePresence mode="popLayout">
            {bets.length > 0 ? (
              bets.map((bet) => (
                <motion.div 
                  key={bet.id}
                  initial={{ opacity: 0, y: 20, rotateX: 20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="hover:[transform:rotateX(5deg)_translateZ(20px)] transition-transform duration-300"
                >
                  <BetCard bet={bet} profile={profile} />
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-[40px] space-y-6"
              >
                <div className="text-6xl">🤡</div>
                <h3 className="text-2xl font-black italic">Keine Wetten in Sicht!</h3>
                <p className="text-gray-500 max-w-sm mx-auto">Erstelle deine erste Wette oder wähle eine Vorlage.</p>
                <div className="flex justify-center gap-4 pt-4">
                  <button 
                    onClick={() => setShowCreate(true)}
                    className="px-6 py-3 bg-purple-600 rounded-full font-black text-sm hover:scale-105 transition-all"
                  >
                    WETTE ERSTELLEN
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {showSpin && <DailySpinModal onClose={() => setShowSpin(false)} profile={profile} />}
      {showCreate && <CreateBetModal onClose={() => setShowCreate(false)} profile={profile} />}
    </div>
  );
}

// Helper for cn in this file since it's used
