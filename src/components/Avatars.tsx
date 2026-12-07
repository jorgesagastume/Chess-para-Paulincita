import React, { useId } from 'react';

export type AvatarMood = 'neutral' | 'happy' | 'thinking' | 'celebrating';

interface AvatarProps {
  size?: number;
  mood?: AvatarMood;
  className?: string;
}

/**
 * Vectorized illustrated portrait for Paulina María
 */
export const PaulinaAvatar: React.FC<AvatarProps> = ({
  size = 56,
  mood = 'happy',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `paulinaClip-${uid}`;
  const bgId = `paulinaBg-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Perfil vectorizado de Paulina María"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="60" cy="60" r="56" />
        </clipPath>
        <linearGradient id={bgId} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCE7F3" />
          <stop offset="100%" stopColor="#F5D0E0" />
        </linearGradient>
      </defs>

      {/* Outer circular frame */}
      <circle cx="60" cy="60" r="58" fill={`url(#${bgId})`} stroke="#EAB8CE" strokeWidth="2" />

      <g clipPath={`url(#${clipId})`}>
        {/* Back long wavy chestnut-brown hair silhouette */}
        <path
          d="M25 46C22 25 39 14 60 14C81 14 98 25 95 46C98 56 101 66 98 76C101 86 99 102 95 118H25C21 102 19 86 22 76C19 66 22 56 25 46Z"
          fill="#4A3426"
        />

        {/* Shoulders & Dark Charcoal V-Neck Top (like her photo) */}
        <path
          d="M16 120C18 96 36 88 60 88C84 88 102 96 104 120H16Z"
          fill="#35373B"
        />
        {/* Neck & chest V-cut */}
        <path
          d="M47 88L60 105L73 88H47Z"
          fill="#E7BA9A"
        />
        {/* V-neck collar trim */}
        <path
          d="M45 88L60 106L75 88"
          stroke="#25272A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neck */}
        <path d="M50 75H70V90C70 94 65 96 60 96C55 96 50 94 50 90V75Z" fill="#E7BA9A" />
        <path d="M51 77C54 81.5 66 81.5 69 77V74H51V77Z" fill="#D4A17E" />

        {/* Soft rounded heart-shaped face with cute full cheeks */}
        <path
          d="M32.5 52C32.5 34.5 44 25 60 25C76 25 87.5 34.5 87.5 52C87.5 61.5 85 70 79.5 76C74.5 81 67.5 83.2 60 83.2C52.5 83.2 45.5 81 40.5 76C35 70 32.5 61.5 32.5 52Z"
          fill="#F0C4A5"
        />

        {/* Warm rosy cheeks */}
        <ellipse cx="42" cy="64" rx="6.5" ry="3.6" fill="#E88587" opacity="0.36" />
        <ellipse cx="78" cy="64" rx="6.5" ry="3.6" fill="#E88587" opacity="0.36" />

        {/* Center-parted hairline & framing wavy hair locks (NO bangs) */}
        {/* Left hair sweep */}
        <path
          d="M60 22C54 25 46 27 39 33C34 38 33 47 33 56C31 64 28 72 31 82C33 91 29 104 26 116L18 114C19 98 22 86 20 75C19 64 22 52 24 41C27 25 42 15 60 15V22Z"
          fill="#4A3426"
        />
        {/* Right hair sweep */}
        <path
          d="M60 22C66 25 74 27 81 33C86 38 87 47 87 56C89 64 92 72 89 82C87 91 91 104 94 116L102 114C101 98 98 86 100 75C101 64 98 52 96 41C93 25 78 15 60 15V22Z"
          fill="#4A3426"
        />
        {/* Subtle center part highlight */}
        <path
          d="M60 15.5L60 22.5"
          stroke="#E7C2A8"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Wavy chestnut-caramel curl highlights cascading down both sides */}
        <path
          d="M31 44C27 52 32 60 28 69C25 77 31 86 27 96C25 103 28 110 26 116"
          stroke="#72533D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M25 56C22 65 26 73 23 83C21 91 25 100 22 112"
          stroke="#87654B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M89 44C93 52 88 60 92 69C95 77 89 86 93 96C95 103 92 110 94 116"
          stroke="#72533D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M95 56C98 65 94 73 97 83C99 91 95 100 98 112"
          stroke="#87654B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Softly arched defined dark-brown eyebrows */}
        {mood === 'thinking' ? (
          <>
            <path d="M39.5 45.5C43 42.8 48.5 42.5 52.5 44.5" stroke="#3B261B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M67.5 43.5C71.5 41.5 77 42 80.5 44.5" stroke="#3B261B" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M39.5 45.2C43 42.4 48.5 42.2 52.5 44.2" stroke="#3B261B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M67.5 44.2C71.5 42.2 77 42.4 80.5 45.2" stroke="#3B261B" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}

        {/* Left Eye: Expressive almond shape + dark brown iris + long eyelashes */}
        <path
          d="M40.5 53.5C42.5 49.8 49.5 49.8 52 53.5C49.5 56.6 42.5 56.6 40.5 53.5Z"
          fill="#FFFFFF"
        />
        <circle cx="46.3" cy="53.3" r="3.4" fill="#3B2216" />
        <circle cx="46.3" cy="53.3" r="1.6" fill="#180D08" />
        <circle cx="47.4" cy="52" r="1.15" fill="#FFFFFF" />
        {/* Upper lash line & outer lashes */}
        <path
          d="M39.8 53.2C42.2 49.2 49.8 49.3 52.2 53.2"
          stroke="#231610"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M40.5 51.8L38.4 49.8M42.8 50.3L41.4 48.1M45.5 49.8L45 47.6" stroke="#231610" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M42.5 56L41.8 57.3M46.3 56.5L46.3 57.9M49.8 56L50.5 57.2" stroke="#231610" strokeWidth="0.85" strokeLinecap="round" opacity="0.7" />

        {/* Right Eye: Expressive almond shape + dark brown iris + long eyelashes */}
        <path
          d="M68 53.5C70.5 49.8 77.5 49.8 79.5 53.5C77.5 56.6 70.5 56.6 68 53.5Z"
          fill="#FFFFFF"
        />
        <circle cx="73.7" cy="53.3" r="3.4" fill="#3B2216" />
        <circle cx="73.7" cy="53.3" r="1.6" fill="#180D08" />
        <circle cx="74.8" cy="52" r="1.15" fill="#FFFFFF" />
        {/* Upper lash line & outer lashes */}
        <path
          d="M67.8 53.2C70.2 49.3 77.8 49.2 80.2 53.2"
          stroke="#231610"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M79.5 51.8L81.6 49.8M77.2 50.3L78.6 48.1M74.5 49.8L75 47.6" stroke="#231610" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M70.2 56L69.5 57.2M73.7 56.5L73.7 57.9M77.5 56L78.2 57.3" stroke="#231610" strokeWidth="0.85" strokeLinecap="round" opacity="0.7" />

        {/* Soft cute nose */}
        <path
          d="M57.6 62.6C58.8 64 61.2 64 62.4 62.6"
          stroke="#CF9875"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M59.5 55.5C59.2 58.2 58.6 60.2 58.4 61.2"
          stroke="#DFAC8B"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Full rosy-coral lips (matching her photo) */}
        {mood === 'celebrating' ? (
          <g>
            <path
              d="M51.5 69.5C54 67.5 57.5 68.5 60 69.5C62.5 68.5 66 67.5 68.5 69.5C67 75 63.5 76.5 60 76.5C56.5 76.5 53 75 51.5 69.5Z"
              fill="#D26D75"
              stroke="#9D424B"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path d="M54 70.5C56.5 72.5 63.5 72.5 66 70.5" fill="#FFFFFF" />
          </g>
        ) : mood === 'thinking' ? (
          <g>
            <path
              d="M53.5 70.5C56 68.8 58.5 69.4 60 70.1C61.5 69.4 64 68.8 66.5 70.5C65 73 62.5 73.8 60 73.8C57.5 73.8 55 73 53.5 70.5Z"
              fill="#D97C83"
            />
            <path d="M54.5 70.8H65.5" stroke="#A74D56" strokeWidth="1" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Upper lip cupid's bow */}
            <path
              d="M52.2 70.4C54.6 68.3 57.6 68.7 60 69.8C62.4 68.7 65.4 68.3 67.8 70.4C65.5 71.2 62.5 71.4 60 71.4C57.5 71.4 54.5 71.2 52.2 70.4Z"
              fill="#CC6B73"
            />
            {/* Fuller lower lip with soft highlight */}
            <path
              d="M52.6 70.6C55 74.6 65 74.6 67.4 70.6C64.8 71.4 55.2 71.4 52.6 70.6Z"
              fill="#DF848A"
            />
            <path
              d="M57 72.3C58.8 72.9 61.2 72.9 63 72.3"
              stroke="#F4B8BC"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M52.4 70.5C55.5 71.6 64.5 71.6 67.6 70.5"
              stroke="#9D424B"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
};

/**
 * Vectorized illustrated portrait for Coach Jorgito (young Black boy chess coach with square glasses)
 */
export const CoachJorgitoAvatar: React.FC<AvatarProps> = ({
  size = 56,
  mood = 'happy',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `jorgitoClip-${uid}`;
  const bgId = `jorgitoBg-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Perfil vectorizado de Coach Jorgito"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="60" cy="60" r="56" />
        </clipPath>
        <linearGradient id={bgId} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5ECEF" />
          <stop offset="100%" stopColor="#E6D5DF" />
        </linearGradient>
      </defs>

      {/* Outer circular frame */}
      <circle cx="60" cy="60" r="58" fill={`url(#${bgId})`} stroke="#D4B8C7" strokeWidth="2" />

      <g clipPath={`url(#${clipId})`}>
        {/* Textured Curly Afro Hair */}
        <g fill="#1E1815">
          <circle cx="60" cy="27" r="18" />
          <circle cx="42" cy="31" r="14" />
          <circle cx="78" cy="31" r="14" />
          <circle cx="33" cy="43" r="11" />
          <circle cx="87" cy="43" r="11" />
          <circle cx="51" cy="22" r="13" />
          <circle cx="69" cy="22" r="13" />
        </g>
        {/* Subtle curl highlight */}
        <path
          d="M44 23C47 19 52 19 54 22M64 20C68 18 73 20 75 23M36 33C38 29 42 29 44 31"
          stroke="#362C27"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Shoulders & Stylish Plum-Charcoal Chess Club Vest over crisp white shirt */}
        <path d="M21 120C23 96 39 87 60 87C81 87 97 96 99 120H21Z" fill="#3B2332" />
        {/* White shirt collar */}
        <path d="M46 87L60 101L74 87C68 85 52 85 46 87Z" fill="#FFFFFF" />
        {/* Rose-berry bow tie */}
        <path d="M52 93L60 97L52 101V93Z" fill="#BE185D" />
        <path d="M68 93L60 97L68 101V93Z" fill="#DB2777" />
        <circle cx="60" cy="97" r="2.2" fill="#831843" />
        {/* Tiny knight badge on vest */}
        <path d="M75 107C75 104 78 102 80 104L79 107L81 110H74L75 107Z" fill="#FBBF24" />

        {/* Neck */}
        <path d="M52 75H68V90C68 93 64.5 95 60 95C55.5 95 52 93 52 90V75Z" fill="#7D4E35" />
        <path d="M52 79C55 82 65 82 68 79V75H52V79Z" fill="#683F2A" />

        {/* Ears */}
        <circle cx="34" cy="59" r="5.5" fill="#7D4E35" />
        <circle cx="86" cy="59" r="5.5" fill="#7D4E35" />

        {/* Face */}
        <path
          d="M35 53C35 37 46 28 60 28C74 28 85 37 85 53C85 69 74 81 60 81C46 81 35 69 35 53Z"
          fill="#8D5A3E"
        />

        {/* Hairline fade */}
        <path
          d="M35 47C36 33 47 26 60 26C73 26 84 33 85 47C80 39 71 36 60 36C49 36 40 39 35 47Z"
          fill="#1E1815"
        />

        {/* Eyebrows */}
        {mood === 'thinking' ? (
          <>
            <path d="M41.5 44.5C44.5 43 49.5 43 52.5 44.5" stroke="#1E1815" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M67.5 43.5C70.5 42 75.5 42.5 78.5 44.5" stroke="#1E1815" strokeWidth="2.3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M41.5 44.5C44.5 42.8 49.5 42.8 52.5 44.5" stroke="#1E1815" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M67.5 44.5C70.5 42.8 75.5 42.8 78.5 44.5" stroke="#1E1815" strokeWidth="2.3" strokeLinecap="round" />
          </>
        )}

        {/* Eyes */}
        <circle cx="47.5" cy="55" r="3.5" fill="#18120F" />
        <circle cx="72.5" cy="55" r="3.5" fill="#18120F" />
        <circle cx="48.8" cy="53.6" r="1.2" fill="#FFFFFF" />
        <circle cx="73.8" cy="53.6" r="1.2" fill="#FFFFFF" />

        {/* Square-framed stylish glasses (lentes cuadraditos) */}
        <rect
          x="38.2"
          y="47.5"
          width="18.6"
          height="14.5"
          rx="3.2"
          stroke="#271D19"
          strokeWidth="2.3"
          fill="#FFFFFF"
          fillOpacity="0.1"
        />
        <rect
          x="63.2"
          y="47.5"
          width="18.6"
          height="14.5"
          rx="3.2"
          stroke="#271D19"
          strokeWidth="2.3"
          fill="#FFFFFF"
          fillOpacity="0.1"
        />
        {/* Subtle inner rim highlight */}
        <rect
          x="39.4"
          y="48.7"
          width="16.2"
          height="12.1"
          rx="2.3"
          stroke="#E5B94B"
          strokeWidth="0.8"
          strokeOpacity="0.65"
        />
        <rect
          x="64.4"
          y="48.7"
          width="16.2"
          height="12.1"
          rx="2.3"
          stroke="#E5B94B"
          strokeWidth="0.8"
          strokeOpacity="0.65"
        />
        {/* Bridge & temples */}
        <path d="M56.8 53.5H63.2" stroke="#271D19" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M34.5 52.8L38.2 53.2" stroke="#271D19" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M85.5 52.8L81.8 53.2" stroke="#271D19" strokeWidth="2.2" strokeLinecap="round" />

        {/* Warm nose */}
        <path d="M57 62C58.5 64 61.5 64 63 62" stroke="#663D27" strokeWidth="1.9" strokeLinecap="round" />

        {/* Smile */}
        {mood === 'celebrating' ? (
          <path d="M51.5 69.5C54.5 75.5 65.5 75.5 68.5 69.5Z" fill="#FFFFFF" stroke="#4D2B1B" strokeWidth="1.6" strokeLinejoin="round" />
        ) : mood === 'thinking' ? (
          <path d="M55 71C58 70 62 70 65 71" stroke="#4D2B1B" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M52 69.5C56 74 64 74 68 69.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};
