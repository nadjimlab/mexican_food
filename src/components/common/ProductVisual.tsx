import React, { useEffect, useState } from 'react';
import { CupSoda, Flame, UtensilsCrossed } from 'lucide-react';

interface ProductVisualProps {
  src?: string;
  alt: string;
  categoryId?: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  src,
  alt,
  categoryId = '',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const isDrink = categoryId.includes('drink');
  const isSauce = categoryId.includes('extra');

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#232323] via-[#181818] to-[#121212] p-4 text-center ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-[#E53935]/15 border border-[#D4AF37]/30 flex items-center justify-center mb-2.5">
        {isDrink ? (
          <CupSoda className="w-7 h-7 text-[#D4AF37]" />
        ) : isSauce ? (
          <Flame className="w-7 h-7 text-[#E53935]" />
        ) : (
          <UtensilsCrossed className="w-7 h-7 text-[#D4AF37]" />
        )}
      </div>
      <span className="font-display text-xs tracking-wider uppercase text-[#BDBDBD] line-clamp-1">
        MEXICAN FOOD 39
      </span>
    </div>
  );
};
