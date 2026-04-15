import React from 'react';
import { AvatarConfig } from '../types';
import { motion } from 'motion/react';
import { useAdmin } from '../context/AdminContext';

interface AvatarProps {
  avatar: AvatarConfig;
  className?: string;
  size?: number;
}

export default function Avatar({ avatar, className, size = 200 }: AvatarProps) {
  const { face, hair, skin, clothing, accessory, effect, colors } = avatar;
  const { isAdmin } = useAdmin();

  return (
    <div className={className} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl">
        {/* Effects - Background Layer */}
        {effect === 'shadow-aura' && (
          <motion.circle
            cx="50" cy="50" r="45"
            fill="rgba(0,0,0,0.5)"
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
        )}
        {effect === 'neon-glow' && (
          <circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke="rgba(168,85,247,0.4)"
            strokeWidth="4"
            className="blur-md"
          />
        )}

        {/* Body & Clothing */}
        <g>
          {/* Base Body Shape */}
          <path d="M30 70 Q50 65 70 70 L75 95 Q50 100 25 95 Z" fill={skin} />
          
          {/* Clothing Layer */}
          {clothing === 'shirt-1' && (
            <g>
              <path d="M30 70 Q50 65 70 70 L75 95 Q50 100 25 95 Z" fill={colors.clothing} />
              <path d="M35 70 Q50 75 65 70" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="3" />
              <path d="M30 70 L25 95 M70 70 L75 95" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
            </g>
          )}
          {clothing === 'hoodie-1' && (
            <g>
              {/* Oversized Body */}
              <path d="M25 68 Q50 60 75 68 L80 95 Q50 100 20 95 Z" fill={colors.clothing} />
              {/* Hood Shadow/Layer */}
              <path d="M30 68 Q50 80 70 68 Q50 72 30 68" fill="rgba(0,0,0,0.2)" />
              {/* Drawstrings */}
              <path d="M45 75 L45 85 M55 75 L55 85" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" />
              {/* Front Pocket */}
              <path d="M35 85 Q50 82 65 85 L60 95 Q50 98 40 95 Z" fill="rgba(0,0,0,0.05)" stroke="rgba(0,0,0,0.1)" strokeWidth="1" />
              {/* Arm Folds */}
              <path d="M28 75 Q32 85 25 90 M72 75 Q68 85 75 90" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
            </g>
          )}
          {clothing === 'jacket-1' && (
            <g>
              {/* Inner Shirt */}
              <path d="M40 70 Q50 65 60 70 L60 95 Q50 100 40 95 Z" fill="#222" />
              {/* Jacket Body */}
              <path d="M30 70 Q40 68 45 75 L45 95 Q35 98 25 95 Z" fill={colors.clothing} />
              <path d="M70 70 Q60 68 55 75 L55 95 Q65 98 75 95 Z" fill={colors.clothing} />
              {/* Collar */}
              <path d="M30 70 L45 75 L40 70 Z M70 70 L55 75 L60 70 Z" fill="rgba(0,0,0,0.2)" />
              {/* Zipper */}
              <path d="M45 75 L45 95 M55 75 L55 95" stroke="silver" strokeWidth="1.5" strokeDasharray="2,2" />
            </g>
          )}
          {clothing === 'streetwear-1' && (
            <g>
              <path d="M28 68 Q50 63 72 68 L78 95 Q50 100 22 95 Z" fill={colors.clothing} />
              <rect x="40" y="75" width="20" height="15" fill="white" opacity="0.2" rx="2" />
              <text x="50" y="85" fontSize="6" textAnchor="middle" fill="white" fontWeight="bold">CLWN</text>
              <path d="M28 68 L22 95 M72 68 L78 95" stroke="rgba(0,0,0,0.2)" strokeWidth="3" />
            </g>
          )}
          {clothing === 'clown-1' && (
            <g>
              <path d="M30 70 Q50 65 70 70 L75 95 Q50 100 25 95 Z" fill="#ff00ff" />
              <circle cx="40" cy="80" r="3" fill="yellow" />
              <circle cx="50" cy="85" r="3" fill="cyan" />
              <circle cx="60" cy="80" r="3" fill="red" />
              {/* Ruffles */}
              <path d="M30 70 Q35 65 40 70 Q45 65 50 70 Q55 65 60 70 Q65 65 70 70" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* Head */}
        <circle cx="50" cy="40" r="25" fill={skin} />
        {/* Subtle head shading */}
        <circle cx="50" cy="40" r="25" fill="url(#head-shade)" opacity="0.3" />

        <defs>
          <radialGradient id="head-shade" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="white" stopOpacity="0.5" />
            <stop offset="100%" stopColor="black" stopOpacity="0.5" />
          </radialGradient>
          <linearGradient id="neon-flame-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#ff0055" />
            <stop offset="50%" stopColor="#ff5500" />
            <stop offset="100%" stopColor="#ffaa00" />
          </linearGradient>
          <linearGradient id="void-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#110022" />
            <stop offset="50%" stopColor="#330066" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>
        </defs>

        {/* Face */}
        <g>
          {/* Eyes */}
          {face === 'neutral' && (
            <g fill="#1a1a1a">
              <circle cx="42" cy="38" r="2.5" />
              <circle cx="58" cy="38" r="2.5" />
            </g>
          )}
          {face === 'smirk' && (
            <g>
              <circle cx="42" cy="38" r="2.5" fill="#1a1a1a" />
              <circle cx="58" cy="38" r="2.5" fill="#1a1a1a" />
              <path d="M45 50 Q55 52 60 48" stroke="#1a1a1a" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
          )}
          {face === 'clown' && (
            <g>
              <circle cx="42" cy="38" r="4" fill="white" stroke="red" strokeWidth="1" />
              <circle cx="58" cy="38" r="4" fill="white" stroke="red" strokeWidth="1" />
              <circle cx="42" cy="38" r="1.5" fill="black" />
              <circle cx="58" cy="38" r="1.5" fill="black" />
              <circle cx="50" cy="45" r="4" fill="red" />
              <path d="M40 55 Q50 62 60 55" stroke="red" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          )}
          {face === 'angry' && (
            <g fill="#1a1a1a">
              <path d="M38 32 L46 36" stroke="#1a1a1a" strokeWidth="2" />
              <path d="M62 32 L54 36" stroke="#1a1a1a" strokeWidth="2" />
              <circle cx="42" cy="40" r="2.5" />
              <circle cx="58" cy="40" r="2.5" />
              <path d="M45 55 Q50 50 55 55" stroke="#1a1a1a" strokeWidth="2" fill="none" />
            </g>
          )}
          {face === 'dead' && (
            <g stroke="#1a1a1a" strokeWidth="2" fill="none">
              <path d="M39 37 L45 43 M45 37 L39 43" />
              <path d="M55 37 L61 43 M61 37 L55 43" />
              <path d="M40 55 L60 55" />
            </g>
          )}
          {face === 'happy' && (
            <g>
              <path d="M38 38 Q42 34 46 38" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              <path d="M54 38 Q58 34 62 38" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              <path d="M40 50 Q50 60 60 50" fill="#1a1a1a" />
            </g>
          )}
          {face === 'neutral' && (
            <path d="M45 52 L55 52" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" />
          )}
        </g>

        {/* Hair */}
        <g fill={colors.hair}>
          {hair === 'clean-fade' && (
            <g>
              {/* Side Fade */}
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 L75 35 Q50 12 25 35 Z" opacity="0.4" />
              {/* Top Volume */}
              <path d="M25 35 Q25 12 50 10 Q75 12 75 35 Q50 15 25 35" />
              {/* Shading */}
              <path d="M30 35 Q50 18 70 35" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="4" />
            </g>
          )}
          {hair === 'messy-texture' && (
            <g>
              {/* Base Shape */}
              <path d="M22 42 Q20 20 40 12 Q50 5 60 12 Q80 20 78 42 L72 35 Q50 15 28 35 Z" />
              {/* Texture Strands */}
              <path d="M30 22 Q35 15 45 18 M55 18 Q65 15 70 22 M40 12 Q50 8 60 12" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeLinecap="round" />
              <path d="M35 25 Q50 18 65 25" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          {hair === 'middle-part' && (
            <g>
              {/* Left Side */}
              <path d="M22 45 Q25 15 49 15 L50 25 L48 20 Q40 18 30 35 Z" />
              {/* Right Side */}
              <path d="M78 45 Q75 15 51 15 L50 25 L52 20 Q60 18 70 35 Z" />
              {/* Shading/Depth */}
              <path d="M35 20 Q45 18 48 22 M65 20 Q55 18 52 22" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
            </g>
          )}
          {hair === 'short-curly' && (
            <g>
              {/* Base Volume */}
              <path d="M25 40 Q25 12 50 10 Q75 12 75 40 Z" />
              {/* Curl Clusters */}
              <circle cx="32" cy="30" r="6" fill="rgba(0,0,0,0.1)" />
              <circle cx="42" cy="22" r="7" fill="rgba(0,0,0,0.1)" />
              <circle cx="58" cy="22" r="7" fill="rgba(0,0,0,0.1)" />
              <circle cx="68" cy="30" r="6" fill="rgba(0,0,0,0.1)" />
              <circle cx="50" cy="18" r="8" fill="rgba(255,255,255,0.05)" />
              {/* Highlight/Texture */}
              <path d="M30 35 Q35 30 40 32 M60 32 Q65 30 70 35" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
            </g>
          )}
          {hair === 'wavy-flow' && (
            <g>
              {/* Base Flow */}
              <path d="M20 45 Q25 10 50 12 Q70 12 80 40 Q75 50 70 45 Q75 22 50 20 Q30 22 25 40 Z" />
              {/* Wave Highlights */}
              <path d="M30 25 Q50 18 70 28" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" strokeLinecap="round" />
              <path d="M35 32 Q50 25 65 35" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {hair === 'buzz-cut' && (
            <g>
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 Z" opacity="0.8" />
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 Z" fill="url(#head-shade)" opacity="0.5" />
            </g>
          )}
          {hair === 'long-braid' && (
            <g>
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 Z" />
              <path d="M70 35 Q85 50 75 70 Q65 90 70 95" fill="none" stroke={colors.hair} strokeWidth="12" strokeLinecap="round" />
              <path d="M70 35 Q85 50 75 70 Q65 90 70 95" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="12" strokeLinecap="round" strokeDasharray="4 4" />
            </g>
          )}
          {hair === 'high-ponytail' && (
            <g>
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 Z" />
              <path d="M70 20 Q90 10 85 40 Q80 60 75 50" fill="none" stroke={colors.hair} strokeWidth="14" strokeLinecap="round" />
              <circle cx="70" cy="20" r="4" fill="#ff0055" />
            </g>
          )}
          {hair === 'short-punk' && (
            <g>
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 Z" />
              <path d="M30 20 L40 5 L50 15 L60 5 L70 20" fill={colors.hair} stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
            </g>
          )}
          
          {/* Legendary Hairstyles */}
          {hair === 'electric-spikes' && (
            <g>
              <path d="M20 40 L30 10 L40 25 L50 0 L60 25 L70 10 L80 40 Z" fill={colors.hair} />
              <path d="M20 40 L30 10 L40 25 L50 0 L60 25 L70 10 L80 40 Z" fill="none" stroke="#00ffff" strokeWidth="2" className="animate-pulse" />
              <circle cx="50" cy="15" r="20" fill="#00ffff" opacity="0.2" className="blur-md animate-pulse" />
            </g>
          )}
          {hair === 'neon-flame' && (
            <g>
              <path d="M25 40 Q20 20 35 10 Q45 25 50 5 Q55 25 65 10 Q80 20 75 40 Z" fill="url(#neon-flame-grad)" />
              <path d="M25 40 Q20 20 35 10 Q45 25 50 5 Q55 25 65 10 Q80 20 75 40 Z" fill="none" stroke="#ffaa00" strokeWidth="1" className="animate-pulse" />
              <circle cx="50" cy="20" r="25" fill="#ff0055" opacity="0.3" className="blur-lg animate-pulse" />
            </g>
          )}
          {hair === 'king-crown' && (
            <g>
              <path d="M25 40 Q25 15 50 15 Q75 15 75 40 Z" fill={colors.hair} />
              <g transform="translate(0, -5)">
                <path d="M30 20 L35 0 L50 10 L65 0 L70 20 Z" fill="gold" stroke="#b8860b" strokeWidth="1" />
                <circle cx="35" cy="0" r="2" fill="red" />
                <circle cx="50" cy="10" r="2" fill="blue" />
                <circle cx="65" cy="0" r="2" fill="red" />
                <path d="M30 20 L35 0 L50 10 L65 0 L70 20 Z" fill="none" stroke="white" strokeWidth="0.5" opacity="0.5" />
              </g>
              <circle cx="50" cy="10" r="30" fill="gold" opacity="0.1" className="blur-xl animate-pulse" />
            </g>
          )}
          {hair === 'void-hair' && (
            <g>
              <path d="M20 45 Q20 5 50 5 Q80 5 80 45 Q65 25 50 25 Q35 25 20 45 Z" fill="url(#void-grad)" />
              <circle cx="50" cy="20" r="15" fill="#8a2be2" opacity="0.4" className="blur-md animate-pulse" />
              <circle cx="35" cy="15" r="2" fill="white" className="animate-ping" />
              <circle cx="65" cy="15" r="2" fill="white" className="animate-ping" style={{ animationDelay: '0.5s' }} />
              <circle cx="50" cy="5" r="3" fill="#ff00ff" className="animate-pulse" />
            </g>
          )}
        </g>

        {/* Accessories */}
        <g>
          {accessory === 'cap-1' && (
            <g>
              <path d="M25 35 Q50 10 75 35" fill="#333" />
              <path d="M75 35 L90 35 L90 40 L75 40" fill="#333" />
            </g>
          )}
          {accessory === 'glasses-1' && (
            <g stroke="#111" strokeWidth="1" fill="rgba(255,255,255,0.2)">
              <rect x="35" y="35" width="12" height="8" rx="2" />
              <rect x="53" y="35" width="12" height="8" rx="2" />
              <path d="M47 39 L53 39" fill="none" />
            </g>
          )}
          {accessory === 'mask-1' && (
            <path d="M35 45 Q50 60 65 45 L65 55 Q50 65 35 55 Z" fill="#111" />
          )}
          {accessory === 'earrings-1' && (
            <g fill="gold">
              <circle cx="25" cy="45" r="1.5" />
              <circle cx="75" cy="45" r="1.5" />
            </g>
          )}
        </g>

        {/* Special Effects - Top Layer */}
        {effect === 'glitch' && (
          <g opacity="0.5">
            <rect x="20" y="30" width="60" height="2" fill="cyan" />
            <rect x="20" y="50" width="60" height="2" fill="magenta" />
          </g>
        )}
        {effect === 'clowned-aura' && (
          <motion.g
            animate={{ y: [0, -5, 0], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <text x="20" y="20" fontSize="10">🤡</text>
            <text x="70" y="25" fontSize="8">🤡</text>
            <text x="45" y="15" fontSize="6">🤡</text>
          </motion.g>
        )}
        
        {/* Admin Crown */}
        {isAdmin && (
          <g transform="translate(30, 10) scale(0.4)">
            <path d="M0 20 L10 0 L20 20 L30 0 L40 20 L40 40 L0 40 Z" fill="gold" />
            <text x="20" y="35" fontSize="10" textAnchor="middle" fill="black" fontWeight="bold">KING</text>
          </g>
        )}
      </svg>
    </div>
  );
}
