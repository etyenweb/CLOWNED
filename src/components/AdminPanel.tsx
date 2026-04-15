import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, Users, Trash2, RefreshCw, AlertTriangle } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const { logoutAdmin, boostCredits } = useAdmin();
  const [creditAmount, setCreditAmount] = useState(10000);
  const [isRemoving, setIsRemoving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleBoost = async () => {
    setIsBoosting(true);
    const success = await boostCredits(creditAmount);
    setIsBoosting(false);
    if (success) {
      toast.success("Credits boosted!");
    } else {
      toast.error("Failed to boost credits.");
    }
  };

  const handleRemoveAdmin = async () => {
    setIsRemoving(true);
    await logoutAdmin();
    onClose();
  };

  return ReactDOM.createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="admin-overlay"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="admin-modal border border-purple-500/50 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.3)]"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white">
            <X className="w-6 h-6" />
          </button>
          
          <h2 className="text-3xl font-black italic mb-8 text-purple-500 tracking-tighter">ADMIN DASHBOARD</h2>
          
          {!showConfirm ? (
            <div className="space-y-6">
              <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                <h3 className="text-sm font-black italic mb-4 uppercase tracking-wider text-gray-400">Grant Credits to Self</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(Number(e.target.value))}
                    max={100000}
                    className="w-full bg-black border border-white/10 rounded-xl p-3 text-white focus:border-purple-500 outline-none"
                  />
                  <button 
                    onClick={handleBoost} 
                    disabled={isBoosting}
                    className="bg-purple-600 hover:bg-purple-500 text-white font-black italic px-4 py-3 rounded-xl transition-all disabled:opacity-50"
                  >
                    {isBoosting ? '...' : 'Boost'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => toast.info('Ban User triggered')} className="bg-white/5 p-4 rounded-2xl hover:bg-white/10 flex flex-col items-center gap-2 text-xs font-bold">
                  <Users className="text-red-500 w-5 h-5" /> Ban User
                </button>
                <button onClick={() => toast.info('Delete Bet triggered')} className="bg-white/5 p-4 rounded-2xl hover:bg-white/10 flex flex-col items-center gap-2 text-xs font-bold">
                  <Trash2 className="text-red-500 w-5 h-5" /> Delete Bet
                </button>
              </div>
              
              <button onClick={() => toast.info('Reset System triggered')} className="w-full bg-red-900/20 p-4 rounded-2xl hover:bg-red-900/40 flex items-center justify-center gap-3 border border-red-900/50 text-xs font-bold text-red-500">
                <RefreshCw className="w-4 h-4" /> Reset System
              </button>

              <div className="pt-4 border-t border-white/10">
                <button onClick={() => setShowConfirm(true)} className="w-full bg-red-600 hover:bg-red-500 text-white font-black italic py-4 rounded-2xl transition-all">
                  Remove Admin
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6 py-4">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
              <h3 className="text-xl font-black italic">Disable Admin Mode?</h3>
              <p className="text-gray-400 text-sm">This will restore your credits and remove all admin privileges.</p>
              <div className="flex gap-4">
                <button onClick={() => setShowConfirm(false)} className="flex-1 bg-white/10 py-3 rounded-xl font-bold">Cancel</button>
                <button 
                  onClick={handleRemoveAdmin} 
                  disabled={isRemoving}
                  className="flex-1 bg-red-600 py-3 rounded-xl font-black italic disabled:opacity-50"
                >
                  {isRemoving ? 'Disabling...' : 'Confirm'}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
