import React from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { LogIn, TrendingUp, Users, Trophy } from 'lucide-react';
import { AvatarConfig, UserProfile } from '../types';

export default function LandingPage() {
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        const defaultAvatar: AvatarConfig = {
          face: 'neutral',
          hair: 'short-1',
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

        const newProfile: UserProfile = {
          uid: user.uid,
          username: user.displayName || `User_${Math.floor(Math.random() * 10000)}`,
          email: user.email!,
          avatar: defaultAvatar,
          credits: 1000,
          xp: 0,
          winrate: 0,
          totalBets: 0,
          wonBets: 0,
          groups: [],
          friends: [],
          lastSpin: null,
          lastBetAt: null,
          rank: 'NPC',
          ownedReactions: ['default-pack'],
          ownedItems: ['face-neutral', 'hair-short-1', 'shirt-1'],
          ownedHairstyles: ['clean-fade'],
          createdAt: new Date().toISOString()
        };
        
        await setDoc(doc(db, 'users', user.uid), newProfile);
      }
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050505] overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 text-center px-4"
      >
        <h1 className="text-8xl md:text-[10rem] font-black tracking-tighter mb-4 italic leading-none">
          CLOWN<span className="text-purple-500 drop-shadow-[0_0_20px_rgba(168,85,247,0.5)]">ED</span>
        </h1>
        <p className="text-xl md:text-3xl text-gray-400 max-w-3xl mx-auto mb-16 font-medium">
          Die kompetitive Social-Prediction-Plattform, auf der du auf das echte Leben wettest. 
          Lass dich nicht <span className="text-white font-black">clownen</span>.
        </p>

        <button 
          onClick={handleLogin}
          className="group relative px-10 py-5 bg-white text-black font-black text-xl rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto shadow-[0_0_30px_rgba(255,255,255,0.2)]"
        >
          <LogIn className="w-6 h-6" />
          ARENA BETRETEN
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 opacity-0 group-hover:opacity-10 transition-opacity" />
        </button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-5xl px-4 z-10">
        <FeatureCard 
          icon={<TrendingUp className="w-6 h-6 text-purple-500" />}
          title="Alles Vorhersagen"
          description="Wette auf die Lebensentscheidungen deiner Freunde, Spielergebnisse oder ob die Pizza zu spät kommt."
        />
        <FeatureCard 
          icon={<Users className="w-6 h-6 text-blue-500" />}
          title="Gruppen-Kriege"
          description="Erstelle private Gruppen, erklimme die Rangliste und ziehe deine Freunde auf, wenn sie verlieren."
        />
        <FeatureCard 
          icon={<Trophy className="w-6 h-6 text-pink-500" />}
          title="Rang Aufstieg"
          description="Vom NPC zur All-In Legende. Verdiene XP, schalte Cosmetics frei und flexe mit deiner Winrate."
        />
      </div>
      
      <div className="mt-12 text-gray-500 text-sm font-mono tracking-widest">
        KEIN ECHTES GELD • HOCHGRADIG ADDICTIVE • SKILL ISSUE INKLUSIVE
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}
