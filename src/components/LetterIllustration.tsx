import React from 'react';

interface LetterIllustrationProps {
  letter: string;
  size?: number;
  className?: string;
  animated?: boolean;
}

/**
 * 26 cohesive 3D-shaded storybook SVG illustrations (Apple to Zebra).
 * Uses soft radial gradients, specular highlights, and rounded toy-clay silhouettes
 * so every letter page and the A–Z chart feels crisp on screen and at 300dpi PDF print.
 */
export const LetterIllustration: React.FC<LetterIllustrationProps> = ({
  letter,
  size = 96,
  className = '',
  animated = false,
}) => {
  const key = letter.toUpperCase();
  const id = `ill-${key}`;
  const animClass = animated ? 'animate-float-gentle' : '';

  const renderArtwork = () => {
    switch (key) {
      case 'A': // Glossy 3D Apple
        return (
          <>
            <defs>
              <radialGradient id={`${id}-body`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FF7A90" />
                <stop offset="65%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#9F1239" />
              </radialGradient>
              <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6EE7B7" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="26" ry="5" fill="#0F172A" opacity="0.12" />
            <path d="M50 24 C50 14, 58 10, 62 12" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M52 21 C60 8, 78 10, 74 26 C64 30, 56 27, 52 21Z" fill={`url(#${id}-leaf)`} />
            <path d="M50 28 C30 22, 16 38, 19 59 C22 79, 36 88, 50 83 C64 88, 78 79, 81 59 C84 38, 70 22, 50 28Z" fill={`url(#${id}-body)`} />
            <ellipse cx="33" cy="43" rx="7" ry="12" transform="rotate(-18 33 43)" fill="#FFFFFF" opacity="0.34" />
            <circle cx="42" cy="54" r="3" fill="#1E293B" />
            <circle cx="58" cy="54" r="3" fill="#1E293B" />
            <circle cx="43" cy="53" r="1" fill="#FFFFFF" />
            <circle cx="59" cy="53" r="1" fill="#FFFFFF" />
            <path d="M44 62 Q50 68 56 62" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <circle cx="35" cy="60" r="3.5" fill="#FDA4AF" opacity="0.7" />
            <circle cx="65" cy="60" r="3.5" fill="#FDA4AF" opacity="0.7" />
          </>
        );

      case 'B': // 3D Toy Beach Ball
        return (
          <>
            <defs>
              <radialGradient id={`${id}-shine`} cx="35%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.22" />
              </radialGradient>
              <clipPath id={`${id}-clip`}><circle cx="50" cy="48" r="34" /></clipPath>
            </defs>
            <ellipse cx="50" cy="89" rx="24" ry="5" fill="#0F172A" opacity="0.12" />
            <g clipPath={`url(#${id}-clip)`}>
              <circle cx="50" cy="48" r="34" fill="#3B82F6" />
              <path d="M50 14 L50 82 C26 78, 16 58, 16 48 C16 30, 32 14, 50 14Z" fill="#F59E0B" />
              <path d="M50 14 C72 18, 70 46, 50 48 C30 50, 28 78, 50 82 C70 80, 84 66, 84 48 C84 28, 70 14, 50 14Z" fill="#EF4444" />
              <path d="M50 48 C66 44, 84 48, 84 62 C84 78, 66 84, 50 82 C50 66, 50 56, 50 48Z" fill="#10B981" />
              <circle cx="50" cy="48" r="10" fill="#FFFFFF" />
            </g>
            <circle cx="50" cy="48" r="34" fill={`url(#${id}-shine)`} />
            <ellipse cx="36" cy="31" rx="9" ry="5" transform="rotate(-30 36 31)" fill="#FFFFFF" opacity="0.55" />
          </>
        );

      case 'C': // Cute 3D Cat
        return (
          <>
            <defs>
              <radialGradient id={`${id}-fur`} cx="40%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="100%" stopColor="#D97706" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="28" ry="5" fill="#0F172A" opacity="0.12" />
            <polygon points="22,42 20,16 42,28" fill={`url(#${id}-fur)`} stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="78,42 80,16 58,28" fill={`url(#${id}-fur)`} stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="26,38 25,22 38,30" fill="#FDE68A" />
            <polygon points="74,38 75,22 62,30" fill="#FDE68A" />
            <ellipse cx="50" cy="54" rx="32" ry="29" fill={`url(#${id}-fur)`} />
            <ellipse cx="50" cy="65" rx="18" ry="12" fill="#FEF3C7" opacity="0.85" />
            <circle cx="38" cy="49" r="4.2" fill="#1E293B" />
            <circle cx="62" cy="49" r="4.2" fill="#1E293B" />
            <circle cx="39.5" cy="47.5" r="1.4" fill="#FFFFFF" />
            <circle cx="63.5" cy="47.5" r="1.4" fill="#FFFFFF" />
            <path d="M46 57 L54 57 L50 62 Z" fill="#F43F5E" />
            <path d="M42 65 Q46 70 50 65 Q54 70 58 65" stroke="#1E293B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <line x1="18" y1="58" x2="32" y2="59" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
            <line x1="18" y1="65" x2="32" y2="63" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
            <line x1="82" y1="58" x2="68" y2="59" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
            <line x1="82" y1="65" x2="68" y2="63" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'D': // Cute 3D Puppy Dog
        return (
          <>
            <defs>
              <radialGradient id={`${id}-fur`} cx="45%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#D6A47E" />
                <stop offset="100%" stopColor="#925A34" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="28" ry="5" fill="#0F172A" opacity="0.12" />
            <ellipse cx="20" cy="52" rx="11" ry="24" transform="rotate(14 20 52)" fill="#6B3E1F" />
            <ellipse cx="80" cy="52" rx="11" ry="24" transform="rotate(-14 80 52)" fill="#6B3E1F" />
            <ellipse cx="50" cy="52" rx="29" ry="30" fill={`url(#${id}-fur)`} />
            <ellipse cx="50" cy="64" rx="18" ry="15" fill="#FEF3C7" />
            <circle cx="38" cy="46" r="4" fill="#1E293B" />
            <circle cx="62" cy="46" r="4" fill="#1E293B" />
            <circle cx="39" cy="44.5" r="1.4" fill="#FFFFFF" />
            <circle cx="63" cy="44.5" r="1.4" fill="#FFFFFF" />
            <ellipse cx="50" cy="57" rx="7" ry="5" fill="#1E293B" />
            <ellipse cx="48" cy="55.5" rx="2" ry="1" fill="#FFFFFF" opacity="0.6" />
            <path d="M50 62 L50 66 Q45 73 40 67" stroke="#1E293B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M50 66 Q55 73 60 67" stroke="#1E293B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M46 69 C46 77, 54 77, 54 69Z" fill="#FB7185" />
          </>
        );

      case 'E': // Friendly 3D Elephant
        return (
          <>
            <defs>
              <radialGradient id={`${id}-skin`} cx="45%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#C4B5FD" />
                <stop offset="100%" stopColor="#6D28D9" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="29" ry="5" fill="#0F172A" opacity="0.12" />
            <ellipse cx="21" cy="50" rx="16" ry="22" fill="#8B5CF6" />
            <ellipse cx="22" cy="50" rx="10" ry="15" fill="#DDD6FE" />
            <ellipse cx="79" cy="50" rx="16" ry="22" fill="#8B5CF6" />
            <ellipse cx="78" cy="50" rx="10" ry="15" fill="#DDD6FE" />
            <circle cx="50" cy="48" r="25" fill={`url(#${id}-skin)`} />
            <circle cx="40" cy="45" r="3.6" fill="#1E293B" />
            <circle cx="60" cy="45" r="3.6" fill="#1E293B" />
            <circle cx="41" cy="44" r="1.2" fill="#FFFFFF" />
            <circle cx="61" cy="44" r="1.2" fill="#FFFFFF" />
            <path d="M44 54 C44 68, 42 82, 54 83 C62 84, 64 76, 58 75 C54 74, 54 68, 56 54Z" fill="#7C3AED" stroke="#5B21B6" strokeWidth="1" />
            <ellipse cx="32" cy="54" rx="4" ry="2.5" fill="#F9A8D4" opacity="0.7" />
            <ellipse cx="68" cy="54" rx="4" ry="2.5" fill="#F9A8D4" opacity="0.7" />
          </>
        );

      case 'F': // Cute 3D Fish
        return (
          <>
            <defs>
              <radialGradient id={`${id}-body`} cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="70%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#0369A1" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="26" ry="4.5" fill="#0F172A" opacity="0.1" />
            <path d="M72 52 L91 34 C93 48, 93 56, 91 70 Z" fill="#F59E0B" />
            <path d="M42 28 C48 16, 62 18, 62 32 Z" fill="#F59E0B" />
            <ellipse cx="47" cy="52" rx="31" ry="23" fill={`url(#${id}-body)`} />
            <path d="M52 30 C56 44, 56 60, 52 74" stroke="#E0F2FE" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M62 34 C65 46, 65 58, 62 70" stroke="#E0F2FE" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
            <circle cx="32" cy="48" r="6" fill="#FFFFFF" />
            <circle cx="31" cy="48" r="3" fill="#1E293B" />
            <circle cx="30" cy="46.5" r="1" fill="#FFFFFF" />
            <path d="M18 55 Q23 60 28 56" stroke="#0C4A6E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <circle cx="14" cy="36" r="4" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="1" />
            <circle cx="20" cy="24" r="3" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="1" />
          </>
        );

      case 'G': // Cheerful 3D Giraffe
        return (
          <>
            <defs>
              <linearGradient id={`${id}-neck`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#CA8A04" />
              </linearGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="22" ry="4.5" fill="#0F172A" opacity="0.12" />
            <rect x="42" y="48" width="16" height="38" rx="6" fill={`url(#${id}-neck)`} />
            <line x1="42" y1="12" x2="44" y2="26" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
            <line x1="58" y1="12" x2="56" y2="26" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
            <circle cx="42" cy="11" r="4" fill="#92400E" />
            <circle cx="58" cy="11" r="4" fill="#92400E" />
            <ellipse cx="29" cy="33" rx="9" ry="5" transform="rotate(-24 29 33)" fill="#EAB308" />
            <ellipse cx="71" cy="33" rx="9" ry="5" transform="rotate(24 71 33)" fill="#EAB308" />
            <ellipse cx="50" cy="38" rx="21" ry="18" fill={`url(#${id}-neck)`} />
            <ellipse cx="50" cy="46" rx="13" ry="9" fill="#FEF9C3" />
            <circle cx="42" cy="35" r="3" fill="#1E293B" />
            <circle cx="58" cy="35" r="3" fill="#1E293B" />
            <circle cx="46" cy="45" r="1.8" fill="#78350F" />
            <circle cx="54" cy="45" r="1.8" fill="#78350F" />
            <circle cx="47" cy="64" r="3.5" fill="#92400E" opacity="0.65" />
            <circle cx="53" cy="76" r="3" fill="#92400E" opacity="0.65" />
          </>
        );

      case 'H': // Cozy 3D House
        return (
          <>
            <defs>
              <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#C2410C" />
              </linearGradient>
              <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF7ED" />
                <stop offset="100%" stopColor="#FED7AA" />
              </linearGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="32" ry="5" fill="#0F172A" opacity="0.12" />
            <rect x="65" y="18" width="10" height="22" rx="2" fill="#9A3412" />
            <rect x="22" y="44" width="56" height="42" rx="5" fill={`url(#${id}-wall)`} />
            <polygon points="12,48 50,15 88,48" fill={`url(#${id}-roof)`} stroke="#9A3412" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="42" y="60" width="16" height="26" rx="8" fill="#0284C7" />
            <circle cx="54" cy="74" r="2" fill="#FDE047" />
            <rect x="28" y="54" width="10" height="10" rx="2" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="62" y="54" width="10" height="10" rx="2" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case 'I': // 3D Ice Cream Cone
        return (
          <>
            <defs>
              <radialGradient id={`${id}-scoop`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FBCFE8" />
                <stop offset="100%" stopColor="#DB2777" />
              </radialGradient>
              <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="18" ry="4" fill="#0F172A" opacity="0.12" />
            <polygon points="32,48 68,48 50,87" fill={`url(#${id}-cone)`} />
            <line x1="38" y1="56" x2="56" y2="74" stroke="#92400E" strokeWidth="1.5" opacity="0.4" />
            <line x1="62" y1="56" x2="44" y2="74" stroke="#92400E" strokeWidth="1.5" opacity="0.4" />
            <circle cx="50" cy="36" r="21" fill={`url(#${id}-scoop)`} />
            <circle cx="36" cy="44" r="9" fill="#EC4899" />
            <circle cx="64" cy="44" r="9" fill="#EC4899" />
            <circle cx="50" cy="46" r="10" fill="#F472B6" />
            <circle cx="50" cy="14" r="6" fill="#E11D48" />
            <path d="M52 10 Q56 4 62 6" stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <ellipse cx="42" cy="28" rx="6" ry="3.5" transform="rotate(-28 42 28)" fill="#FFFFFF" opacity="0.5" />
          </>
        );

      case 'J': // 3D Orange Juice Box / Cup
        return (
          <>
            <defs>
              <linearGradient id={`${id}-cup`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="100%" stopColor="#0891B2" />
              </linearGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="22" ry="4.5" fill="#0F172A" opacity="0.12" />
            <path d="M56 34 L62 12 L75 16" stroke="#F43F5E" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="30,36 70,36 64,84 36,84" fill={`url(#${id}-cup)`} />
            <polygon points="34,48 66,48 62,80 38,80" fill="#FDBA74" />
            <ellipse cx="50" cy="36" rx="20" ry="6" fill="#CFFAFE" />
            <circle cx="32" cy="34" r="10" fill="#F97316" />
            <circle cx="32" cy="34" r="7" fill="#FFEDD5" />
            <circle cx="32" cy="34" r="5" fill="#FB923C" />
            <ellipse cx="43" cy="60" rx="3" ry="12" fill="#FFFFFF" opacity="0.35" />
          </>
        );

      case 'K': // 3D Kite
        return (
          <>
            <ellipse cx="50" cy="89" rx="18" ry="4" fill="#0F172A" opacity="0.08" />
            <path d="M50 68 C58 78, 36 82, 48 92" stroke="#0F766E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <polygon points="50,10 22,42 50,72" fill="#14B8A6" />
            <polygon points="50,10 78,42 50,72" fill="#0D9488" />
            <polygon points="50,10 22,42 50,42" fill="#FDE047" />
            <polygon points="50,42 78,42 50,72" fill="#FB7185" />
            <line x1="50" y1="10" x2="50" y2="72" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
            <line x1="22" y1="42" x2="78" y2="42" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
            <polygon points="44,82 54,78 52,88" fill="#F59E0B" />
          </>
        );

      case 'L': // 3D Smiling Lion
        return (
          <>
            <defs>
              <radialGradient id={`${id}-mane`} cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="28" ry="5" fill="#0F172A" opacity="0.12" />
            <circle cx="50" cy="49" r="34" fill={`url(#${id}-mane)`} />
            <circle cx="30" cy="28" r="8" fill="#F59E0B" />
            <circle cx="70" cy="28" r="8" fill="#F59E0B" />
            <circle cx="50" cy="51" r="22" fill="#FDE68A" />
            <circle cx="42" cy="47" r="3.4" fill="#1E293B" />
            <circle cx="58" cy="47" r="3.4" fill="#1E293B" />
            <path d="M46 54 L54 54 L50 59 Z" fill="#92400E" />
            <path d="M43 62 Q50 67 57 62" stroke="#78350F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        );

      case 'M': // 3D Monkey
        return (
          <>
            <ellipse cx="50" cy="89" rx="26" ry="5" fill="#0F172A" opacity="0.12" />
            <circle cx="20" cy="46" r="11" fill="#78350F" />
            <circle cx="20" cy="46" r="6" fill="#FDE68A" />
            <circle cx="80" cy="46" r="11" fill="#78350F" />
            <circle cx="80" cy="46" r="6" fill="#FDE68A" />
            <circle cx="50" cy="50" r="28" fill="#92400E" />
            <ellipse cx="50" cy="58" rx="21" ry="16" fill="#FDE68A" />
            <ellipse cx="42" cy="44" rx="10" ry="9" fill="#FDE68A" />
            <ellipse cx="58" cy="44" rx="10" ry="9" fill="#FDE68A" />
            <circle cx="42" cy="45" r="3.6" fill="#1E293B" />
            <circle cx="58" cy="45" r="3.6" fill="#1E293B" />
            <circle cx="43" cy="43.5" r="1.2" fill="#FFFFFF" />
            <circle cx="59" cy="43.5" r="1.2" fill="#FFFFFF" />
            <path d="M40 60 Q50 70 60 60" stroke="#78350F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        );

      case 'N': // 3D Bird Nest with Eggs
        return (
          <>
            <ellipse cx="50" cy="89" rx="30" ry="5" fill="#0F172A" opacity="0.12" />
            <ellipse cx="38" cy="46" rx="10" ry="13" transform="rotate(-12 38 46)" fill="#7DD3FC" />
            <ellipse cx="62" cy="46" rx="10" ry="13" transform="rotate(12 62 46)" fill="#BAE6FD" />
            <ellipse cx="50" cy="42" rx="10" ry="14" fill="#FDE68A" />
            <ellipse cx="50" cy="60" rx="34" ry="19" fill="#92400E" />
            <ellipse cx="50" cy="54" rx="29" ry="10" fill="#B45309" />
            <path d="M22 62 Q50 76 78 62" stroke="#D97706" strokeWidth="3" fill="none" />
            <path d="M26 70 Q50 82 74 70" stroke="#78350F" strokeWidth="3" fill="none" />
            <path d="M68 48 L82 40" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="82" cy="36" rx="7" ry="4" transform="rotate(-30 82 36)" fill="#22C55E" />
          </>
        );

      case 'O': // 3D Juicy Orange
        return (
          <>
            <defs>
              <radialGradient id={`${id}-body`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FDBA74" />
                <stop offset="60%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#C2410C" />
              </radialGradient>
            </defs>
            <ellipse cx="50" cy="89" rx="26" ry="5" fill="#0F172A" opacity="0.12" />
            <path d="M50 22 C54 12, 70 10, 68 24 C58 26, 52 24, 50 22Z" fill="#16A34A" />
            <circle cx="50" cy="52" r="32" fill={`url(#${id}-body)`} />
            <ellipse cx="36" cy="37" rx="8" ry="12" transform="rotate(-28 36 37)" fill="#FFFFFF" opacity="0.3" />
            <circle cx="40" cy="52" r="3" fill="#1E293B" />
            <circle cx="60" cy="52" r="3" fill="#1E293B" />
            <path d="M44 61 Q50 67 56 61" stroke="#1E293B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        );

      case 'P': // Cute 3D Penguin
        return (
          <>
            <ellipse cx="50" cy="89" rx="24" ry="5" fill="#0F172A" opacity="0.12" />
            <ellipse cx="36" cy="83" rx="9" ry="5" fill="#F59E0B" />
            <ellipse cx="64" cy="83" rx="9" ry="5" fill="#F59E0B" />
            <ellipse cx="22" cy="54" rx="8" ry="20" transform="rotate(20 22 54)" fill="#1E293B" />
            <ellipse cx="78" cy="54" rx="8" ry="20" transform="rotate(-20 78 54)" fill="#1E293B" />
            <ellipse cx="50" cy="50" rx="27" ry="34" fill="#1E3A8A" />
            <ellipse cx="50" cy="56" rx="19" ry="25" fill="#FFFFFF" />
            <circle cx="41" cy="40" r="3.6" fill="#1E293B" />
            <circle cx="59" cy="40" r="3.6" fill="#1E293B" />
            <circle cx="42" cy="39" r="1.2" fill="#FFFFFF" />
            <circle cx="60" cy="39" r="1.2" fill="#FFFFFF" />
            <polygon points="44,46 56,46 50,55" fill="#F59E0B" />
          </>
        );

      case 'Q': // 3D Queen Crown
        return (
          <>
            <defs>
              <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            <ellipse cx="50" cy="86" rx="28" ry="5" fill="#0F172A" opacity="0.12" />
            <path d="M18 72 L14 30 L34 48 L50 22 L66 48 L86 30 L82 72 Z" fill={`url(#${id}-gold)`} stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="18" y="68" width="64" height="10" rx="4" fill="#B45309" />
            <circle cx="50" cy="20" r="5" fill="#E11D48" />
            <circle cx="14" cy="28" r="4.5" fill="#3B82F6" />
            <circle cx="86" cy="28" r="4.5" fill="#3B82F6" />
            <circle cx="50" cy="56" r="6" fill="#E11D48" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="32" cy="58" r="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="68" cy="58" r="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
          </>
        );

      case 'R': // Cute 3D Rabbit
        return (
          <>
            <ellipse cx="50" cy="89" rx="25" ry="5" fill="#0F172A" opacity="0.12" />
            <ellipse cx="36" cy="28" rx="9" ry="22" transform="rotate(-10 36 28)" fill="#E2E8F0" />
            <ellipse cx="36" cy="28" rx="5" ry="15" transform="rotate(-10 36 28)" fill="#FDA4AF" />
            <ellipse cx="64" cy="28" rx="9" ry="22" transform="rotate(10 64 28)" fill="#E2E8F0" />
            <ellipse cx="64" cy="28" rx="5" ry="15" transform="rotate(10 64 28)" fill="#FDA4AF" />
            <circle cx="50" cy="58" r="26" fill="#F1F5F9" />
            <circle cx="40" cy="54" r="3.4" fill="#1E293B" />
            <circle cx="60" cy="54" r="3.4" fill="#1E293B" />
            <circle cx="50" cy="61" r="4" fill="#FB7185" />
            <path d="M44 67 Q50 72 56 67" stroke="#334155" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="32" cy="63" r="4" fill="#FECDD3" opacity="0.8" />
            <circle cx="68" cy="63" r="4" fill="#FECDD3" opacity="0.8" />
          </>
        );

      case 'S': // 3D Smiling Sun
        return (
          <>
            <defs>
              <radialGradient id={`${id}-core`} cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </radialGradient>
            </defs>
            <g stroke="#FBBF24" strokeWidth="6" strokeLinecap="round">
              <line x1="50" y1="8" x2="50" y2="18" />
              <line x1="50" y1="82" x2="50" y2="92" />
              <line x1="8" y1="50" x2="18" y2="50" />
              <line x1="82" y1="50" x2="92" y2="50" />
              <line x1="20" y1="20" x2="27" y2="27" />
              <line x1="73" y1="73" x2="80" y2="80" />
              <line x1="80" y1="20" x2="73" y2="27" />
              <line x1="27" y1="73" x2="20" y2="80" />
            </g>
            <circle cx="50" cy="50" r="26" fill={`url(#${id}-core)`} />
            <circle cx="41" cy="46" r="3.4" fill="#78350F" />
            <circle cx="59" cy="46" r="3.4" fill="#78350F" />
            <path d="M41 56 Q50 65 59 56" stroke="#78350F" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <circle cx="34" cy="53" r="3.5" fill="#FB923C" opacity="0.55" />
            <circle cx="66" cy="53" r="3.5" fill="#FB923C" opacity="0.55" />
          </>
        );

      case 'T': // Cute 3D Train Engine
        return (
          <>
            <ellipse cx="50" cy="87" rx="34" ry="4.5" fill="#0F172A" opacity="0.12" />
            <circle cx="28" cy="24" r="6" fill="#E2E8F0" />
            <circle cx="40" cy="18" r="5" fill="#CBD5E1" />
            <rect x="22" y="34" width="12" height="22" rx="3" fill="#0F766E" />
            <rect x="18" y="50" width="44" height="24" rx="5" fill="#10B981" />
            <rect x="46" y="30" width="32" height="44" rx="5" fill="#E11D48" />
            <rect x="52" y="38" width="20" height="14" rx="3" fill="#BAE6FD" />
            <circle cx="28" cy="76" r="9" fill="#1E293B" />
            <circle cx="28" cy="76" r="4" fill="#FDE047" />
            <circle cx="60" cy="76" r="11" fill="#1E293B" />
            <circle cx="60" cy="76" r="5" fill="#FDE047" />
          </>
        );

      case 'U': // 3D Umbrella
        return (
          <>
            <path d="M50 48 L50 78 C50 86, 38 86, 38 78" stroke="#78350F" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M12 52 C14 24, 86 24, 88 52 C78 46, 68 46, 62 52 C54 46, 46 46, 38 52 C30 46, 22 46, 12 52Z" fill="#4F46E5" />
            <path d="M50 28 C36 30, 32 42, 38 52 C46 46, 54 46, 62 52 C68 42, 64 30, 50 28Z" fill="#818CF8" />
            <circle cx="50" cy="24" r="4" fill="#F59E0B" />
          </>
        );

      case 'V': // 3D Violin
        return (
          <>
            <ellipse cx="50" cy="89" rx="20" ry="4" fill="#0F172A" opacity="0.1" />
            <rect x="46" y="12" width="8" height="36" rx="3" fill="#4C1D95" />
            <circle cx="50" cy="12" r="5" fill="#4C1D95" />
            <ellipse cx="50" cy="48" rx="16" ry="13" fill="#8B5CF6" />
            <ellipse cx="50" cy="68" rx="22" ry="17" fill="#7C3AED" />
            <line x1="48" y1="16" x2="48" y2="76" stroke="#FDE68A" strokeWidth="1.3" />
            <line x1="52" y1="16" x2="52" y2="76" stroke="#FDE68A" strokeWidth="1.3" />
            <rect x="44" y="62" width="12" height="3" rx="1.5" fill="#FDE047" />
            <line x1="20" y1="74" x2="80" y2="34" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
          </>
        );

      case 'W': // 3D Cute Whale
        return (
          <>
            <path d="M40 28 Q35 16 28 20 M44 28 Q50 14 58 18" stroke="#38BDF8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M74 52 C82 36, 94 38, 90 50 C96 56, 86 68, 76 60Z" fill="#0284C7" />
            <path d="M16 58 C14 34, 48 26, 70 42 C82 50, 78 72, 54 74 C32 76, 18 70, 16 58Z" fill="#0EA5E9" />
            <path d="M18 60 C26 70, 56 72, 68 62 C52 60, 32 58, 18 60Z" fill="#E0F2FE" />
            <circle cx="32" cy="52" r="3.4" fill="#0F172A" />
            <circle cx="33" cy="51" r="1.2" fill="#FFFFFF" />
            <path d="M22 61 Q28 65 36 62" stroke="#0369A1" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        );

      case 'X': // 3D Rainbow Xylophone
        return (
          <>
            <rect x="14" y="34" width="72" height="6" rx="3" fill="#78350F" transform="rotate(-6 50 37)" />
            <rect x="14" y="62" width="72" height="6" rx="3" fill="#78350F" transform="rotate(6 50 65)" />
            <rect x="16" y="18" width="12" height="64" rx="5" fill="#E11D48" />
            <rect x="32" y="23" width="12" height="54" rx="5" fill="#F59E0B" />
            <rect x="48" y="28" width="12" height="44" rx="5" fill="#10B981" />
            <rect x="64" y="33" width="12" height="34" rx="5" fill="#3B82F6" />
            <circle cx="22" cy="28" r="2.5" fill="#FFFFFF" />
            <circle cx="22" cy="72" r="2.5" fill="#FFFFFF" />
            <circle cx="38" cy="31" r="2.5" fill="#FFFFFF" />
            <circle cx="38" cy="69" r="2.5" fill="#FFFFFF" />
            <circle cx="54" cy="36" r="2.5" fill="#FFFFFF" />
            <circle cx="54" cy="64" r="2.5" fill="#FFFFFF" />
            <circle cx="70" cy="40" r="2.5" fill="#FFFFFF" />
            <circle cx="70" cy="60" r="2.5" fill="#FFFFFF" />
          </>
        );

      case 'Y': // 3D Yacht Boat
        return (
          <>
            <path d="M12 78 Q28 72 44 78 Q60 84 76 78 Q84 74 90 78" stroke="#38BDF8" strokeWidth="4" fill="none" strokeLinecap="round" />
            <line x1="48" y1="16" x2="48" y2="64" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <polygon points="50,18 82,56 50,56" fill="#0D9488" />
            <polygon points="46,24 22,56 46,56" fill="#F43F5E" />
            <path d="M16 60 L84 60 L72 76 L28 76 Z" fill="#F8FAFC" stroke="#0F766E" strokeWidth="2" strokeLinejoin="round" />
          </>
        );

      case 'Z': // Cute 3D Zebra
      default:
        return (
          <>
            <ellipse cx="50" cy="89" rx="26" ry="5" fill="#0F172A" opacity="0.12" />
            <ellipse cx="32" cy="24" rx="7" ry="12" transform="rotate(-18 32 24)" fill="#1E293B" />
            <ellipse cx="68" cy="24" rx="7" ry="12" transform="rotate(18 68 24)" fill="#1E293B" />
            <ellipse cx="50" cy="52" rx="27" ry="30" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M36 26 L44 36 M50 22 L50 38 M64 26 L56 36" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M25 46 L36 48 M75 46 L64 48" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="50" cy="68" rx="16" ry="11" fill="#334155" />
            <circle cx="40" cy="50" r="3.4" fill="#0F172A" />
            <circle cx="60" cy="50" r="3.4" fill="#0F172A" />
            <circle cx="44" cy="67" r="2" fill="#FFFFFF" opacity="0.7" />
            <circle cx="56" cy="67" r="2" fill="#FFFFFF" opacity="0.7" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`select-none shrink-0 ${animClass} ${className}`}
      aria-label={`Illustration for letter ${key}`}
    >
      {renderArtwork()}
    </svg>
  );
};
