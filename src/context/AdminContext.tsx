import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

interface AdminContextType {
  isAdmin: boolean;
  checkAdminStatus: () => Promise<void>;
  loginAdmin: (password: string, uid: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  boostCredits: (amount: number) => Promise<boolean>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminStatus = async () => {
    try {
      const response = await fetch('/api/admin/check');
      const data = await response.json();
      setIsAdmin(data.isAdmin);
    } catch (error) {
      console.error("Error checking admin status:", error);
      setIsAdmin(false);
    }
  };

  const loginAdmin = async (password: string, uid: string) => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, uid }),
      });
      const data = await response.json();
      if (data.success) {
        setIsAdmin(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error logging in as admin:", error);
      return false;
    }
  };

  const logoutAdmin = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      setIsAdmin(false);
    } catch (error) {
      console.error("Error logging out as admin:", error);
    }
  };

  const boostCredits = async (amount: number) => {
    try {
      const response = await fetch('/api/admin/boost-credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to boost credits');
      }
      
      return data.success;
    } catch (error) {
      console.error("Error boosting credits:", error);
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
      return false;
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  return (
    <AdminContext.Provider value={{ isAdmin, checkAdminStatus, loginAdmin, logoutAdmin, boostCredits }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within an AdminProvider');
  return context;
};
