import React, { useEffect, useState } from 'react';

interface BrandLogoProps {
  name?: string;
  compact?: boolean;
  logoUrl?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  name = 'MEXICAN FOOD 39',
  compact = false,
  logoUrl,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const effectiveLogoUrl = logoUrl || '/mf39-official-logo.jpg';
  const showCustomLogo = Boolean(effectiveLogoUrl !== '/icon.svg' && !imgFailed);
  const size = compact ? 30 : 34;

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0 max-w-full">
      {showCustomLogo ? (
        <img
          src={effectiveLogoUrl}
          alt={name}
          onError={() => setImgFailed(true)}
          style={{ width: size, height: size }}
          className="rounded-lg object-cover border border-[#D4AF37]/60 shrink-0"
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect width="64" height="64" rx="14" fill="#1C1C1C" stroke="#D4AF37" strokeWidth="2.5" />
          <path d="M12 18H52L48 25H16L12 18Z" fill="#E53935" />
          <path d="M16 46H48L45 41H19L16 46Z" fill="#D4AF37" />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="19"
            fontWeight="800"
            fontFamily="Barlow Condensed, sans-serif"
            letterSpacing="-0.5"
          >
            39
          </text>
        </svg>
      )}
      <span
        className={`font-display font-bold tracking-tight text-white truncate ${
          compact
            ? 'text-lg min-[380px]:text-xl sm:text-2xl max-w-[140px] min-[380px]:max-w-[195px] sm:max-w-none'
            : 'text-xl sm:text-2xl'
        }`}
      >
        {name}
      </span>
    </span>
  );
};
