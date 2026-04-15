import React, { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { auth } from '../firebase';
import { toast } from 'sonner';

interface AdminLoginModalProps {
  onClose: () => void;
}

export default function AdminLoginModal({ onClose }: AdminLoginModalProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { loginAdmin } = useAdmin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      toast.error("You must be logged in to activate admin mode.");
      return;
    }
    const success = await loginAdmin(password, auth.currentUser.uid);
    if (success) {
      toast.success("Admin activated!");
      onClose();
    } else {
      toast.error("Invalid password.");
    }
  };

  return (
    <div className="admin-overlay">
      <div className="admin-modal border border-white/10 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white">
          <X className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-black italic mb-6">Admin Access</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Admin Password"
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black italic py-4 rounded-2xl transition-all">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
