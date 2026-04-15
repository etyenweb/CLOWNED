import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Key } from 'lucide-react';
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, Group } from '../types';
import { toast } from 'sonner';

interface JoinGroupModalProps {
  onClose: () => void;
  profile: UserProfile;
}

export default function JoinGroupModal({ onClose, profile }: JoinGroupModalProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    try {
      const q = query(collection(db, 'groups'), where('inviteCode', '==', code.trim().toUpperCase()));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        toast.error("Ungültiger Code!");
        return;
      }

      const groupDoc = snapshot.docs[0];
      const groupData = groupDoc.data() as Group;

      if (groupData.members.includes(profile.uid)) {
        toast.error("Du bist bereits in dieser Gruppe!");
        onClose();
        return;
      }

      if (groupData.maxMembers > 0 && groupData.members.length >= groupData.maxMembers) {
        toast.error("Diese Gruppe ist voll!");
        return;
      }

      // Join group
      await updateDoc(doc(db, 'groups', groupDoc.id), {
        members: arrayUnion(profile.uid)
      });

      // Update user
      await updateDoc(doc(db, 'users', profile.uid), {
        groups: arrayUnion(groupDoc.id)
      });

      toast.success(`Erfolgreich "${groupData.name}" beigetreten!`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Fehler beim Beitritt.");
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
          <h2 className="text-2xl font-black italic tracking-tighter">GRUPPE BEITRETEN</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleJoin} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Key className="w-4 h-4" /> Einladungscode
            </label>
            <input 
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Z.B. X8J2K1"
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-purple-500 transition-all font-black text-center text-2xl tracking-[0.3em] uppercase"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-purple-500 text-white font-black text-lg rounded-3xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(168,85,247,0.3)] flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? 'WIRD GEPRÜFT...' : 'BEITRETEN'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
