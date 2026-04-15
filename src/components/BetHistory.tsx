import React, { useState, useEffect } from 'react';
import { UserProfile, UserBet, Bet } from '../types';
import { collection, query, where, orderBy, onSnapshot, getDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Trophy, XCircle, Clock, Hash } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BetHistory({ profile }: { profile: UserProfile }) {
  const [history, setHistory] = useState<(UserBet & { bet?: Bet })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'userBets'),
      where('userId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const userBets = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as UserBet));
      
      // Fetch associated bets
      const historyWithBets = await Promise.all(userBets.map(async (ub) => {
        const betDoc = await getDoc(doc(db, 'bets', ub.betId));
        return { ...ub, bet: betDoc.exists() ? { id: betDoc.id, ...betDoc.data() } as Bet : undefined };
      }));

      setHistory(historyWithBets);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile.uid]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {history.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-white/10 rounded-[40px]">
          <p className="text-gray-500 font-bold italic">Du hast noch an keinen Wetten teilgenommen, du Clown.</p>
        </div>
      ) : (
        history.map((item) => {
          const isWin = item.status === 'WON';
          const isLoss = item.status === 'LOST';
          const isCancelled = item.status === 'CANCELLED' || item.bet?.status === 'CANCELLED';
          const selectedOption = item.bet?.options.find(o => o.id === item.optionId);

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-[32px] bg-white/5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-white/20 transition-all"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn(
                    "text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest",
                    item.bet?.type === 'BET' ? "bg-purple-500/20 text-purple-400" : "bg-blue-500/20 text-blue-400"
                  )}>
                    {item.bet?.type === 'BET' ? 'WETTE' : 'VOTE'}
                  </span>
                  {item.bet?.groupId && (
                    <span className="text-[8px] font-black px-2 py-0.5 rounded-full bg-white/10 text-gray-400 uppercase tracking-widest">
                      CLAN ARENA
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-black italic tracking-tight mb-1">{item.bet?.title || 'Unbekannte Wette'}</h3>
                <div className="flex items-center gap-4 text-[10px] font-bold text-gray-500 uppercase">
                  <span className="flex items-center gap-1">
                    <Hash className="w-3 h-3" /> {selectedOption?.text || 'Gelöschte Option'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {format(new Date(item.createdAt), 'dd. MMM yyyy', { locale: de })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">ERGEBNIS</p>
                  <div className="flex items-center gap-2">
                    {isWin && <Trophy className="w-4 h-4 text-green-500" />}
                    {isLoss && <XCircle className="w-4 h-4 text-red-500" />}
                    <span className={cn(
                      "text-lg font-black italic",
                      isWin ? "text-green-500" : isLoss ? "text-red-500" : "text-gray-400"
                    )}>
                      {isCancelled ? 'STORNIERT' : item.status}
                    </span>
                  </div>
                </div>

                <div className="w-24 text-right">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">CREDITS</p>
                  <span className={cn(
                    "text-xl font-black italic",
                    item.payout > 0 ? "text-green-500" : item.amount > 0 ? "text-red-500" : "text-white"
                  )}>
                    {item.payout > 0 ? `+${item.payout}` : item.amount > 0 ? `-${item.amount}` : '0'}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })
      )}
    </div>
  );
}
