/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from './types';
import { Toaster } from 'sonner';
import { AdminProvider } from './context/AdminContext';

// Pages (to be created)
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import GroupsPage from './pages/GroupsPage';
import GroupPage from './pages/GroupPage';
import ShopPage from './pages/ShopPage';
import Navbar from './components/Navbar';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (doc) => {
        if (doc.exists()) {
          setProfile(doc.data() as UserProfile);
        }
        setLoading(false);
      }, (error) => {
        console.error("Profile sync error:", error);
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <AdminProvider>
      <Router>
        <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-purple-500/30">
          <Toaster position="top-center" theme="dark" />
          {profile && <Navbar profile={profile} />}
          <main className={profile ? "pt-16 pb-20 px-4 max-w-7xl mx-auto" : ""}>
            <Routes>
              <Route path="/" element={profile ? <Navigate to="/dashboard" /> : <LandingPage />} />
              <Route path="/dashboard" element={profile ? <Dashboard profile={profile} /> : <Navigate to="/" />} />
              <Route path="/profile" element={profile ? <ProfilePage profile={profile} /> : <Navigate to="/" />} />
              <Route path="/groups/list" element={profile ? <GroupsPage profile={profile} /> : <Navigate to="/" />} />
              <Route path="/groups/:groupId" element={profile ? <GroupPage profile={profile} /> : <Navigate to="/" />} />
              <Route path="/shop" element={profile ? <ShopPage profile={profile} /> : <Navigate to="/" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AdminProvider>
  );
}
