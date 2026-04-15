import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { HAIRSTYLES } from '../constants/hairstyles';
import { AVATAR_OPTIONS } from '../constants/avatarOptions';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { Lock, Unlock, User, Shirt, Glasses, Sparkles, Scissors } from 'lucide-react';

interface AvatarCustomizerProps {
  profile: UserProfile;
}

type Category = 'hair' | 'face' | 'clothing' | 'accessory' | 'effect';

const FALLBACK_ITEMS = {
  hair: HAIRSTYLES.map(h => ({ id: h.id, name: h.name })),
  face: AVATAR_OPTIONS.face,
  clothing: AVATAR_OPTIONS.clothing,
  accessory: AVATAR_OPTIONS.accessory,
  effect: AVATAR_OPTIONS.effect
};

export default function AvatarCustomizer({ profile }: AvatarCustomizerProps) {
  const [activeCategory, setActiveCategory] = useState<Category>('hair');
  const [items, setItems] = useState<any>(FALLBACK_ITEMS);

  useEffect(() => {
    console.log("Avatar component mounted");
    const fetchItems = async (retry = true) => {
      try {
        const response = await fetch("/api/avatar-items");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        console.log("Fetched avatar items:", data);
        setItems(data);
      } catch (error) {
        console.error("Error fetching avatar items:", error);
        if (retry) {
          console.log("Retrying fetch...");
          fetchItems(false);
        } else {
          console.log("Using fallback items");
          setItems(FALLBACK_ITEMS);
        }
      }
    };
    fetchItems();
  }, []);

  useEffect(() => {
    console.log("State updated:", items);
    console.log("Active category:", activeCategory);
    console.log("Rendered array length:", items[activeCategory]?.length || 0);
  }, [items, activeCategory]);

  const handleSelect = async (category: Category, id: string) => {
    try {
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        [`avatar.${category}`]: id
      });
      toast.success(`Avatar updated!`);
    } catch (error) {
      toast.error("Failed to save avatar.");
    }
  };

  const renderOptions = () => {
    const renderItems = items[activeCategory] || FALLBACK_ITEMS[activeCategory] || [];
    
    if (renderItems.length === 0) return <p className="text-gray-500">No items available</p>;

    return renderItems.map((option: any) => {
      const isSelected = profile.avatar[activeCategory as keyof typeof profile.avatar] === option.id;
      const isOwned = activeCategory === 'hair' 
        ? (profile.ownedHairstyles?.includes(option.id) || HAIRSTYLES.find(h => h.id === option.id)?.rarity === 'COMMON')
        : true;

      return (
        <button
          key={option.id}
          onClick={() => isOwned && handleSelect(activeCategory, option.id)}
          className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${isSelected ? 'border-purple-500 bg-purple-500/20' : 'border-white/10 bg-white/5'} ${!isOwned ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {activeCategory === 'hair' && (isOwned ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />)}
          <span className="font-bold text-sm">{option.name}</span>
        </button>
      );
    });
  };

  const tabs: { id: Category; label: string; icon: React.ReactNode }[] = [
    { id: 'hair', label: 'Hair', icon: <Scissors className="w-5 h-5" /> },
    { id: 'face', label: 'Face', icon: <User className="w-5 h-5" /> },
    { id: 'clothing', label: 'Outfit', icon: <Shirt className="w-5 h-5" /> },
    { id: 'accessory', label: 'Accessory', icon: <Glasses className="w-5 h-5" /> },
    { id: 'effect', label: 'Effect', icon: <Sparkles className="w-5 h-5" /> },
  ];

  return (
    <div className="p-6 bg-[#111] rounded-3xl border border-white/10">
      <h2 className="text-2xl font-black italic mb-6">Avatar Editor</h2>
      
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${activeCategory === tab.id ? 'bg-purple-600 text-white' : 'bg-white/5 hover:bg-white/10'}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {renderOptions()}
      </div>
    </div>
  );
}
