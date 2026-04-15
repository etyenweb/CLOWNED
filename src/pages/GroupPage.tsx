import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { UserProfile, Group, ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Users, MessageSquare, Trophy, Settings, Hash, Trash2, LogOut } from 'lucide-react';
import { doc, onSnapshot, collection, query, orderBy, limit, addDoc, serverTimestamp, where, getDocs, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { cn } from '../lib/utils';
import { Smile } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Bet } from '../types';
import BetCard from '../components/BetCard';
import Avatar from '../components/Avatar';
import { toast } from 'sonner';

const REACTION_PACKS: { [key: string]: string[] } = {
  'default-pack': ['😂', '🔥', '💯', '👀'],
  'toxic-pack-1': ['💀', '🤡', '👎', '🤫'],
  'toxic-pack-2': ['🤡', '🤣', '💩', '🤮', '🥱'],
};

export default function GroupPage({ profile }: { profile: UserProfile }) {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [bets, setBets] = useState<Bet[]>([]);
  const [memberProfiles, setMemberProfiles] = useState<UserProfile[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'bets' | 'leaderboard' | 'members'>('chat');
  const [showReactions, setShowReactions] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isOwner = group?.creatorId === profile.uid;

  const ownedEmojis = Array.from(new Set(
    (profile.ownedReactions || []).flatMap(packId => REACTION_PACKS[packId] || [])
  ));

  useEffect(() => {
    if (!groupId) return;
    
    const unsubGroup = onSnapshot(doc(db, 'groups', groupId), (doc) => {
      if (doc.exists()) {
        const data = doc.data() as Group;
        if (data.status === 'DELETED') {
          toast.error("Dieser Clan wurde aufgelöst.");
          navigate('/groups');
          return;
        }
        setGroup({ id: doc.id, ...data } as Group);
      }
    });

    const qMessages = query(
      collection(db, 'groups', groupId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const unsubMessages = onSnapshot(qMessages, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
    });

    const qBets = query(
      collection(db, 'bets'),
      where('groupId', '==', groupId),
      orderBy('createdAt', 'desc')
    );
    const unsubBets = onSnapshot(qBets, (snapshot) => {
      setBets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bet)).filter(b => b.status !== 'CANCELLED'));
    });

    return () => {
      unsubGroup();
      unsubMessages();
      unsubBets();
    };
  }, [groupId, navigate]);

  useEffect(() => {
    if (!group?.members.length) return;
    
    const fetchMembers = async () => {
      const q = query(collection(db, 'users'), where('uid', 'in', group.members.slice(0, 10)));
      const snapshot = await getDocs(q);
      setMemberProfiles(snapshot.docs.map(doc => doc.data() as UserProfile));
    };
    fetchMembers();
  }, [group?.members]);

  const handleDeleteGroup = async () => {
    if (!isOwner || !group) return;

    try {
      const batch = writeBatch(db);
      
      // Mark group as deleted
      batch.update(doc(db, 'groups', group.id), { status: 'DELETED' });
      
      // Archive all bets in this group
      bets.forEach(bet => {
        batch.update(doc(db, 'bets', bet.id), { status: 'CANCELLED' });
      });

      await batch.commit();
      toast.success("Clan aufgelöst.");
      navigate('/groups');
    } catch (error) {
      console.error("Delete group error:", error);
      toast.error("Fehler beim Auflösen des Clans.");
    }
  };

  const handleLeaveGroup = async () => {
    if (isOwner) return toast.error("Als Leader kannst du den Clan nur auflösen.");
    if (!group) return;

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'groups', group.id), {
        members: group.members.filter(m => m !== profile.uid)
      });
      batch.update(doc(db, 'users', profile.uid), {
        groups: profile.groups.filter(g => g !== group.id)
      });
      await batch.commit();
      toast.success("Clan verlassen.");
      navigate('/groups');
    } catch (error) {
      console.error("Leave group error:", error);
    }
  };

  const leaderboard = [...memberProfiles].sort((a, b) => b.winrate - a.winrate);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent, reaction: string | null = null) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() && !reaction) return;

    try {
      await addDoc(collection(db, 'groups', groupId!, 'messages'), {
        userId: profile.uid,
        username: profile.username,
        text: reaction ? '' : newMessage,
        createdAt: serverTimestamp(),
        reaction: reaction
      });
      setNewMessage('');
      setShowReactions(false);
    } catch (error) {
      console.error("Chat error:", error);
    }
  };

  if (!group) return null;

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col md:flex-row gap-6">
      {/* Sidebar */}
      <div className="w-full md:w-64 flex flex-col gap-4">
        <div className="p-6 rounded-[32px] bg-white/5 border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl">
              {group.emoji}
            </div>
            <div>
              <h1 className="text-xl font-black italic tracking-tighter leading-none">{group.name}</h1>
              <p className="text-[10px] text-gray-500 font-mono mt-1">#{group.inviteCode}</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <TabButton 
              active={activeTab === 'chat'} 
              onClick={() => setActiveTab('chat')} 
              icon={<MessageSquare className="w-4 h-4" />} 
              label="Clan Chat" 
            />
            <TabButton 
              active={activeTab === 'bets'} 
              onClick={() => setActiveTab('bets')} 
              icon={<Hash className="w-4 h-4" />} 
              label="Clan Wetten" 
            />
            <TabButton 
              active={activeTab === 'leaderboard'} 
              onClick={() => setActiveTab('leaderboard')} 
              icon={<Trophy className="w-4 h-4" />} 
              label="Rangliste" 
            />
            <TabButton 
              active={activeTab === 'members'} 
              onClick={() => setActiveTab('members')} 
              icon={<Users className="w-4 h-4" />} 
              label="Mitglieder" 
            />
          </div>

          <div className="mt-6 pt-6 border-t border-white/5 space-y-2">
            {isOwner ? (
              <button 
                onClick={handleDeleteGroup}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black text-red-500 hover:bg-red-500/10 transition-all uppercase tracking-widest"
              >
                <Trash2 className="w-4 h-4" />
                Clan Auflösen
              </button>
            ) : (
              <button 
                onClick={handleLeaveGroup}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-all uppercase tracking-widest"
              >
                <LogOut className="w-4 h-4" />
                Clan Verlassen
              </button>
            )}
          </div>
        </div>

        <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 flex-grow hidden md:block overflow-y-auto">
          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-4">MITGLIEDER</h3>
          <div className="space-y-3">
            {memberProfiles.map((m) => (
              <div key={m.uid} className="flex items-center gap-3 group/user cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-white/5 overflow-hidden border border-white/10">
                  <Avatar avatar={m.avatar} size={32} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-300 group-hover/user:text-white transition-colors">{m.username.toLowerCase()}</span>
                  <span className="text-[8px] text-purple-400 font-black uppercase tracking-widest">{m.rank}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow flex flex-col bg-white/5 border border-white/10 rounded-[40px] overflow-hidden relative shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-20" />
        
        {activeTab === 'chat' && (
          <>
            <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg) => (
                <div key={msg.id} className={cn(
                  "flex flex-col max-w-[85%]",
                  msg.userId === profile.uid ? "ml-auto items-end" : "items-start"
                )}>
                  <span className="text-[10px] font-black text-gray-500 mb-1 uppercase tracking-widest">{msg.username.toLowerCase()}</span>
                  {msg.reaction ? (
                    <motion.div 
                      initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      className="text-5xl filter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                    >
                      {msg.reaction}
                    </motion.div>
                  ) : (
                    <div className={cn(
                      "px-5 py-3 rounded-[24px] text-sm font-medium shadow-lg",
                      msg.userId === profile.uid 
                        ? "bg-purple-600 text-white rounded-tr-none shadow-[0_0_20px_rgba(168,85,247,0.2)]" 
                        : "bg-white/10 text-gray-200 rounded-tl-none border border-white/5"
                    )}>
                      {msg.text}
                    </div>
                  )}
                </div>
              ))}
              <div ref={scrollRef} />
            </div>

            <div className="relative p-4 bg-black/40 backdrop-blur-md border-t border-white/10">
              <AnimatePresence>
                {showReactions && (
                  <motion.div 
                    initial={{ y: 20, opacity: 0, scale: 0.9 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 20, opacity: 0, scale: 0.9 }}
                    className="absolute bottom-full left-4 mb-4 p-3 bg-[#0A0A0A] border border-white/10 rounded-[24px] flex gap-3 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-20"
                  >
                    {ownedEmojis.map(emoji => (
                      <button 
                        key={emoji}
                        onClick={(e) => handleSendMessage(e as any, emoji)}
                        className="text-3xl hover:scale-125 transition-transform p-1 hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                      >
                        {emoji}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={(e) => handleSendMessage(e)} className="flex gap-3 items-center">
                <button 
                  type="button"
                  onClick={() => setShowReactions(!showReactions)}
                  className={cn(
                    "w-12 h-12 rounded-2xl transition-all flex items-center justify-center",
                    showReactions ? "bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]" : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                  )}
                >
                  <Smile className="w-6 h-6" />
                </button>
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Schreib was Toxisches..."
                  className="flex-grow bg-white/5 border border-white/10 rounded-2xl px-6 py-3 text-sm font-bold focus:outline-none focus:border-purple-500 transition-all placeholder:text-gray-600"
                />
                <button className="w-12 h-12 bg-white text-black rounded-2xl hover:scale-110 transition-all active:scale-95 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </>
        )}

        {activeTab === 'bets' && (
          <div className="p-10 space-y-8 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black italic tracking-tighter">CLAN ARENA</h2>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{bets.length} Aktive Wetten</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {bets.map((bet) => (
                <div key={bet.id}>
                  <BetCard bet={bet} profile={profile} />
                </div>
              ))}
              {bets.length === 0 && (
                <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-[40px]">
                  <p className="text-gray-500 font-bold italic">Keine aktiven Wetten in diesem Clan.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="p-10 space-y-8 overflow-y-auto">
            <h2 className="text-3xl font-black italic tracking-tighter">MITGLIEDER ({group.members.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {memberProfiles.map((m) => (
                <div key={m.uid} className="p-5 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between group/member hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 overflow-hidden border border-white/10">
                      <Avatar avatar={m.avatar} size={40} />
                    </div>
                    <div>
                      <p className="font-black italic tracking-tight text-gray-300 group-hover/member:text-white">{m.username.toLowerCase()}</p>
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">{m.rank}</p>
                    </div>
                  </div>
                  {group.creatorId === m.uid && (
                    <span className="text-[10px] font-black text-purple-400 border border-purple-400/30 px-3 py-1 rounded-full bg-purple-500/10 tracking-widest">LEADER</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="p-10 space-y-8 overflow-y-auto">
            <h2 className="text-3xl font-black italic tracking-tighter">CLAN KÖNIGE</h2>
            <div className="space-y-3">
              {leaderboard.map((m, i) => (
                <div key={m.uid} className="p-6 rounded-[32px] bg-white/5 border border-white/10 flex items-center gap-6 hover:bg-white/10 transition-all group/rank">
                  <span className={cn(
                    "text-2xl font-black italic w-10",
                    i === 0 ? "text-yellow-500 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]" : "text-gray-600"
                  )}>#{i + 1}</span>
                  <div className="w-12 h-12 rounded-full bg-white/5 overflow-hidden border border-white/10">
                    <Avatar avatar={m.avatar} size={48} />
                  </div>
                  <div className="flex-grow">
                    <p className="font-black italic text-lg tracking-tight">{m.username.toLowerCase()}</p>
                    <p className="text-[10px] text-purple-400 font-black uppercase tracking-[0.2em]">{m.rank}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black italic">{m.winrate}%</p>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">WINRATE</p>
                  </div>
                  <div className="text-right w-24">
                    <p className="text-xl font-black italic">{m.credits.toLocaleString()}</p>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">CREDITS</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
        active ? "bg-white/10 text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
