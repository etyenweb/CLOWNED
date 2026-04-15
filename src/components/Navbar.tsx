import React, { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UserProfile } from '../types';
import { LayoutDashboard, User, ShoppingBag, Users, LogOut } from 'lucide-react';
import { auth } from '../firebase';
import { cn } from '../lib/utils';
import { useAdmin } from '../context/AdminContext';

import Avatar from './Avatar';
import AdminLoginModal from './AdminLoginModal';
import AdminPanel from './AdminPanel';

export default function Navbar({ profile }: { profile: UserProfile }) {
  const location = useLocation();
  const [clickCount, setClickCount] = useState(0);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const clickTimeout = useRef<NodeJS.Timeout>();
  const { isAdmin } = useAdmin();

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location.pathname === '/dashboard') {
      e.preventDefault();
    }
    
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount === 5) {
      if (isAdmin) {
        setShowAdminPanel(true);
      } else {
        setShowAdminModal(true);
      }
      setClickCount(0);
    }

    clearTimeout(clickTimeout.current);
    clickTimeout.current = setTimeout(() => setClickCount(0), 2000);
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Feed', path: '/dashboard' },
    { icon: Users, label: 'Gruppen', path: '/groups/list' },
    { icon: ShoppingBag, label: 'Shop', path: '/shop' },
    { icon: User, label: 'Profil', path: '/profile' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 h-20 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 z-50 px-6">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
        <Link to="/dashboard" onClick={handleLogoClick} className="text-3xl font-black italic tracking-tighter group">
          CLOWN<span className="text-purple-500 group-hover:text-purple-400 transition-colors drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">ED</span>
        </Link>

        {showAdminModal && <AdminLoginModal onClose={() => setShowAdminModal(false)} />}
        {showAdminPanel && <AdminPanel onClose={() => setShowAdminPanel(false)} />}

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-black italic transition-all flex items-center gap-2 tracking-tighter",
                location.pathname === item.path 
                  ? "bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)] border border-white/10" 
                  : "text-gray-500 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className={cn(
                "w-4 h-4",
                location.pathname === item.path && "text-purple-400 drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]"
              )} />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/10">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-purple-400 tracking-widest uppercase">{profile.rank}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black italic">{profile.credits.toLocaleString()}</span>
                <div className="w-3 h-3 bg-yellow-500 rounded-full shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
              </div>
            </div>
            <Link to="/profile" className="w-10 h-10 rounded-full bg-white/10 border border-white/10 overflow-hidden hover:scale-110 transition-transform">
              <Avatar avatar={profile.avatar} size={40} />
            </Link>
          </div>
          
          <button 
            onClick={() => auth.signOut()}
            className="p-2 rounded-full hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-all"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
