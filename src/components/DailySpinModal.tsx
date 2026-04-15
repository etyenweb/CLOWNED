import React, { useState } from 'react';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, X, Trophy } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';

export default function DailySpinModal({ onClose, profile }: { onClose: () => void, profile: UserProfile }) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const rewards = [
    { label: '500 Credits', value: 500, type: 'credits' },
    { label: '1000 Credits', value: 1000, type: 'credits' },
    { label: '2000 Credits', value: 2000, type: 'credits' },
    { label: '50 XP', value: 50, type: 'xp' },
    { label: '100 XP', value: 100, type: 'xp' },
    { label: '250 XP', value: 250, type: 'xp' },
    { label: 'Rare Effekt: Neon', value: 'effect-neon-glow', type: 'item' },
    { label: 'Rare Gesicht: Clown', value: 'face-clown', type: 'item' },
  ];

  const handleSpin = async () => {
    setIsSpinning(true);
    
    // Simulate spin
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const reward = rewards[Math.floor(Math.random() * rewards.length)];
    setResult(reward.label);

    try {
      const userRef = doc(db, 'users', profile.uid);
      const updates: any = {
        lastSpin: new Date().toISOString()
      };

      if (reward.type === 'item') {
        const currentItems = profile.ownedItems || [];
        if (!currentItems.includes(reward.value as string)) {
          updates.ownedItems = [...currentItems, reward.value];
        }
      } else {
        updates[reward.type] = (profile[reward.type as 'credits' | 'xp'] || 0) + (reward.value as number);
      }

      await updateDoc(userRef, updates);
      toast.success(`Gewonnen: ${reward.label}!`);
    } catch (error) {
      console.error("Spin update failed:", error);
      toast.error("Fehler beim Speichern des Gewinns.");
    } finally {
      setIsSpinning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#111] border border-white/10 rounded-[40px] p-8 max-w-md w-full relative overflow-hidden"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-white">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-purple-500 rounded-3xl flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(168,85,247,0.4)]">
            <Zap className="w-10 h-10 text-white" />
          </div>

          <div>
            <h2 className="text-3xl font-black italic">DAILY SPIN</h2>
            <p className="text-gray-400">Test your luck, clown.</p>
          </div>

          <div className="relative h-48 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {isSpinning ? (
                <motion.div 
                  key="spinning"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                  className="w-32 h-32 border-4 border-t-purple-500 border-white/10 rounded-full"
                />
              ) : result ? (
                <motion.div 
                  key="result"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center"
                >
                  <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
                  <p className="text-2xl font-black text-white">{result}</p>
                </motion.div>
              ) : (
                <div className="w-32 h-32 border-4 border-white/10 rounded-full flex items-center justify-center">
                  <span className="text-4xl">?</span>
                </div>
              )}
            </AnimatePresence>
          </div>

          {!result && (
            <button
              onClick={handleSpin}
              disabled={isSpinning}
              className="w-full py-4 bg-white text-black font-black rounded-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
            >
              {isSpinning ? 'SPINNING...' : 'SPIN NOW'}
            </button>
          )}

          {result && (
            <button
              onClick={onClose}
              className="w-full py-4 bg-white/10 text-white font-black rounded-2xl hover:bg-white/20 transition-all"
            >
              LFG!
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
