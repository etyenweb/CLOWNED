import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Calendar, Type, Info, Users } from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp, getDocs, query, where, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Group } from '../types';
import { toast } from 'sonner';

interface CreateBetModalProps {
  onClose: () => void;
  profile: UserProfile;
}

export default function CreateBetModal({ onClose, profile }: CreateBetModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'BET' | 'VOTE'>('BET');
  const [options, setOptions] = useState([
    { id: '1', text: '' },
    { id: '2', text: '' }
  ]);
  const [hours, setHours] = useState(24);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeGroups, setActiveGroups] = useState<Group[]>([]);
  const [isLoadingGroups, setIsLoadingGroups] = useState(true);

  useEffect(() => {
    const fetchGroups = async () => {
      setIsLoadingGroups(true);
      try {
        const q = query(
          collection(db, 'groups'),
          where('members', 'array-contains', profile.uid),
          where('status', '==', 'ACTIVE')
        );
        const snapshot = await getDocs(q);
        const groups = snapshot.docs.map(doc => doc.data() as Group);
        setActiveGroups(groups);
      } catch (error) {
        console.error("Error fetching groups:", error);
        toast.error("Fehler beim Laden der Clans.");
      } finally {
        setIsLoadingGroups(false);
      }
    };
    fetchGroups();
  }, [profile.uid]);

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, { id: Math.random().toString(36).substr(2, 9), text: '' }]);
    }
  };

  const handleRemoveOption = (id: string) => {
    if (options.length > 2) {
      setOptions(options.filter(o => o.id !== id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Titel fehlt, du Clown!");
    if (options.some(o => !o.text.trim())) return toast.error("Alle Optionen müssen Text haben!");
    if (options.length < 2 || options.length > 4) return toast.error("Du brauchst 2 bis 4 Optionen!");

    setIsSubmitting(true);
    try {
      // Check max 3 active bets
      const q = query(
        collection(db, 'bets'),
        where('creatorId', '==', profile.uid),
        where('status', '==', 'ACTIVE')
      );
      const snapshot = await getDocs(q);
      if (snapshot.size >= 3) {
        toast.error("Du hast bereits 3 aktive Wetten. Beende erst eine, du Clown!");
        setIsSubmitting(false);
        return;
      }

      // Check cooldown (2 minutes)
      if (profile.lastBetAt) {
        const lastBet = new Date(profile.lastBetAt).getTime();
        const now = new Date().getTime();
        if (now - lastBet < 2 * 60 * 1000) {
          toast.error("Warte kurz, du Clown! Cooldown: 2 Minuten.");
          setIsSubmitting(false);
          return;
        }
      }

      const endTime = new Date();
      endTime.setHours(endTime.getHours() + hours);

      const betRef = doc(collection(db, 'bets'));
      await setDoc(betRef, {
        id: betRef.id,
        title,
        description,
        creatorId: profile.uid,
        creatorUsername: profile.username,
        groupId,
        type,
        status: 'ACTIVE',
        options: options.map(o => ({
          id: o.id,
          text: o.text,
          votes: 0,
          totalCredits: 0
        })),
        endTime: endTime.toISOString(),
        createdAt: new Date().toISOString(),
        resultOptionId: null,
        participants: [],
        reactions: {}
      });

      // Update lastBetAt
      await updateDoc(doc(db, 'users', profile.uid), {
        lastBetAt: new Date().toISOString()
      });

      toast.success("Wette erstellt! Möge das Glück mit den Dummen sein.");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Fehler beim Erstellen der Wette.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[40px] overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)]"
      >
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-transparent">
          <div>
            <h2 className="text-3xl font-black italic tracking-tighter">NEUE WETTE ERSTELLEN</h2>
            <p className="text-gray-500 text-sm">Fordere das Schicksal heraus.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Users className="w-3 h-3" /> Clan auswählen
            </label>
            {isLoadingGroups ? (
              <div className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-lg font-bold text-gray-500">
                Lade Clans...
              </div>
            ) : (
              <select
                value={groupId || ''}
                onChange={(e) => setGroupId(e.target.value || null)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-lg font-bold focus:outline-none focus:border-purple-500 transition-all appearance-none cursor-pointer"
              >
                <option value="" className="bg-[#0a0a0a]">Global (Freunde)</option>
                {activeGroups.length > 0 ? (
                  activeGroups.map(group => (
                    <option key={group.id} value={group.id} className="bg-[#0a0a0a]">{group.name}</option>
                  ))
                ) : (
                  <option disabled className="bg-[#0a0a0a] text-gray-500">Keine aktiven Clans</option>
                )}
              </select>
            )}
          </div>
          {/* ... (rest of the form) */}

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Type className="w-3 h-3" /> Titel der Wette
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Wird der AI Agent diesen Task schaffen?"
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-lg font-bold focus:outline-none focus:border-purple-500 transition-all placeholder:text-gray-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType('BET')}
              className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                type === 'BET' ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-white/5 border-white/10 text-gray-500'
              }`}
            >
              <span className="font-black italic text-xl">BET MODE</span>
              <span className="text-[10px] font-bold uppercase opacity-60">Echte Credits setzen</span>
            </button>
            <button
              type="button"
              onClick={() => setType('VOTE')}
              className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                type === 'VOTE' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-gray-500'
              }`}
            >
              <span className="font-black italic text-xl">VOTE MODE</span>
              <span className="text-[10px] font-bold uppercase opacity-60">Nur XP verdienen</span>
            </button>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Info className="w-3 h-3" /> Optionen
            </label>
            <div className="space-y-3">
              {options.map((opt, index) => (
                <div key={opt.id} className="flex gap-2">
                  <input
                    value={opt.text}
                    onChange={(e) => {
                      const newOptions = [...options];
                      newOptions[index].text = e.target.value;
                      setOptions(newOptions);
                    }}
                    placeholder={`Option ${index + 1}`}
                    className="flex-grow bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 transition-all"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(opt.id)}
                      className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              {options.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="w-full py-3 border border-dashed border-white/10 rounded-xl text-gray-500 hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2 text-sm font-bold"
                >
                  <Plus className="w-4 h-4" /> Option hinzufügen
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="w-3 h-3" /> Dauer (Stunden)
            </label>
            <input
              type="range"
              min="1"
              max="72"
              value={hours}
              onChange={(e) => setHours(parseInt(e.target.value))}
              className="w-full accent-purple-500"
            />
            <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase">
              <span>1 Stunde</span>
              <span className="text-purple-400">{hours} Stunden</span>
              <span>72 Stunden</span>
            </div>
          </div>
        </form>

        <div className="p-8 bg-black/40 border-t border-white/5">
          <button
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="w-full py-5 bg-white text-black font-black text-xl rounded-[24px] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] disabled:opacity-50"
          >
            {isSubmitting ? 'WIRD ERSTELLT...' : 'WETTE VERÖFFENTLICHEN'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
