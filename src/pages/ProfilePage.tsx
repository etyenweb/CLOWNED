import React, { useState } from 'react';
import { UserProfile, AvatarConfig } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Save, RefreshCcw, Palette, Shirt, User as UserIcon, Sparkles, Glasses, Lock, Users, Clock, ShieldCheck } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import Avatar from '../components/Avatar';
import { useAdmin } from '../context/AdminContext';

import FriendsSection from '../components/FriendsSection';
import BetHistory from '../components/BetHistory';
// ... (rest of the imports)

type Category = 'face' | 'hair' | 'clothing' | 'accessory' | 'effect';
type ProfileTab = 'avatar' | 'social' | 'history';

export default function ProfilePage({ profile }: { profile: UserProfile }) {
  const [avatar, setAvatar] = useState<AvatarConfig>(profile.avatar);
  const [saving, setSaving] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>('face');
  const [activeTab, setActiveTab] = useState<ProfileTab>('avatar');
  const { isAdmin } = useAdmin();
  
  const FALLBACK_ITEMS = {
    hair: [
      { id: 'clean-fade', label: 'Clean Fade', rare: false },
      { id: 'messy-texture', label: 'Messy', rare: false },
      { id: 'short-curly', label: 'Curly', rare: false },
      { id: 'buzz-cut', label: 'Buzz', rare: false },
      { id: 'middle-part', label: 'Middle', rare: false },
    ],
    face: [
      { id: 'neutral', label: 'Neutral', rare: false },
      { id: 'smirk', label: 'Smirk', rare: false },
      { id: 'angry', label: 'Angry', rare: false },
      { id: 'tired', label: 'Tired', rare: false },
    ],
    clothing: [
      { id: 'hoodie-1', label: 'Hoodie', rare: false },
      { id: 'shirt-1', label: 'T-Shirt', rare: false },
      { id: 'jacket-1', label: 'Jacket', rare: false },
    ],
    accessory: [
      { id: 'glasses-1', label: 'Glasses', rare: false },
      { id: 'cap-1', label: 'Cap', rare: false },
      { id: 'none', label: 'None', rare: false },
    ],
    effect: [
      { id: 'none', label: 'None', rare: false },
    ]
  };

  const [items, setItems] = useState<any>(FALLBACK_ITEMS);

  React.useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch("/api/avatar-items");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        
        // Transform data to match expected format
        const formattedData = {
          hair: data.hair?.map((h: any) => ({ id: h.id, label: h.name, rare: h.rarity !== 'COMMON' })) || FALLBACK_ITEMS.hair,
          face: data.face?.map((f: any) => ({ id: f.id, label: f.name, rare: false })) || FALLBACK_ITEMS.face,
          clothing: data.clothing?.map((c: any) => ({ id: c.id, label: c.name, rare: false })) || FALLBACK_ITEMS.clothing,
          accessory: data.accessory?.map((a: any) => ({ id: a.id, label: a.name, rare: false })) || FALLBACK_ITEMS.accessory,
          effect: data.effect?.map((e: any) => ({ id: e.id, label: e.name, rare: false })) || FALLBACK_ITEMS.effect,
        };
        setItems(formattedData);
      } catch (error) {
        console.error("Error fetching avatar items, using fallback:", error);
        setItems(FALLBACK_ITEMS);
      }
    };
    fetchItems();
  }, []);

  const categories: { id: Category; icon: any; label: string }[] = [
    { id: 'face', icon: UserIcon, label: 'Gesicht' },
    { id: 'hair', icon: Palette, label: 'Haare' },
    { id: 'clothing', icon: Shirt, label: 'Kleidung' },
    { id: 'accessory', icon: Glasses, label: 'Extras' },
    { id: 'effect', icon: Sparkles, label: 'Effekte' },
  ];

  const skinTones = ['#FFDBAC', '#F1C27D', '#E0AC69', '#8D5524', '#C68642', '#FF00FF'];
  const hairColors = ['#4B2C20', '#000000', '#D4AF37', '#808080', '#FF0000', '#00FFFF', '#FF00FF'];
  const clothingColors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#000000', '#FFFFFF'];

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), { avatar });
      toast.success("Avatar aktualisiert! Siehst scharf aus, du Clown.");
    } catch (error) {
      toast.error("Fehler beim Speichern des Avatars.");
    } finally {
      setSaving(false);
    }
  };

  const isOwned = (categoryId: Category, itemId: string) => {
    if (itemId === 'none' || itemId === 'neutral') return true;
    const fullId = `${categoryId}-${itemId}`;
    const categoryItems = items[categoryId] || FALLBACK_ITEMS[categoryId] || [];
    const item = categoryItems.find((i: any) => i.id === itemId);
    if (!item?.rare) return true;
    
    // For hair, check ownedHairstyles
    if (categoryId === 'hair') {
      return profile.ownedHairstyles?.includes(itemId) || false;
    }
    
    return profile.ownedItems?.includes(fullId) || false;
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="flex justify-center mb-12">
        <div className="flex bg-white/5 p-2 rounded-[32px] border border-white/10 w-full max-w-lg">
          <button
            onClick={() => setActiveTab('avatar')}
            className={cn(
              "flex-1 flex items-center justify-center py-4 rounded-2xl transition-all gap-2",
              activeTab === 'avatar' ? "bg-white text-black shadow-lg" : "text-gray-500 hover:text-gray-300"
            )}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-tighter">Avatar</span>
          </button>
          <button
            onClick={() => setActiveTab('social')}
            className={cn(
              "flex-1 flex items-center justify-center py-4 rounded-2xl transition-all gap-2",
              activeTab === 'social' ? "bg-white text-black shadow-lg" : "text-gray-500 hover:text-gray-300"
            )}
          >
            <Users className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-tighter">Social</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              "flex-1 flex items-center justify-center py-4 rounded-2xl transition-all gap-2",
              activeTab === 'history' ? "bg-white text-black shadow-lg" : "text-gray-500 hover:text-gray-300"
            )}
          >
            <Clock className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-tighter">History</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'avatar' ? (
          <motion.div
            key="avatar-editor"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col lg:flex-row gap-12"
          >
            {/* Left: Preview */}
            <div className="flex-1 space-y-8">
              <div className="relative aspect-square bg-white/5 rounded-[60px] border border-white/10 flex items-center justify-center overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.1)] group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-50" />
                <Avatar avatar={avatar} size={350} />
                
                <div className="absolute bottom-8 left-8 right-8 flex justify-between items-center">
                  <div className="px-6 py-2 bg-black/60 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl">
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em]">LIVE VORSCHAU</span>
                  </div>
                  <button 
                    onClick={() => setAvatar(profile.avatar)}
                    className="p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all hover:rotate-180 duration-500"
                  >
                    <RefreshCcw className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-8 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="text-3xl font-black italic tracking-tighter flex items-center gap-2">
                      {profile.username}
                      {isAdmin && (
                        <span className="flex items-center gap-1 text-[10px] bg-green-500/20 text-green-400 px-2 py-1 rounded-full border border-green-500/20">
                          <ShieldCheck className="w-3 h-3" /> ADMIN ACTIVATED
                        </span>
                      )}
                    </h1>
                    <p className="text-gray-500 font-mono text-xs mt-1">LEVEL {Math.floor(profile.xp / 1000) + 1} • {profile.rank}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest mb-1">CREDITS</p>
                    <p className="text-2xl font-black italic text-white">{profile.credits.toLocaleString()}</p>
                  </div>
                </div>
                
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full py-5 bg-white text-black font-black text-lg rounded-3xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <Save className="w-6 h-6" />
                  {saving ? 'WIRD GESPEICHERT...' : 'ÄNDERUNGEN SPEICHERN'}
                </button>
              </div>
            </div>

            {/* Right: Editor */}
            <div className="w-full lg:w-[450px] flex flex-col gap-6">
              {/* Category Tabs */}
              <div className="flex bg-white/5 p-2 rounded-[32px] border border-white/10">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      "flex-1 flex flex-col items-center justify-center py-4 rounded-2xl transition-all gap-1",
                      activeCategory === cat.id ? "bg-white/10 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    <cat.icon className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">{cat.label}</span>
                  </button>
                ))}
              </div>

              {/* Selection Grid */}
              <div className="flex-grow p-8 rounded-[40px] bg-white/5 border border-white/10 min-h-[400px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategory}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-8"
                  >
                    <div className="grid grid-cols-3 gap-4">
                      {(items[activeCategory] || FALLBACK_ITEMS[activeCategory] || []).map((item: any) => {
                        const owned = isOwned(activeCategory, item.id);
                        return (
                          <button
                            key={item.id}
                            onClick={() => owned && setAvatar({ ...avatar, [activeCategory]: item.id })}
                            className={cn(
                              "aspect-square rounded-3xl border-2 transition-all flex flex-col items-center justify-center gap-2 relative group",
                              avatar[activeCategory] === item.id 
                                ? "border-purple-500 bg-purple-500/10 shadow-[0_0_20px_rgba(168,85,247,0.2)]" 
                                : "border-transparent bg-white/5 hover:bg-white/10",
                              !owned && "opacity-40 grayscale cursor-not-allowed"
                            )}
                          >
                            {!owned && <Lock className="absolute top-2 right-2 w-3 h-3 text-gray-400" />}
                            <span className="text-xs font-black italic tracking-tighter uppercase">{item.label}</span>
                            {item.rare && <span className="text-[8px] font-black text-yellow-500 uppercase tracking-widest">RARE</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Color Pickers */}
                    {(activeCategory === 'hair' || activeCategory === 'clothing' || activeCategory === 'face') && (
                      <div className="space-y-6 pt-6 border-t border-white/5">
                        {activeCategory === 'face' && (
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">HAUTFARBE</p>
                            <div className="flex flex-wrap gap-3">
                              {skinTones.map(color => (
                                <button
                                  key={color}
                                  onClick={() => setAvatar({ ...avatar, skin: color, colors: { ...avatar.colors, skin: color } })}
                                  className={cn(
                                    "w-10 h-10 rounded-full border-2 transition-all",
                                    avatar.skin === color ? "border-white scale-110 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"
                                  )}
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        {activeCategory === 'hair' && avatar.hair !== 'none' && (
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">HAARFARBE</p>
                            <div className="flex flex-wrap gap-3">
                              {hairColors.map(color => (
                                <button
                                  key={color}
                                  onClick={() => setAvatar({ ...avatar, colors: { ...avatar.colors, hair: color } })}
                                  className={cn(
                                    "w-10 h-10 rounded-full border-2 transition-all",
                                    avatar.colors.hair === color ? "border-white scale-110 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"
                                  )}
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        {activeCategory === 'clothing' && (
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">KLEIDUNGSFARBE</p>
                            <div className="flex flex-wrap gap-3">
                              {clothingColors.map(color => (
                                <button
                                  key={color}
                                  onClick={() => setAvatar({ ...avatar, colors: { ...avatar.colors, clothing: color } })}
                                  className={cn(
                                    "w-10 h-10 rounded-full border-2 transition-all",
                                    avatar.colors.clothing === color ? "border-white scale-110 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"
                                  )}
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ) : activeTab === 'social' ? (
          <motion.div
            key="social-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <FriendsSection profile={profile} />
          </motion.div>
        ) : (
          <motion.div
            key="history-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <BetHistory profile={profile} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
