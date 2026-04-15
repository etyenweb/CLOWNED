import React, { useState, useEffect } from 'react';
import { UserProfile, FriendRequest, PrivateMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Users, UserPlus, MessageSquare, X, Check, Search, Send, Trash2 } from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, deleteDoc, serverTimestamp, getDocs, arrayUnion, arrayRemove, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import Avatar from './Avatar';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface FriendsSectionProps {
  profile: UserProfile;
}

export default function FriendsSection({ profile }: FriendsSectionProps) {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'search'>('friends');
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<PrivateMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // Listen for friend requests
  useEffect(() => {
    const q = query(
      collection(db, 'friendRequests'),
      where('toId', '==', profile.uid),
      where('status', '==', 'PENDING')
    );
    return onSnapshot(q, (snapshot) => {
      setRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FriendRequest)));
    });
  }, [profile.uid]);

  // Listen for friends profiles
  useEffect(() => {
    if (profile.friends && profile.friends.length > 0) {
      const q = query(collection(db, 'users'), where('uid', 'in', profile.friends.slice(0, 10)));
      return onSnapshot(q, (snapshot) => {
        setFriends(snapshot.docs.map(doc => doc.data() as UserProfile));
      });
    } else {
      setFriends([]);
    }
  }, [profile.friends]);

  // Listen for private messages if a friend is selected
  useEffect(() => {
    if (!selectedFriend) return;

    const q = query(
      collection(db, 'privateMessages'),
      where('senderId', 'in', [profile.uid, selectedFriend.uid]),
      where('receiverId', 'in', [profile.uid, selectedFriend.uid]),
      orderBy('createdAt', 'asc'),
      limit(50)
    );

    return onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PrivateMessage)));
    });
  }, [profile.uid, selectedFriend]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const q = query(
        collection(db, 'users'),
        where('username', '>=', searchQuery),
        where('username', '<=', searchQuery + '\uf8ff'),
        limit(10)
      );
      const snapshot = await getDocs(q);
      setSearchResults(snapshot.docs
        .map(doc => doc.data() as UserProfile)
        .filter(u => u.uid !== profile.uid)
      );
    } catch (error) {
      toast.error("Suche fehlgeschlagen.");
    } finally {
      setSearching(false);
    }
  };

  const sendFriendRequest = async (targetUser: UserProfile) => {
    try {
      // Check if already friends
      if (profile.friends?.includes(targetUser.uid)) {
        toast.error("Ihr seid bereits befreundet.");
        return;
      }

      // Check if request already exists
      const q = query(
        collection(db, 'friendRequests'),
        where('fromId', '==', profile.uid),
        where('toId', '==', targetUser.uid),
        where('status', '==', 'PENDING')
      );
      const existing = await getDocs(q);
      if (!existing.empty) {
        toast.error("Anfrage bereits gesendet.");
        return;
      }

      await addDoc(collection(db, 'friendRequests'), {
        fromId: profile.uid,
        fromUsername: profile.username,
        toId: targetUser.uid,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      });
      toast.success(`Anfrage an ${targetUser.username.toLowerCase()} gesendet!`);
    } catch (error) {
      toast.error("Fehler beim Senden der Anfrage.");
    }
  };

  const acceptRequest = async (request: FriendRequest) => {
    try {
      const batch: any[] = [];
      
      // Add to both users' friends lists
      await updateDoc(doc(db, 'users', profile.uid), {
        friends: arrayUnion(request.fromId)
      });
      await updateDoc(doc(db, 'users', request.fromId), {
        friends: arrayUnion(profile.uid)
      });

      // Update request status
      await updateDoc(doc(db, 'friendRequests', request.id), {
        status: 'ACCEPTED'
      });

      toast.success("Freundschaftsanfrage angenommen!");
    } catch (error) {
      toast.error("Fehler beim Annehmen der Anfrage.");
    }
  };

  const rejectRequest = async (request: FriendRequest) => {
    try {
      await updateDoc(doc(db, 'friendRequests', request.id), {
        status: 'REJECTED'
      });
      toast.success("Anfrage abgelehnt.");
    } catch (error) {
      toast.error("Fehler beim Ablehnen der Anfrage.");
    }
  };

  const removeFriend = async (friendId: string) => {
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        friends: arrayRemove(friendId)
      });
      await updateDoc(doc(db, 'users', friendId), {
        friends: arrayRemove(profile.uid)
      });
      toast.success("Freund entfernt.");
      if (selectedFriend?.uid === friendId) setSelectedFriend(null);
    } catch (error) {
      toast.error("Fehler beim Entfernen des Freundes.");
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedFriend) return;
    try {
      await addDoc(collection(db, 'privateMessages'), {
        senderId: profile.uid,
        receiverId: selectedFriend.uid,
        text: newMessage,
        createdAt: new Date().toISOString(),
        read: false
      });
      setNewMessage('');
    } catch (error) {
      toast.error("Nachricht konnte nicht gesendet werden.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex bg-white/5 p-2 rounded-[32px] border border-white/10">
        <button
          onClick={() => setActiveTab('friends')}
          className={cn(
            "flex-1 flex items-center justify-center py-4 rounded-2xl transition-all gap-2",
            activeTab === 'friends' ? "bg-white/10 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
          )}
        >
          <Users className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-tighter">Freunde</span>
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={cn(
            "flex-1 flex items-center justify-center py-4 rounded-2xl transition-all gap-2 relative",
            activeTab === 'requests' ? "bg-white/10 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
          )}
        >
          <UserPlus className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-tighter">Anfragen</span>
          {requests.length > 0 && (
            <span className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
              {requests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={cn(
            "flex-1 flex items-center justify-center py-4 rounded-2xl transition-all gap-2",
            activeTab === 'search' ? "bg-white/10 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
          )}
        >
          <Search className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-tighter">Suchen</span>
        </button>
      </div>

      <div className="min-h-[500px]">
        <AnimatePresence mode="wait">
          {activeTab === 'friends' && (
            <motion.div
              key="friends"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {friends.length === 0 ? (
                <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-[40px]">
                  <p className="text-gray-500 font-bold italic">Du hast noch keine Freunde. Such dir welche!</p>
                </div>
              ) : (
                friends.map(friend => (
                  <div
                    key={friend.uid}
                    className="p-6 rounded-[32px] bg-white/5 border border-white/10 flex items-center justify-between group hover:border-purple-500/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden">
                        <Avatar avatar={friend.avatar} size={40} />
                      </div>
                      <div>
                        <h3 className="font-black italic tracking-tight">{friend.username.toLowerCase()}</h3>
                        <p className="text-[10px] text-gray-500 font-mono uppercase">{friend.rank}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedFriend(friend)}
                        className="p-3 bg-white/5 hover:bg-purple-500/20 rounded-xl border border-white/10 text-purple-400 transition-all"
                      >
                        <MessageSquare className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => removeFriend(friend.uid)}
                        className="p-3 bg-white/5 hover:bg-red-500/20 rounded-xl border border-white/10 text-red-400 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'requests' && (
            <motion.div
              key="requests"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {requests.length === 0 ? (
                <div className="py-20 text-center border border-dashed border-white/10 rounded-[40px]">
                  <p className="text-gray-500 font-bold italic">Keine ausstehenden Anfragen.</p>
                </div>
              ) : (
                requests.map(req => (
                  <div
                    key={req.id}
                    className="p-6 rounded-[32px] bg-white/5 border border-white/10 flex items-center justify-between"
                  >
                    <div>
                      <h3 className="font-black italic tracking-tight">{req.fromUsername.toLowerCase()}</h3>
                      <p className="text-[10px] text-gray-500 uppercase tracking-widest">Möchte dein Freund sein</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptRequest(req)}
                        className="p-3 bg-green-500/20 hover:bg-green-500/30 rounded-xl border border-green-500/30 text-green-400 transition-all"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => rejectRequest(req)}
                        className="p-3 bg-red-500/20 hover:bg-red-500/30 rounded-xl border border-red-500/30 text-red-400 transition-all"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Username suchen..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  disabled={searching}
                  className="px-8 bg-white text-black font-black rounded-2xl hover:scale-105 transition-all disabled:opacity-50"
                >
                  {searching ? '...' : 'SUCHEN'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map(user => (
                  <div
                    key={user.uid}
                    className="p-6 rounded-[32px] bg-white/5 border border-white/10 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden">
                        <Avatar avatar={user.avatar} size={40} />
                      </div>
                      <div>
                        <h3 className="font-black italic tracking-tight">{user.username.toLowerCase()}</h3>
                        <p className="text-[10px] text-gray-500 font-mono uppercase">{user.rank}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => sendFriendRequest(user)}
                      disabled={profile.friends?.includes(user.uid)}
                      className={cn(
                        "p-3 rounded-xl border transition-all",
                        profile.friends?.includes(user.uid)
                          ? "bg-green-500/20 border-green-500/30 text-green-400 cursor-default"
                          : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                      )}
                    >
                      {profile.friends?.includes(user.uid) ? <Check className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                    </button>
                  </div>
                ))}
                {searchResults.length === 0 && searchQuery && !searching && (
                  <div className="col-span-full py-10 text-center">
                    <p className="text-gray-500 italic">Keine Clowns mit diesem Namen gefunden.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Chat Modal */}
      <AnimatePresence>
        {selectedFriend && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-2xl h-[700px] bg-[#0a0a0a] border border-white/10 rounded-[48px] overflow-hidden flex flex-col shadow-2xl"
            >
              {/* Header */}
              <div className="p-8 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden">
                    <Avatar avatar={selectedFriend.avatar} size={40} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black italic tracking-tighter">{selectedFriend.username.toLowerCase()}</h2>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">ONLINE</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedFriend(null)}
                  className="p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                {messages.map((msg, i) => {
                  const isMe = msg.senderId === profile.uid;
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col max-w-[80%]",
                        isMe ? "ml-auto items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "px-6 py-4 rounded-[24px] text-sm font-medium",
                          isMe 
                            ? "bg-white text-black rounded-tr-none" 
                            : "bg-white/5 border border-white/10 text-white rounded-tl-none"
                        )}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[8px] font-black text-gray-600 uppercase mt-2 px-2">
                        {format(new Date(msg.createdAt), 'HH:mm', { locale: de })}
                      </span>
                    </div>
                  );
                })}
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                    <MessageSquare className="w-12 h-12" />
                    <p className="font-black italic">Schreib dem Clown was...</p>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-8 bg-white/5 border-t border-white/10">
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Nachricht schreiben..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-purple-500/50 transition-all"
                  />
                  <button
                    onClick={sendMessage}
                    className="p-4 bg-white text-black rounded-2xl hover:scale-105 transition-all"
                  >
                    <Send className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
