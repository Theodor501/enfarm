import React, { useId } from 'react';
import { AvatarId, OutfitId } from '../types/game';

interface ChibiAvatarProps {
  avatarId: AvatarId;
  outfitId?: OutfitId;
  size?: number;
  holdingSensor?: boolean;
  className?: string;
}

export type RunnerMood = 'running' | 'attack' | 'tired';

interface FullBodyRunnerChibiProps {
  avatarId: AvatarId;
  outfitId?: OutfitId;
  mood?: RunnerMood;
  size?: number;
  className?: string;
}

export const getOutfitPalette = (outfitId: OutfitId) => {
  switch (outfitId) {
    case 'executive_vest':
      return { main: '#1E293B', dark: '#0F172A', accent: '#F59E0B', pants: '#0F172A' };
    case 'field_jacket':
      return { main: '#F59E0B', dark: '#B45309', accent: '#22C55E', pants: '#451A03' };
    case 'agri_armor':
      return { main: '#0D9488', dark: '#115E59', accent: '#34D399', pants: '#134E4A' };
    case 'enfarm_polo':
    default:
      return { main: '#306B1B', dark: '#1E4610', accent: '#4ADE80', pants: '#1E3A2F' };
  }
};

export const renderChibiHead = (
  avatarId: AvatarId,
  skinUrl: string,
  helmetUrl: string,
  hatUrl: string,
  mood: RunnerMood = 'running'
) => {
  const renderEyes = (y = 50) => {
    if (mood === 'tired') {
      return (
        <g>
          {/* Dizzy / Exhausted Eyes */}
          <path d={`M38 ${y - 3} L45 ${y + 3} M45 ${y - 3} L38 ${y + 3}`} stroke="#1F2937" strokeWidth="2.3" strokeLinecap="round" />
          <path d={`M55 ${y - 3} L62 ${y + 3} M62 ${y - 3} L55 ${y + 3}`} stroke="#1F2937" strokeWidth="2.3" strokeLinecap="round" />
          {/* Sweat drops */}
          <path d="M72 42 Q76 48 72 52 Q68 48 72 42 Z" fill="#38BDF8" className="animate-sweat-drop" />
          <path d="M27 45 Q30 50 27 53 Q24 50 27 45 Z" fill="#38BDF8" className="animate-sweat-drop" />
          {/* Wavy tired mouth */}
          <path d="M44 61 Q47 58 50 61 Q53 64 56 61" fill="none" stroke="#5C3A21" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      );
    }
    if (mood === 'attack') {
      return (
        <g>
          {/* Hyped Fierce-Cute Eyes */}
          <ellipse cx="42" cy={y} rx="3.6" ry="4.1" fill="#111827" />
          <ellipse cx="58" cy={y} rx="3.6" ry="4.1" fill="#111827" />
          <circle cx="43.5" cy={y - 1.5} r="1.5" fill="#FDE047" />
          <circle cx="59.5" cy={y - 1.5} r="1.5" fill="#FDE047" />
          <path d="M37 44 L45 46" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M63 44 L55 46" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 59 Q50 66 56 59 Z" fill="#EF4444" stroke="#5C3A21" strokeWidth="1.5" />
        </g>
      );
    }
    return (
      <g>
        <ellipse cx="42" cy={y} rx="3.4" ry="3.8" fill="#111827" />
        <ellipse cx="58" cy={y} rx="3.4" ry="3.8" fill="#111827" />
        <circle cx="43.2" cy={y - 1.5} r="1.3" fill="#FFFFFF" />
        <circle cx="59.2" cy={y - 1.5} r="1.3" fill="#FFFFFF" />
        <path d="M44 59.5 Q50 65 56 59.5" fill="none" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  };

  switch (avatarId) {
    case 'agronomist':
      return (
        <g>
          <circle cx="50" cy="49" r="22" fill={skinUrl} />
          <path d="M29 45 C31 29, 69 29, 71 45 C65 39, 57 37, 50 41 C43 37, 35 39, 29 45 Z" fill="#3D2B1F" />
          <path d="M26 38 C27 19, 73 19, 74 38 Z" fill={helmetUrl} stroke="#1E4610" strokeWidth="1.6" />
          <path d="M35 25 Q48 20 60 25" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          <rect x="23" y="36" width="54" height="5.5" rx="2.75" fill="#255414" />
          <circle cx="50" cy="29" r="3.8" fill="#F59E0B" />
          <circle cx="42" cy="50" r="5.5" fill="#FFFFFF" stroke="#374151" strokeWidth="1.8" />
          <circle cx="58" cy="50" r="5.5" fill="#FFFFFF" stroke="#374151" strokeWidth="1.8" />
          <line x1="47.5" y1="50" x2="52.5" y2="50" stroke="#374151" strokeWidth="1.8" />
          <ellipse cx="35.5" cy="57" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="64.5" cy="57" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          {renderEyes(50)}
        </g>
      );

    case 'sales':
      return (
        <g>
          <circle cx="50" cy="49" r="22" fill={skinUrl} />
          <path d="M28 46 C27 22, 73 20, 72 46 C66 35, 56 33, 48 38 C41 33, 33 37, 28 46 Z" fill="#292524" />
          <path d="M37 28 Q49 21 62 28" fill="none" stroke="#78716C" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
          <ellipse cx="35.5" cy="56.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="64.5" cy="56.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          <path d="M27 49 C27 32, 73 32, 73 49" fill="none" stroke="#306B1B" strokeWidth="2.6" />
          <rect x="24" y="44" width="5.5" height="10" rx="2.75" fill="#306B1B" />
          <path d="M27 53 Q33 61 42 62" fill="none" stroke="#306B1B" strokeWidth="2" strokeLinecap="round" />
          {renderEyes(50)}
        </g>
      );

    case 'marketer':
      return (
        <g>
          <circle cx="50" cy="49" r="22" fill={skinUrl} />
          <path d="M26 52 C25 25, 75 25, 74 52 C68 39, 60 35, 50 37 C40 35, 32 39, 26 52 Z" fill="#4A2C18" />
          <ellipse cx="47" cy="27" rx="19" ry="7.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.6" transform="rotate(-10 47 27)" />
          <path d="M36 24 Q47 20 58 24" fill="none" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="35.5" cy="56.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="64.5" cy="56.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          {renderEyes(50)}
        </g>
      );

    case 'farmer':
      return (
        <g>
          <circle cx="50" cy="51" r="21" fill={skinUrl} />
          <path d="M30 48 C32 34, 68 34, 70 48 Z" fill="#292524" />
          <path d="M18 39 L50 15 L82 39 Q50 45 18 39 Z" fill={hatUrl} stroke="#92400E" strokeWidth="1.6" />
          <path d="M35 28 L50 18 L57 34" fill="none" stroke="#FEF3C7" strokeWidth="2" opacity="0.55" />
          <ellipse cx="35.5" cy="57" rx="3.4" ry="2" fill="#FCA5A5" opacity="0.85" />
          <ellipse cx="64.5" cy="57" rx="3.4" ry="2" fill="#FCA5A5" opacity="0.85" />
          {renderEyes(52)}
        </g>
      );

    case 'qc':
      return (
        <g>
          <circle cx="50" cy="49" r="22" fill={skinUrl} />
          <path d="M28 47 C28 26, 72 26, 72 47 C65 38, 55 36, 50 39 C45 36, 35 38, 28 47 Z" fill="#1F2937" />
          <path d="M38 30 Q50 25 61 30" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <ellipse cx="35.5" cy="56.5" rx="3.2" ry="2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="64.5" cy="56.5" rx="3.2" ry="2" fill="#FDA4AF" opacity="0.85" />
          {renderEyes(50)}
        </g>
      );

    case 'cskh':
      return (
        <g>
          <circle cx="72" cy="39" r="8.5" fill="#4A2C18" />
          <circle cx="50" cy="49" r="22" fill={skinUrl} />
          <path d="M28 47 C28 26, 72 26, 72 47 C64 37, 56 35, 50 39 C44 35, 36 37, 28 47 Z" fill="#4A2C18" />
          <ellipse cx="35.5" cy="56.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="64.5" cy="56.5" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.85" />
          <path d="M28 49 C28 32, 72 32, 72 49" fill="none" stroke="#E11D48" strokeWidth="2.6" />
          <rect x="24" y="44" width="5.5" height="10" rx="2.75" fill="#E11D48" />
          {renderEyes(50)}
        </g>
      );
  }
};

export const ChibiAvatar: React.FC<ChibiAvatarProps> = ({
  avatarId,
  outfitId = 'enfarm_polo',
  size = 64,
  holdingSensor = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  const bgGradient = (() => {
    switch (avatarId) {
      case 'agronomist':
        return ['#F0FDF4', '#BBF7D0', '#16A34A'];
      case 'sales':
        return ['#FFFBEB', '#FDE68A', '#D97706'];
      case 'marketer':
        return ['#EFF6FF', '#BFDBFE', '#2563EB'];
      case 'farmer':
        return ['#FAF5EF', '#E7D5C0', '#6B4F35'];
      case 'qc':
        return ['#F0FDFA', '#99F6E4', '#0D9488'];
      case 'cskh':
        return ['#FFF1F2', '#FECDD3', '#E11D48'];
    }
  })();

  const renderOutfitBody = () => {
    switch (outfitId) {
      case 'executive_vest':
        return (
          <g>
            <path d="M27 92 C27 68, 73 68, 73 92 Z" fill={`url(#${uid}-vest)`} stroke="#0F172A" strokeWidth="1.5" />
            <path d="M42 70 L50 87 L58 70 Z" fill="#FFFFFF" />
            <path d="M48 72 L52 72 L51.5 85 L48.5 85 Z" fill="#F59E0B" />
          </g>
        );
      case 'field_jacket':
        return (
          <g>
            <path d="M26 92 C26 67, 74 67, 74 92 Z" fill={`url(#${uid}-jacket)`} stroke="#92400E" strokeWidth="1.5" />
            <path d="M43 70 L50 78 L57 70 Z" fill="#306B1B" />
            <line x1="50" y1="78" x2="50" y2="91" stroke="#FEF3C7" strokeWidth="2" />
          </g>
        );
      case 'agri_armor':
        return (
          <g>
            <path d="M25 92 C25 66, 75 66, 75 92 Z" fill={`url(#${uid}-armor)`} stroke="#115E59" strokeWidth="1.5" />
            <ellipse cx="32" cy="75" rx="7" ry="5" fill="#14B8A6" stroke="#0F766E" strokeWidth="1.4" />
            <ellipse cx="68" cy="75" rx="7" ry="5" fill="#14B8A6" stroke="#0F766E" strokeWidth="1.4" />
            <circle cx="50" cy="80" r="5" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        );
      case 'enfarm_polo':
      default:
        return (
          <g>
            <path d="M27 92 C27 68, 73 68, 73 92 Z" fill={`url(#${uid}-polo)`} stroke="#1E4610" strokeWidth="1.5" />
            <path d="M41 70 L50 79 L59 70 Z" fill="#F9FBF7" />
            <circle cx="58" cy="81" r="3" fill="#4ADE80" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox={holdingSensor ? '0 0 124 104' : '0 0 100 104'}
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={bgGradient[0]} />
          <stop offset="100%" stopColor={bgGradient[1]} />
        </radialGradient>
        <radialGradient id={`${uid}-skin`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF0E1" />
          <stop offset="65%" stopColor="#FCD8B6" />
          <stop offset="100%" stopColor="#E6B287" />
        </radialGradient>
        <linearGradient id={`${uid}-polo`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#469329" />
          <stop offset="100%" stopColor="#235013" />
        </linearGradient>
        <linearGradient id={`${uid}-vest`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`${uid}-jacket`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`${uid}-armor`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id={`${uid}-helmet`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#65C43E" />
          <stop offset="100%" stopColor="#275816" />
        </linearGradient>
        <linearGradient id={`${uid}-hat`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1D2B19" floodOpacity="0.22" />
        </filter>
      </defs>

      {!holdingSensor && (
        <circle cx="50" cy="50" r="46" fill={`url(#${uid}-bg)`} stroke={bgGradient[2]} strokeWidth="2.5" />
      )}
      <ellipse cx="50" cy="94" rx="26" ry="5" fill="#1D2B19" opacity="0.16" />

      <g filter={`url(#${uid}-shadow)`}>
        {renderOutfitBody()}
        {renderChibiHead(avatarId, `url(#${uid}-skin)`, `url(#${uid}-helmet)`, `url(#${uid}-hat)`)}
      </g>
    </svg>
  );
};

/**
 * Full-Body Running 3D Chibi Character (Unboxed, full head-torso-arms-legs, holding enfarm F sensor forward)
 */
export const FullBodyRunnerChibi: React.FC<FullBodyRunnerChibiProps> = ({
  avatarId,
  outfitId = 'enfarm_polo',
  mood = 'running',
  size = 96,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const pal = getOutfitPalette(outfitId);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 135 135"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-skin`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF0E1" />
          <stop offset="65%" stopColor="#FCD8B6" />
          <stop offset="100%" stopColor="#E6B287" />
        </radialGradient>
        <linearGradient id={`${uid}-helmet`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#65C43E" />
          <stop offset="100%" stopColor="#275816" />
        </linearGradient>
        <linearGradient id={`${uid}-hat`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#142912" floodOpacity="0.24" />
        </filter>
      </defs>

      {/* Dynamic Ground Shadow */}
      <ellipse cx="52" cy="126" rx="26" ry="5.5" fill="#142912" opacity="0.22" />

      <g
        filter={`url(#${uid}-shadow)`}
        className={mood === 'tired' ? 'animate-tired-slump' : 'animate-runner-bounce'}
      >
        {/* Back Arm */}
        <g className={mood === 'tired' ? '' : 'animate-leg-b'}>
          <rect x="30" y="72" width="10" height="22" rx="5" fill={pal.dark} />
          <circle cx="35" cy="95" r="5" fill={`url(#${uid}-skin)`} />
        </g>

        {/* Back Leg + Shoe */}
        <g className={mood === 'tired' ? '' : 'animate-leg-b'}>
          <rect x="40" y="96" width="11" height="22" rx="5.5" fill={pal.pants} />
          <rect x="38" y="114" width="16" height="9" rx="4.5" fill="#FFFFFF" stroke={pal.dark} strokeWidth="1.8" />
        </g>

        {/* Front Leg + Shoe */}
        <g className={mood === 'tired' ? '' : 'animate-leg-a'}>
          <rect x="52" y="96" width="11" height="22" rx="5.5" fill={pal.pants} />
          <rect x="50" y="114" width="17" height="9" rx="4.5" fill="#FFFFFF" stroke={pal.main} strokeWidth="1.8" />
        </g>

        {/* Torso (Outfit) */}
        <rect
          x="35"
          y="67"
          width="32"
          height="33"
          rx="11"
          fill={pal.main}
          stroke={pal.dark}
          strokeWidth="1.8"
        />
        {/* Outfit Accent Detail */}
        {outfitId === 'executive_vest' ? (
          <g>
            <path d="M44 68 L51 86 L58 68 Z" fill="#FFFFFF" />
            <path d="M49.5 70 L52.5 70 L52 84 L50 84 Z" fill="#F59E0B" />
          </g>
        ) : outfitId === 'agri_armor' ? (
          <circle cx="51" cy="82" r="5.5" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.6" />
        ) : (
          <path d="M43 68 L51 77 L59 68 Z" fill="#F9FBF7" />
        )}

        {/* Full Head (3D Chibi) */}
        <g transform="translate(2, 2)">
          {renderChibiHead(
            avatarId,
            `url(#${uid}-skin)`,
            `url(#${uid}-helmet)`,
            `url(#${uid}-hat)`,
            mood
          )}
        </g>

        {/* Front Arm Holding enfarm F Sensor (like tech sword/scanner) */}
        <g className={mood === 'tired' ? '' : 'animate-arm-sensor'}>
          <rect
            x="58"
            y="71"
            width="22"
            height="10"
            rx="5"
            fill={pal.main}
            stroke={pal.dark}
            strokeWidth="1.4"
          />
          <circle cx="80" cy="76" r="5.5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1" />

          {/* Handheld enfarm F Sensor Unit */}
          <g transform="translate(81, 56) rotate(-14)">
            <rect
              x="0"
              y="4"
              width="17"
              height="27"
              rx="4"
              fill="#1E293B"
              stroke="#22C55E"
              strokeWidth="2"
            />
            <rect x="3" y="7" width="11" height="9" rx="1.5" fill="#4ADE80" />
            <text x="8.5" y="14" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#064E3B">
              F
            </text>
            <circle cx="6" cy="22" r="1.5" fill="#F59E0B" />
            <circle cx="11" cy="22" r="1.5" fill="#22C55E" />
            {/* Dual Probes pointing forward */}
            <rect x="17" y="10" width="26" height="2.6" rx="1.2" fill="#E2E8F0" />
            <rect x="17" y="17" width="26" height="2.6" rx="1.2" fill="#E2E8F0" />
            <circle
              cx="45"
              cy="14.5"
              r={mood === 'attack' ? '7' : '4'}
              fill={mood === 'attack' ? '#38BDF8' : '#4ADE80'}
              opacity={mood === 'tired' ? '0.2' : '0.85'}
            />
          </g>
        </g>
      </g>
    </svg>
  );
};

export const ChibiBossIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 56,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-boss-body`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#B91C1C" />
          <stop offset="65%" stopColor="#7C2D12" />
          <stop offset="100%" stopColor="#451A03" />
        </radialGradient>
        <radialGradient id={`${uid}-boss-aura`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
      </defs>

      <circle cx="50" cy="52" r="44" fill={`url(#${uid}-boss-aura)`} stroke="#DC2626" strokeWidth="3" />
      <polygon
        points="28,28 36,11 50,21 64,11 72,28"
        fill="#F59E0B"
        stroke="#78350F"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="17" r="3.2" fill="#EF4444" />

      <rect
        x="25"
        y="30"
        width="50"
        height="48"
        rx="21"
        fill={`url(#${uid}-boss-body)`}
        stroke="#451A03"
        strokeWidth="2.5"
      />
      <path d="M25 42 L13 29 L27 34 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
      <path d="M75 42 L87 29 L73 34 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
      <path d="M34 48 L45 53 L35 56 Z" fill="#FEF08A" />
      <path d="M66 48 L55 53 L65 56 Z" fill="#FEF08A" />
      <path d="M36 65 Q50 73 64 65" fill="none" stroke="#FEF3C7" strokeWidth="2.6" strokeLinecap="round" />
      <polygon points="41,66 44,72 47,66" fill="#FFFFFF" />
      <polygon points="53,66 56,72 59,66" fill="#FFFFFF" />
      <path d="M44 79 L50 87 L56 79 Z" fill="#F59E0B" />
    </svg>
  );
};

export interface PodiumChibiCharacterProps {
  avatarId: AvatarId;
  outfitId?: OutfitId;
  rank: 1 | 2 | 3;
  size?: number;
  className?: string;
}

/**
 * Real Full-Body 3D Chibi Character for the Victory Podium (no circular frame),
 * each Top-3 rank strikes a distinct cool champion pose!
 */
export const PodiumChibiCharacter: React.FC<PodiumChibiCharacterProps> = ({
  avatarId,
  outfitId = 'enfarm_polo',
  rank,
  size = 156,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const pal = getOutfitPalette(outfitId);

  const renderCoolExpression = () => {
    const eyeY = avatarId === 'farmer' ? 52 : 50;
    if (rank === 1) {
      // Champion starry confident eyes + big triumphant grin
      return (
        <g>
          <ellipse cx="42" cy={eyeY} rx="3.8" ry="4.2" fill="#111827" />
          <ellipse cx="58" cy={eyeY} rx="3.8" ry="4.2" fill="#111827" />
          <circle cx="43.5" cy={eyeY - 1.5} r="1.5" fill="#FDE047" />
          <circle cx="59.5" cy={eyeY - 1.5} r="1.5" fill="#FDE047" />
          <path d="M43 59 Q50 67 57 59 Z" fill="#EF4444" stroke="#5C3A21" strokeWidth="1.5" />
          <path d="M45 60 Q50 62 55 60" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    }
    if (rank === 2) {
      // Cool Ace pose: sleek dark VIP shades + confident smirk
      return (
        <g>
          <rect x="33" y={eyeY - 4.5} width="14.5" height="9" rx="3" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.2" />
          <rect x="52.5" y={eyeY - 4.5} width="14.5" height="9" rx="3" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.2" />
          <line x1="47.5" y1={eyeY - 1} x2="52.5" y2={eyeY - 1} stroke="#E2E8F0" strokeWidth="1.6" />
          <line x1="36" y1={eyeY - 2} x2="41" y2={eyeY + 2} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <line x1="55.5" y1={eyeY - 2} x2="60.5" y2={eyeY + 2} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <path d="M44 60 Q51 64 57 58" fill="none" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    }
    // Rank 3: Hero Wink + Confident Grin
    return (
      <g>
        <path d={`M38 ${eyeY} Q42 ${eyeY - 4} 46 ${eyeY}`} fill="none" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="58" cy={eyeY} rx="3.5" ry="3.9" fill="#111827" />
        <circle cx="59.3" cy={eyeY - 1.5} r="1.4" fill="#FFFFFF" />
        <path d="M44 59.5 Q50 65 56 59" fill="none" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 156 168"
      className={`shrink-0 select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-skin`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF0E1" />
          <stop offset="65%" stopColor="#FCD8B6" />
          <stop offset="100%" stopColor="#E6B287" />
        </radialGradient>
        <linearGradient id={`${uid}-helmet`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#65C43E" />
          <stop offset="100%" stopColor="#275816" />
        </linearGradient>
        <linearGradient id={`${uid}-hat`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`${uid}-cape`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#052E16" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="78" cy="158" rx="34" ry="6.5" fill="#052E16" opacity="0.32" />

      <g
        filter={`url(#${uid}-shadow)`}
        className={rank === 1 ? 'animate-podium-float' : ''}
      >
        {/* Rank 1 Royal Champion Cape */}
        {rank === 1 && (
          <path
            d="M52 94 L30 144 Q78 154 126 144 L104 94 Z"
            fill={`url(#${uid}-cape)`}
            stroke="#FEF08A"
            strokeWidth="1.6"
            className="animate-cape-flutter"
          />
        )}

        {/* LEGS & STANCE BY RANK */}
        {rank === 1 && (
          <g>
            {/* Wide Confident Champion Stance */}
            <g transform="rotate(8 68 124)">
              <rect x="61" y="122" width="12" height="26" rx="6" fill={pal.pants} />
              <rect x="57" y="143" width="18" height="10" rx="5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
            </g>
            <g transform="rotate(-8 88 124)">
              <rect x="83" y="122" width="12" height="26" rx="6" fill={pal.pants} />
              <rect x="81" y="143" width="18" height="10" rx="5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
            </g>
          </g>
        )}

        {rank === 2 && (
          <g>
            {/* Cool Cross-Ankle Swagger Stance */}
            <rect x="65" y="122" width="12" height="26" rx="6" fill={pal.pants} />
            <rect x="62" y="144" width="18" height="9.5" rx="4.75" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            <g transform="rotate(14 86 122)">
              <rect x="78" y="122" width="12" height="26" rx="6" fill={pal.pants} />
              <rect x="76" y="143" width="18" height="9.5" rx="4.75" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
            </g>
          </g>
        )}

        {rank === 3 && (
          <g>
            {/* Grounded Hero Power Stance */}
            <g transform="rotate(5 68 124)">
              <rect x="62" y="122" width="12" height="26" rx="6" fill={pal.pants} />
              <rect x="59" y="144" width="18" height="9.5" rx="4.75" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
            </g>
            <g transform="rotate(-5 88 124)">
              <rect x="82" y="122" width="12" height="26" rx="6" fill={pal.pants} />
              <rect x="79" y="144" width="18" height="9.5" rx="4.75" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
            </g>
          </g>
        )}

        {/* TORSO (Selected Outfit) */}
        <rect
          x="57"
          y="91"
          width="42"
          height="36"
          rx="13"
          fill={pal.main}
          stroke={pal.dark}
          strokeWidth="2"
        />
        {outfitId === 'executive_vest' ? (
          <g>
            <path d="M68 92 L78 114 L88 92 Z" fill="#FFFFFF" />
            <path d="M76 94 L80 94 L79.5 112 L76.5 112 Z" fill="#F59E0B" />
          </g>
        ) : outfitId === 'agri_armor' ? (
          <g>
            <ellipse cx="58" cy="99" rx="7" ry="5" fill="#14B8A6" stroke="#0F766E" strokeWidth="1.4" />
            <ellipse cx="98" cy="99" rx="7" ry="5" fill="#14B8A6" stroke="#0F766E" strokeWidth="1.4" />
            <circle cx="78" cy="108" r="6" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.6" />
          </g>
        ) : outfitId === 'field_jacket' ? (
          <g>
            <path d="M69 92 L78 102 L87 92 Z" fill="#306B1B" />
            <line x1="78" y1="102" x2="78" y2="125" stroke="#FEF3C7" strokeWidth="2" />
          </g>
        ) : (
          <g>
            <path d="M68 92 L78 103 L88 92 Z" fill="#F9FBF7" />
            <circle cx="88" cy="106" r="3.5" fill="#4ADE80" />
          </g>
        )}

        {/* ARMS & PROPS BY RANK */}
        {rank === 1 && (
          <g>
            {/* Left Arm proudly on hip */}
            <path
              d="M57 98 Q42 106 53 118"
              fill="none"
              stroke={pal.main}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="55" cy="118" r="5.5" fill={`url(#${uid}-skin)`} />

            {/* Right Arm raised high holding Golden Trophy */}
            <path
              d="M99 98 Q116 86 116 68"
              fill="none"
              stroke={pal.main}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="116" cy="67" r="5.5" fill={`url(#${uid}-skin)`} />

            {/* Golden Champion Trophy */}
            <g transform="translate(103, 30)">
              <rect x="7" y="30" width="12" height="4" rx="1.5" fill="#78350F" />
              <rect x="11" y="22" width="4" height="8" fill="#D97706" />
              <path
                d="M4 6 H22 L20 20 Q13 26 6 20 Z"
                fill={`url(#${uid}-gold)`}
                stroke="#78350F"
                strokeWidth="1.5"
              />
              <path d="M4 9 Q-1 9 1 15 Q3 18 6 17" fill="none" stroke="#F59E0B" strokeWidth="2" />
              <path d="M22 9 Q27 9 25 15 Q23 18 20 17" fill="none" stroke="#F59E0B" strokeWidth="2" />
              <polygon points="13,9 14.5,12.5 18,13 15.5,15.5 16,19 13,17 10,19 10.5,15.5 8,13 11.5,12.5" fill="#FEF9C3" />
            </g>
          </g>
        )}

        {rank === 2 && (
          <g>
            {/* Left Arm casually on hip */}
            <path
              d="M57 98 Q43 108 55 119"
              fill="none"
              stroke={pal.main}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="56" cy="119" r="5.5" fill={`url(#${uid}-skin)`} />

            {/* Right Arm resting enfarm F sensor coolly over shoulder */}
            <path
              d="M99 98 Q112 94 110 78"
              fill="none"
              stroke={pal.main}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="110" cy="77" r="5.5" fill={`url(#${uid}-skin)`} />
            <g transform="translate(105, 42) rotate(18)">
              <rect x="0" y="14" width="14" height="22" rx="3.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
              <rect x="2.5" y="17" width="9" height="7" rx="1.5" fill="#38BDF8" />
              <rect x="4" y="-8" width="2.5" height="22" rx="1.2" fill="#E2E8F0" />
              <rect x="8.5" y="-8" width="2.5" height="22" rx="1.2" fill="#E2E8F0" />
            </g>
          </g>
        )}

        {rank === 3 && (
          <g>
            {/* Cool Crossed-Arms / Power Chest Stance */}
            <path
              d="M57 98 Q48 112 76 111"
              fill="none"
              stroke={pal.dark}
              strokeWidth="10.5"
              strokeLinecap="round"
            />
            <path
              d="M99 98 Q108 112 80 111"
              fill="none"
              stroke={pal.main}
              strokeWidth="10.5"
              strokeLinecap="round"
            />
            <circle cx="77" cy="111" r="5.5" fill={`url(#${uid}-skin)`} />
            <circle cx="84" cy="110" r="5.5" fill={`url(#${uid}-skin)`} />
            {/* Glowing enfarm F Shield Holo at chest */}
            <circle cx="44" cy="114" r="9" fill="#064E3B" stroke="#34D399" strokeWidth="2" />
            <text x="44" y="117.5" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#4ADE80">
              F
            </text>
          </g>
        )}

        {/* REAL 3D CHIBI HEAD */}
        <g transform="translate(28, 22)">
          {renderChibiHead(
            avatarId,
            `url(#${uid}-skin)`,
            `url(#${uid}-helmet)`,
            `url(#${uid}-hat)`,
            'running'
          )}
          {/* Override neutral eyes/mouth with cool pose expression while keeping rosy cheeks */}
          <rect x="36" y="44" width="28" height="22" rx="7" fill={`url(#${uid}-skin)`} />
          {renderCoolExpression()}

          {/* Champion Golden Crown for #1 */}
          {rank === 1 && (
            <g transform="translate(26, -8)">
              <polygon
                points="4,22 0,4 13,13 24,0 35,13 48,4 44,22"
                fill={`url(#${uid}-gold)`}
                stroke="#78350F"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="13" r="3" fill="#EF4444" stroke="#FEF9C3" strokeWidth="1" />
              <circle cx="11" cy="15" r="2" fill="#22C55E" />
              <circle cx="37" cy="15" r="2" fill="#38BDF8" />
            </g>
          )}
        </g>

        {/* Rank 1 Sparkles */}
        {rank === 1 && (
          <g fill="#FDE047">
            <path d="M22 42 L24 47 L29 49 L24 51 L22 56 L20 51 L15 49 L20 47 Z" />
            <path d="M134 26 L135.5 30 L139.5 31.5 L135.5 33 L134 37 L132.5 33 L128.5 31.5 L132.5 30 Z" />
          </g>
        )}
      </g>
    </svg>
  );
};

