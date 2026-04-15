import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import session from "express-session";
import admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

declare module 'express-session' {
  interface SessionData {
    isAdmin: boolean;
    adminUid: string;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(cors());
  app.use(express.json());
  app.use(session({
    secret: process.env.ADMIN_PASSWORD || 'super-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: process.env.NODE_ENV === 'production' }
  }));

  // Admin login
  app.post("/api/admin/login", (req, res) => {
    const { password, uid } = req.body;
    if (password === process.env.ADMIN_PASSWORD) {
      req.session.isAdmin = true;
      req.session.adminUid = uid;
      res.json({ success: true });
    } else {
      res.status(401).json({ success: false, message: "Invalid password" });
    }
  });

  // Admin boost credits
  app.post("/api/admin/boost-credits", async (req, res) => {
    console.log("Boost credits request, session:", req.session);
    if (!req.session || !req.session.isAdmin) {
      console.log("Unauthorized boost attempt");
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }
    const { amount } = req.body;
    const boostAmount = Math.min(amount, 100000);

    try {
      const userRef = db.collection('users').doc(req.session.adminUid);
      const userDoc = await userRef.get();
      const userData = userDoc.data();

      if (!userData || userData.isAdminCreditActive) return res.status(400).json({ success: false, message: "Already boosted or invalid user" });

      await userRef.update({
        originalCredits: userData.credits,
        credits: (userData.credits || 0) + boostAmount,
        isAdminCreditActive: true
      });
      
      // Log action
      await db.collection('adminLogs').add({
        adminId: req.session.adminUid,
        action: 'BOOST_CREDITS',
        grantedAmount: boostAmount,
        originalCredits: userData.credits,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error in boost-credits:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  // Admin check
  app.get("/api/admin/check", (req, res) => {
    res.json({ isAdmin: req.session.isAdmin || false });
  });

  // Admin logout
  app.post("/api/admin/logout", async (req, res) => {
    if (req.session.isAdmin) {
      try {
        const userRef = db.collection('users').doc(req.session.adminUid);
        const userDoc = await userRef.get();
        const userData = userDoc.data();

        if (userData && userData.isAdminCreditActive) {
          await userRef.update({
            credits: userData.originalCredits,
            originalCredits: null,
            isAdminCreditActive: false
          });
        }
      } catch (error) {
        console.error("Error resetting credits:", error);
      }
    }
    req.session.isAdmin = false;
    req.session.adminUid = '';
    res.json({ success: true });
  });

  // Avatar items
  app.get("/api/avatar-items", (req, res) => {
    res.json({
      hair: [
        { id: 'clean-fade', name: 'Clean Fade', rarity: 'COMMON' },
        { id: 'messy-texture', name: 'Messy Texture', rarity: 'COMMON' },
        { id: 'middle-part', name: 'Middle Part', rarity: 'COMMON' },
        { id: 'short-curly', name: 'Short Curly', rarity: 'COMMON' },
        { id: 'wavy-flow', name: 'Wavy Flow', rarity: 'COMMON' },
        { id: 'buzz-cut', name: 'Buzz Cut', rarity: 'COMMON' },
        { id: 'long-braid', name: 'Long Braid', rarity: 'COMMON' },
        { id: 'high-ponytail', name: 'High Ponytail', rarity: 'COMMON' },
        { id: 'short-punk', name: 'Short Punk', rarity: 'COMMON' },
        { id: 'king-crown', name: 'King Crown Hair', rarity: 'RARE' },
        { id: 'electric-spikes', name: 'Electric Spikes', rarity: 'EPIC' },
        { id: 'neon-flame', name: 'Neon Flame Hair', rarity: 'EPIC' },
        { id: 'void-hair', name: 'Void Hair', rarity: 'LEGENDARY' },
      ],
      face: [
        { id: 'neutral', name: 'Neutral' },
        { id: 'smirk', name: 'Smirk' },
        { id: 'clown', name: 'Clown' },
        { id: 'angry', name: 'Angry' },
        { id: 'dead', name: 'Dead' },
        { id: 'happy', name: 'Happy' },
      ],
      clothing: [
        { id: 'shirt-1', name: 'Basic Shirt' },
        { id: 'hoodie-1', name: 'Hoodie' },
        { id: 'jacket-1', name: 'Jacket' },
        { id: 'streetwear-1', name: 'Streetwear' },
        { id: 'clown-1', name: 'Clown Suit' },
      ],
      accessory: [
        { id: 'none', name: 'None' },
        { id: 'cap-1', name: 'Cap' },
        { id: 'glasses-1', name: 'Glasses' },
        { id: 'mask-1', name: 'Mask' },
        { id: 'earrings-1', name: 'Earrings' },
      ],
      effect: [
        { id: 'none', name: 'None' },
        { id: 'shadow-aura', name: 'Shadow Aura' },
        { id: 'neon-glow', name: 'Neon Glow' },
        { id: 'glitch', name: 'Glitch' },
        { id: 'clowned-aura', name: 'Clowned Aura' },
      ]
    });
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
