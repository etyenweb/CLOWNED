import { Hairstyle } from '../types';

export const HAIRSTYLES: Hairstyle[] = [
  // --- BASE HAIRSTYLE SET (FREE / COMMON) ---
  { id: 'clean-fade', name: 'Clean Fade', description: 'Short sides, smooth gradient fade.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'messy-texture', name: 'Messy Texture', description: 'Medium length, irregular strands.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'middle-part', name: 'Middle Part', description: 'Symmetrical flow, center split.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'short-curly', name: 'Short Curly', description: 'Compact rounded curls.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'wavy-flow', name: 'Wavy Flow', description: 'Medium-long, smooth wave curves.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'buzz-cut', name: 'Buzz Cut', description: 'Very short, visible head shape.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'long-braid', name: 'Long Braid', description: 'Elegant long braided hair.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'high-ponytail', name: 'High Ponytail', description: 'Sleek high ponytail.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },
  { id: 'short-punk', name: 'Short Punk', description: 'Edgy short punk cut.', rarity: 'COMMON', unlockCriteria: { type: 'XP', value: 0 }, imageUrl: '' },

  // --- SHOP HAIRSTYLES ---
  { id: 'king-crown', name: 'King Crown Hair', description: 'Integrated golden crown element.', rarity: 'RARE', unlockCriteria: { type: 'SHOP', value: 5000 }, imageUrl: '' },
  { id: 'electric-spikes', name: 'Electro Spikes', description: 'Sharp spikes, electric blue/purple glow.', rarity: 'EPIC', unlockCriteria: { type: 'SHOP', value: 15000 }, imageUrl: '' },
  { id: 'neon-flame', name: 'Neon Flame Hair', description: 'Upward flame shape, warm gradient.', rarity: 'EPIC', unlockCriteria: { type: 'SHOP', value: 15000 }, imageUrl: '' },
  { id: 'void-hair', name: 'Void Hair', description: 'Dark gradient mass, purple energy core.', rarity: 'LEGENDARY', unlockCriteria: { type: 'SHOP', value: 50000 }, imageUrl: '' },
];
