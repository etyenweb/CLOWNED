import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Users, Hash, Smile } from 'lucide-react';
import { collection, doc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { toast } from 'sonner';

interface CreateGroupModalProps {
  onClose: () => void;
  profile: UserProfile;
}

export default function CreateGroupModal({ onClose, profile }: CreateGroupModalProps) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🤡');
  const [maxMembers, setMaxMembers] = useState('0');
  const [loading, setLoading] = useState(false);

  const generateInviteCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const inviteCode = generateInviteCode();
      const groupRef = doc(collection(db, 'groups'));
      const groupData = {
        id: groupRef.id,
        name: name.trim(),
        emoji,
        description: '',
        creatorId: profile.uid,
        inviteCode,
        members: [profile.uid],
        admins: [profile.uid],
        maxMembers: parseInt(maxMembers) || 0,
        status: 'ACTIVE' as const,
        createdAt: new Date().toISOString()
      };

      await setDoc(groupRef, groupData);
      
      // Update user profile
      await updateDoc(doc(db, 'users', profile.uid), {
        groups: arrayUnion(groupRef.id)
      });

      toast.success(`Gruppe "${name}" erstellt! Code: ${inviteCode}`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Fehler beim Erstellen der Gruppe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-[#0A0A0A] border border-white/10 rounded-[40px] overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-2xl font-black italic tracking-tighter">GRUPPE ERSTELLEN</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Smile className="w-4 h-4" /> Logo (Emoji)
            </label>
            <div className="flex gap-2">
              {['🤡', '💀', '🔥', '👑', '🎲', '🚀'].map(e => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-all ${emoji === e ? 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.4)] scale-110' : 'bg-white/5 hover:bg-white/10'}`}
                >
                  {e}
                </button>
              ))}
              <input 
                type="text" 
                maxLength={2}
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-center text-2xl focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Users className="w-4 h-4" /> Gruppenname
            </label>
            <input 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Die All-In Legenden"
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-purple-500 transition-all font-bold"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Hash className="w-4 h-4" /> Max. Mitglieder (0 = Unbegrenzt)
            </label>
            <input 
              type="number"
              min="0"
              value={maxMembers}
              onChange={(e) => setMaxMembers(e.target.value)}
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-purple-500 transition-all font-bold"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-white text-black font-black text-lg rounded-3xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? 'WIRD ERSTELLT...' : 'GRUPPE STARTEN'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
