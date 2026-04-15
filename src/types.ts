export type Rank = 'NPC' | 'Clown' | 'Random' | 'Player' | 'Bet King' | 'Oracle' | 'All-In Legend';

export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface Hairstyle {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  unlockCriteria: {
    type: 'WIN' | 'XP' | 'SPIN' | 'SHOP';
    value?: number;
  };
  imageUrl: string; // Placeholder for now
}

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  avatar: AvatarConfig;
  credits: number;
  originalCredits?: number | null;
  isAdminCreditActive?: boolean;
  xp: number;
  winrate: number;
  totalBets: number;
  wonBets: number;
  groups: string[]; // Group IDs
  friends: string[]; // User UIDs
  lastSpin: string | null; // ISO date
  lastBetAt: string | null; // ISO date
  rank: Rank;
  ownedReactions: string[]; // IDs of owned reaction packs or individual reactions
  ownedItems: string[]; // IDs of owned avatar parts
  ownedHairstyles: string[]; // IDs of owned hairstyles
  createdAt: string;
}

export interface AvatarConfig {
  face: string;
  hair: string;
  skin: string;
  clothing: string;
  accessory: string;
  effect: string;
  colors: {
    hair: string;
    clothing: string;
    skin: string;
  };
}

export interface Group {
  id: string;
  name: string;
  description: string;
  emoji: string;
  creatorId: string;
  inviteCode: string;
  members: string[]; // User UIDs
  admins: string[]; // User UIDs
  maxMembers: number; // 0 for unlimited
  status: 'ACTIVE' | 'ARCHIVED' | 'DELETED';
  createdAt: string;
}

export type BetType = 'BET' | 'VOTE';
export type BetStatus = 'ACTIVE' | 'CLOSED' | 'RESOLVED' | 'CANCELLED';

export interface BetOption {
  id: string;
  text: string;
  votes: number;
  totalCredits: number;
}

export interface Bet {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  creatorUsername?: string;
  groupId: string | null;
  type: BetType;
  status: BetStatus;
  options: BetOption[];
  endTime: string; // ISO date
  createdAt: string;
  resultOptionId: string | null;
  participants: string[]; // User UIDs
  reactions?: { [emoji: string]: number }; // Reaction counts
}

export interface UserBet {
  id: string;
  betId: string;
  userId: string;
  optionId: string;
  amount: number; // 0 for VOTE mode
  multiplier: number;
  payout: number;
  status: 'PENDING' | 'WON' | 'LOST';
  createdAt: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'CREDITS' | 'XP';
  type: 'CLOTHING' | 'ACCESSORY' | 'EFFECT' | 'TITLE' | 'REACTION_PACK' | 'HAIR';
  imageUrl: string;
  reactions?: string[]; // Emojis or codes for reactions in the pack
}

export interface Gift {
  id: string;
  fromId: string;
  toId: string;
  itemId: string | null;
  credits: number;
  message: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  groupId: string;
  userId: string;
  username: string;
  text: string;
  reaction: string | null;
  createdAt: string;
}

export interface FriendRequest {
  id: string;
  fromId: string;
  fromUsername: string;
  toId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
}

export interface PrivateMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
  read: boolean;
}
