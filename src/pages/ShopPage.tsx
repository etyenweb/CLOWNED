import React, { useState, useEffect } from 'react';
import { UserProfile, ShopItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Zap, Star, Sparkles, X, AlertTriangle, Palette } from 'lucide-react';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { useAdmin } from '../context/AdminContext';

import Avatar from '../components/Avatar';
import { AvatarConfig } from '../types';

export default function ShopPage({ profile }: { profile: UserProfile }) {
  const { isAdmin, boostCredits } = useAdmin();
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [boostAmount, setBoostAmount] = useState(10000);
  const [isBoosting, setIsBoosting] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<Record<string, number>>({});

  const getPreviewAvatar = (item: ShopItem): AvatarConfig => {
    const base: AvatarConfig = {
      face: 'neutral',
      hair: 'none',
      skin: '#FFDBAC',
      clothing: 'shirt-1',
      accessory: 'none',
      effect: 'none',
      colors: {
        hair: '#4B2C20',
        clothing: '#3B82F6',
        skin: '#FFDBAC'
      }
    };

    if (item.id.startsWith('face-')) base.face = item.id.replace('face-', '');
    if (item.type === 'HAIR') base.hair = item.id;
    if (item.type === 'CLOTHING') base.clothing = item.id.replace('clothing-', '');
    if (item.type === 'ACCESSORY') base.accessory = item.id.replace('accessory-', '');
    if (item.type === 'EFFECT') base.effect = item.id.replace('effect-', '');
    
    // Special cases for IDs that don't follow the prefix pattern
    if (item.id === 'king-crown') base.hair = 'king-crown';
    if (item.id === 'electric-spikes') base.hair = 'electric-spikes';
    if (item.id === 'neon-flame') base.hair = 'neon-flame';
    if (item.id === 'void-hair') base.hair = 'void-hair';

    return base;
  };

  const nextPreview = (itemId: string, max: number) => {
    setPreviewIndex(prev => ({
      ...prev,
      [itemId]: ((prev[itemId] || 0) + 1) % max
    }));
  };

  const getPreviewContent = (item: ShopItem, index: number) => {
    // Logic to return different preview content based on index
    // 0: Default Icon, 1: Avatar Preview
    if (index === 0) {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          {item.type === 'ACCESSORY' && <Star className="w-16 h-16 text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.4)]" />}
          {item.type === 'CLOTHING' && <ShoppingBag className="w-16 h-16 text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.4)]" />}
          {item.type === 'TITLE' && <Sparkles className="w-16 h-16 text-purple-500 drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]" />}
          {item.type === 'HAIR' && <Palette className="w-16 h-16 text-pink-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.4)]" />}
          {item.type === 'EFFECT' && <Zap className="w-16 h-16 text-cyan-500 drop-shadow-[0_0_15px_rgba(6,182,212,0.4)]" />}
          {item.type === 'REACTION_PACK' && (
            <div className="flex flex-wrap gap-2 justify-center px-4">
              {item.reactions?.map(r => <span key={r} className="text-3xl">{r}</span>)}
            </div>
          )}
        </div>
      );
    }
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <Avatar avatar={getPreviewAvatar(item)} size={140} />
      </div>
    );
  };

  const [items] = useState<ShopItem[]>([
    { id: 'face-clown', name: 'Clown Gesicht', description: 'Werde zum Meme.', price: 500, currency: 'CREDITS', type: 'EFFECT', imageUrl: '' },
    { id: 'effect-neon-glow', name: 'Neon Aura', description: 'Leuchte wie ein Gott.', price: 5000, currency: 'CREDITS', type: 'EFFECT', imageUrl: '' },
    { id: 'effect-glitch', name: 'Glitch Effekt', description: 'Cyberpunk Vibes.', price: 4000, currency: 'CREDITS', type: 'EFFECT', imageUrl: '' },
    { id: 'clothing-clown-1', name: 'Clown Outfit', description: 'Vollständiges Clown-Set.', price: 3000, currency: 'CREDITS', type: 'CLOTHING', imageUrl: '' },
    { id: 'clothing-streetwear-1', name: 'Streetwear', description: 'Hypebeast Style.', price: 2500, currency: 'CREDITS', type: 'CLOTHING', imageUrl: '' },
    { id: 'king-crown', name: 'King Crown Hair', description: 'Integrated golden crown element.', price: 5000, currency: 'CREDITS', type: 'HAIR', imageUrl: '' },
    { id: 'electric-spikes', name: 'Electro Spikes', description: 'Sharp spikes, electric blue/purple glow.', price: 15000, currency: 'CREDITS', type: 'HAIR', imageUrl: '' },
    { id: 'neon-flame', name: 'Neon Flame Hair', description: 'Upward flame shape, warm gradient.', price: 15000, currency: 'CREDITS', type: 'HAIR', imageUrl: '' },
    { id: 'void-hair', name: 'Void Hair', description: 'Dark gradient mass, purple energy core.', price: 50000, currency: 'CREDITS', type: 'HAIR', imageUrl: '' },
    { 
      id: 'toxic-pack-1', 
      name: 'Toxic Pack v1', 
      description: 'Die Essentials für jeden echten Hater.', 
      price: 1500, 
      currency: 'CREDITS', 
      type: 'REACTION_PACK', 
      imageUrl: '',
      reactions: ['💀', '🤡', '👎', '🤫']
    },
    { 
      id: 'toxic-pack-2', 
      name: 'Ultra Toxic Pack', 
      description: 'Wenn "L Skill Issue" nicht mehr reicht.', 
      price: 3000, 
      currency: 'CREDITS', 
      type: 'REACTION_PACK', 
      imageUrl: '',
      reactions: ['🤡', '🤣', '💩', '🤮', '🥱']
    },
  ]);

  const handleBuy = async (item: ShopItem) => {
    const balance = item.currency === 'CREDITS' ? profile.credits : profile.xp;
    if (balance < item.price) {
      toast.error("Du bist zu pleite dafür, du Clown.");
      return;
    }

    let isAlreadyOwned = false;
    if (item.type === 'REACTION_PACK') {
      isAlreadyOwned = (profile.ownedReactions || []).includes(item.id);
    } else if (item.type === 'HAIR') {
      isAlreadyOwned = (profile.ownedHairstyles || []).includes(item.id);
    } else {
      isAlreadyOwned = profile.ownedItems?.includes(item.id) || false;
    }

    if (isAlreadyOwned) {
      toast.error("Das besitzt du schon, du Clown.");
      return;
    }

    try {
      const userRef = doc(db, 'users', profile.uid);
      const updates: any = {
        [item.currency === 'CREDITS' ? 'credits' : 'xp']: increment(-item.price)
      };

      if (item.type === 'REACTION_PACK') {
        updates.ownedReactions = [...(profile.ownedReactions || []), item.id];
      } else if (item.type === 'HAIR') {
        updates.ownedHairstyles = [...(profile.ownedHairstyles || []), item.id];
      } else {
        updates.ownedItems = [...(profile.ownedItems || []), item.id];
      }

      await updateDoc(userRef, updates);
      toast.success(`${item.name} gekauft! Viel Spaß beim Flexen.`);
    } catch (error) {
      toast.error("Kauf fehlgeschlagen.");
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowBoostModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleBoost = async () => {
    setIsBoosting(true);
    const success = await boostCredits(boostAmount);
    setIsBoosting(false);
    if (success) {
      toast.success("Credits boosted!");
      setShowBoostModal(false);
    } else {
      toast.error("Failed to boost credits.");
    }
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black italic tracking-tighter">DER SCHWARZMARKT</h1>
          <p className="text-gray-500 text-lg">Gib deine hart verdienten Gewinne aus.</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-3 bg-white/5 rounded-3xl border border-white/10 flex items-center gap-3 shadow-[0_0_20px_rgba(234,179,8,0.1)]">
            <span className="text-lg font-black">{profile.credits.toLocaleString()}</span>
            <div className="w-4 h-4 bg-yellow-500 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
          </div>
          <div className="px-6 py-3 bg-white/5 rounded-3xl border border-white/10 flex items-center gap-3 shadow-[0_0_20px_rgba(168,85,247,0.1)]">
            <span className="text-lg font-black">{profile.xp.toLocaleString()}</span>
            <div className="w-4 h-4 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {isAdmin && (
          <motion.div
            whileHover={{ y: -10 }}
            className="p-8 rounded-[48px] bg-purple-900/20 border border-purple-500/30 flex flex-col group hover:border-purple-500/50 transition-all relative overflow-hidden"
          >
            <h3 className="text-2xl font-black italic tracking-tight mb-2 text-purple-400">Admin Credit Boost</h3>
            <p className="text-gray-400 text-sm mb-8 flex-grow leading-relaxed">Temporärer Credit Boost für Admins.</p>
            <button
              onClick={() => setShowBoostModal(true)}
              className="w-full py-4 bg-purple-600 text-white font-black text-lg rounded-2xl hover:scale-105 active:scale-95 transition-all"
            >
              Boost Credits
            </button>
          </motion.div>
        )}
        {items.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ y: -10 }}
            className="p-8 rounded-[48px] bg-white/5 border border-white/10 flex flex-col group hover:border-purple-500/30 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-0 group-hover:opacity-30 transition-opacity" />
            
            <div 
              className="aspect-square bg-white/5 rounded-[32px] mb-6 flex items-center justify-center relative overflow-hidden group/preview cursor-pointer"
              onClick={() => nextPreview(item.id, item.type === 'REACTION_PACK' || item.type === 'TITLE' ? 1 : 2)}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={previewIndex[item.id] || 0}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {getPreviewContent(item, previewIndex[item.id] || 0)}
                </motion.div>
              </AnimatePresence>

              {/* Small Icon Badge (Persistent) */}
              <div className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                {item.type === 'ACCESSORY' && <Star className="w-4 h-4 text-yellow-500" />}
                {item.type === 'CLOTHING' && <ShoppingBag className="w-4 h-4 text-blue-500" />}
                {item.type === 'TITLE' && <Sparkles className="w-4 h-4 text-purple-500" />}
                {item.type === 'HAIR' && <Palette className="w-4 h-4 text-pink-500" />}
                {item.type === 'EFFECT' && <Zap className="w-4 h-4 text-cyan-500" />}
              </div>
            </div>
            
            <h3 className="text-2xl font-black italic tracking-tight mb-2">{item.name}</h3>
            <p className="text-gray-500 text-sm mb-8 flex-grow leading-relaxed">{item.description}</p>
            
            <button
              onClick={() => handleBuy(item)}
              className="w-full py-4 bg-white text-black font-black text-lg rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
            >
              {item.price.toLocaleString()}
              <div className={cn(
                "w-4 h-4 rounded-full",
                item.currency === 'CREDITS' ? "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]" : "bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
              )} />
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showBoostModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="admin-overlay"
            onClick={() => setShowBoostModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="admin-modal border border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.3)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowBoostModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-xl font-black italic mb-4">Enter credit amount</h3>
              <input
                type="number"
                value={boostAmount}
                onChange={(e) => setBoostAmount(Number(e.target.value))}
                max={100000}
                className="w-full bg-black border border-white/10 rounded-xl p-3 text-white focus:border-purple-500 outline-none mb-6"
              />
              <button 
                onClick={handleBoost} 
                disabled={isBoosting}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black italic py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {isBoosting ? '...' : 'Confirm'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
