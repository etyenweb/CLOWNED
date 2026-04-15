import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserProfile, Group } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Users, Search, Shield, ArrowRight, Copy } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import CreateGroupModal from '../components/CreateGroupModal';
import JoinGroupModal from '../components/JoinGroupModal';

export default function GroupsPage({ profile }: { profile: UserProfile }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  useEffect(() => {
    if (!profile.groups.length) {
      setGroups([]);
      return;
    }

    // Firestore 'in' query is limited to 10 items, but for now we'll use it
    // In a real app with many groups, you'd fetch them differently
    const q = query(
      collection(db, 'groups'), 
      where('members', 'array-contains', profile.uid),
      where('status', '==', 'ACTIVE')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setGroups(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Group)));
    });
    return () => unsubscribe();
  }, [profile.uid]);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Code kopiert!");
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black italic tracking-tighter">DEINE CLANS</h1>
          <p className="text-gray-500 text-lg">Verwalte deine Gruppen und dominiere die Arena.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowJoin(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-white rounded-full font-black text-sm hover:bg-white/10 transition-all"
          >
            <Search className="w-4 h-4" />
            BEITRETEN
          </button>
          <button 
            onClick={() => setShowCreate(true)}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-black rounded-full font-black text-sm hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            <Plus className="w-5 h-5" />
            CLAN GRÜNDEN
          </button>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
          <div className="w-24 h-24 bg-white/5 rounded-[40px] flex items-center justify-center border border-white/10">
            <Users className="w-12 h-12 text-gray-600" />
          </div>
          <div>
            <h3 className="text-2xl font-black italic">NOCH KEIN CLAN</h3>
            <p className="text-gray-500 max-w-xs mx-auto">Erstelle eine Gruppe oder tritt einer bei, um mit Freunden zu wetten.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {groups.map((group) => (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="p-8 rounded-[48px] bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 rounded-[24px] bg-white/5 flex items-center justify-center text-4xl shadow-inner group-hover:scale-110 transition-transform">
                    {group.emoji}
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1 text-[10px] font-black text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
                      <Shield className="w-3 h-3" />
                      {group.creatorId === profile.uid ? 'LEADER' : 'MEMBER'}
                    </div>
                  </div>
                </div>

                <h3 className="text-2xl font-black italic tracking-tight mb-2">{group.name}</h3>
                <div className="flex items-center gap-4 text-gray-500 text-sm font-bold mb-8">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {group.members.length} {group.maxMembers > 0 ? `/ ${group.maxMembers}` : ''}
                  </span>
                  <button 
                    onClick={() => copyCode(group.inviteCode)}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    {group.inviteCode}
                  </button>
                </div>

                <Link 
                  to={`/groups/${group.id}`}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all group-hover:bg-white group-hover:text-black"
                >
                  CLAN ÖFFNEN
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} profile={profile} />}
      {showJoin && <JoinGroupModal onClose={() => setShowJoin(false)} profile={profile} />}
    </div>
  );
}
