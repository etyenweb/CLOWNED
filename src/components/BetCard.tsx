import { Bet, UserProfile, UserBet } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Users, Trophy, Trash2, Smile, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import React, { useState, useEffect } from 'react';
import { doc, updateDoc, increment, collection, query, where, onSnapshot, writeBatch, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

const REACTION_PACKS: { [key: string]: string[] } = {
  'default-pack': ['😂', '🔥', '💯', '👀'],
  'toxic-pack-1': ['💀', '🤡', '👎', '🤫'],
  'toxic-pack-2': ['🤡', '🤣', '💩', '🤮', '🥱'],
};

const LossCelebration = () => (
  <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
    <motion.div
      initial={{ scale: 1, opacity: 0 }}
      animate={{ scale: [1, 0.95, 1], opacity: 1 }}
      className="text-4xl font-black italic text-gray-400 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10"
    >
      BRO GOT CLOWNED 💀
    </motion.div>
    {[...Array(10)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 100, opacity: [0, 1, 0] }}
        transition={{ duration: 2, delay: i * 0.1, ease: "linear" }}
        className="absolute text-2xl"
      >
        {i % 2 === 0 ? '🤡' : '💨'}
      </motion.div>
    ))}
  </div>
);

const WinCelebration = () => (
  <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1.5, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      className="text-4xl font-black italic text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)] z-10"
    >
      YOU COOKED THEM 🔥
    </motion.div>
    {[...Array(15)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ scale: 0, x: 0, y: 0 }}
        animate={{ 
          scale: [0, 1, 0], 
          x: (Math.random() - 0.5) * 300, 
          y: (Math.random() - 0.5) * 300 
        }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute w-6 h-6 bg-yellow-400 rounded-full shadow-[0_0_15px_gold] flex items-center justify-center text-[10px] font-bold text-black"
      >
        $
      </motion.div>
    ))}
  </div>
);

interface BetCardProps {
  bet: Bet;
  profile: UserProfile;
}

export default function BetCard({ bet, profile }: BetCardProps) {
  const [userBet, setUserBet] = useState<UserBet | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const ownedEmojis = Array.from(new Set(
    (profile.ownedReactions || []).flatMap(packId => REACTION_PACKS[packId] || [])
  ));

  const handleReact = async (emoji: string) => {
    try {
      const betRef = doc(db, 'bets', bet.id);
      await updateDoc(betRef, {
        [`reactions.${emoji}`]: increment(1)
      });
      setShowReactions(false);
    } catch (error) {
      console.error("Reaction error:", error);
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'userBets'), where('betId', '==', bet.id), where('userId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setUserBet(snapshot.docs[0].data() as UserBet);
      }
    });
    return () => unsubscribe();
  }, [bet.id, profile.uid]);

  const handleVote = async (optionId: string, amount: number = 0) => {
    if (userBet || isVoting || bet.status === 'CANCELLED') return;
    if (bet.type === 'BET' && amount > profile.credits) {
      toast.error("Not enough credits, clown.");
      return;
    }

    setIsVoting(true);
    try {
      const batch = writeBatch(db);
      const userBetRef = doc(db, 'userBets', `${profile.uid}_${bet.id}`);
      const betDocRef = doc(db, 'bets', bet.id);
      const userRef = doc(db, 'users', profile.uid);

      batch.set(userBetRef, {
        id: `${profile.uid}_${bet.id}`,
        betId: bet.id,
        userId: profile.uid,
        optionId,
        amount,
        multiplier: 1,
        payout: 0,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      });

      const updatedOptions = bet.options.map(opt => {
        if (opt.id === optionId) {
          return { ...opt, votes: opt.votes + 1, totalCredits: opt.totalCredits + amount };
        }
        return opt;
      });

      batch.update(betDocRef, {
        options: updatedOptions,
        participants: [...bet.participants, profile.uid]
      });

      if (bet.type === 'BET') {
        batch.update(userRef, {
          credits: increment(-amount),
          totalBets: increment(1)
        });
      } else {
        batch.update(userRef, {
          xp: increment(10),
          totalBets: increment(1)
        });
      }

      await batch.commit();
      toast.success(bet.type === 'BET' ? "Wette platziert! Viel Glück, du Clown." : "Stimme abgegeben! +10 XP");
    } catch (error) {
      console.error("Vote error:", error);
      toast.error("Fehler beim Abstimmen.");
    } finally {
      setIsVoting(false);
    }
  };

  const handleCancel = async () => {
    if (bet.creatorId !== profile.uid) {
      toast.error("NOT_AUTHORIZED");
      return;
    }
    try {
      const batch = writeBatch(db);
      const betRef = doc(db, 'bets', bet.id);
      
      const q = query(collection(db, 'userBets'), where('betId', '==', bet.id));
      const snapshot = await getDocs(q);
      
      for (const userBetDoc of snapshot.docs) {
        const ub = userBetDoc.data() as UserBet;
        if (ub.amount > 0) {
          const userRef = doc(db, 'users', ub.userId);
          batch.update(userRef, {
            credits: increment(ub.amount)
          });
        }
        batch.update(userBetDoc.ref, { status: 'CANCELLED' });
      }

      batch.update(betRef, { status: 'CANCELLED' });
      await batch.commit();
      toast.success("Wette abgebrochen und Einsätze zurückerstattet.");
    } catch (error) {
      console.error("Cancel bet error:", error);
      toast.error("Fehler beim Abbrechen der Wette.");
    }
  };

  const totalVotes = bet.options.reduce((acc, opt) => acc + opt.votes, 0);
  const isExpired = new Date(bet.endTime) < new Date();
  const isCreator = bet.creatorId === profile.uid;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "glass p-6 rounded-3xl transition-all group relative overflow-hidden",
        bet.status === 'ACTIVE' && !isExpired && "pulse-glow neon-border-purple",
        bet.status === 'CANCELLED' && "opacity-50 grayscale"
      )}
    >
      <AnimatePresence>
        {userBet?.status === 'WON' && <WinCelebration />}
        {userBet?.status === 'LOST' && <LossCelebration />}
      </AnimatePresence>

      {/* Avatar & Header */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xl font-black">
          {bet.creatorUsername?.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-black italic tracking-tight group-hover:text-purple-400 transition-colors">
            {bet.title}
          </h3>
          <p className="text-[10px] font-bold text-gray-500 uppercase">
            @{bet.creatorUsername?.toLowerCase()} • {bet.groupId ? 'CLAN' : 'GLOBAL'}
          </p>
        </div>
        {isCreator && bet.status === 'ACTIVE' && !isExpired && (
          <button onClick={handleCancel} className="p-2 hover:bg-red-500/10 text-gray-500 hover:text-red-500 rounded-xl transition-all">
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Vote Bars */}
      <div className="space-y-3 mb-6">
        {bet.options.map((option) => {
          const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
          const isSelected = userBet?.optionId === option.id;
          
          return (
            <button
              key={option.id}
              disabled={!!userBet || isExpired || isVoting || bet.status === 'CANCELLED'}
              onClick={() => handleVote(option.id, bet.type === 'BET' ? 100 : 0)}
              className="w-full relative h-14 rounded-2xl overflow-hidden bg-white/5 hover:bg-white/10 transition-all active:scale-[0.98] border border-white/5"
            >
              <motion.div 
                className={cn("absolute inset-y-0 left-0 bg-purple-500/20", isSelected && "bg-purple-500/40")}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ type: 'spring', stiffness: 50 }}
              />
              <div className="absolute inset-0 px-4 flex items-center justify-between font-bold text-sm">
                <span className="flex items-center gap-2">{option.text}</span>
                <span className="font-mono text-xs opacity-60">{Math.round(percentage)}%</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500 font-bold uppercase tracking-tighter">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {bet.participants.length}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {isExpired ? 'BEENDET' : formatDistanceToNow(new Date(bet.endTime), { addSuffix: true })}</span>
        </div>
        <button onClick={() => setShowReactions(!showReactions)} className="p-2 rounded-lg hover:bg-white/10 transition-all">
          <Smile className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
