import React, { useState } from 'react';
import { HERO_SLIDES, Product } from '../data/products';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

/**
 * Renders studio cold brew photography for each product:
 * - Single editions render the high-res Higgsfield studio plate with subtle studio color grading.
 * - Multi-can Tasting Box / Collector Case compose the 3 authentic cropped Nocturne cans
 *   (exact 806..1030 x 134..698 coordinates from each 2048px Higgsfield plate) on a spotlight obsidian stage.
 */
export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (product.visualType === 'pack-trio' || product.visualType === 'pack-case') {
    const isCase = product.visualType === 'pack-case';
    const cans = isCase
      ? [
          { src: HERO_SLIDES[0].plateThumb, scale: 0.78, x: -34, y: 8, rot: -8, z: 1 },
          { src: HERO_SLIDES[1].plateThumb, scale: 0.86, x: -18, y: 3, rot: -4, z: 2 },
          { src: HERO_SLIDES[2].plateThumb, scale: 0.96, x: 0, y: 0, rot: 0, z: 4 },
          { src: HERO_SLIDES[0].plateThumb, scale: 0.86, x: 18, y: 3, rot: 4, z: 3 },
          { src: HERO_SLIDES[1].plateThumb, scale: 0.78, x: 34, y: 8, rot: 8, z: 1 },
        ]
      : [
          { src: HERO_SLIDES[0].plateThumb, scale: 0.88, x: -24, y: 5, rot: -6, z: 2 },
          { src: HERO_SLIDES[2].plateThumb, scale: 0.98, x: 0, y: -2, rot: 0, z: 4 },
          { src: HERO_SLIDES[1].plateThumb, scale: 0.88, x: 24, y: 5, rot: 6, z: 2 },
        ];

    return (
      <div
        className={`relative overflow-hidden select-none ${className}`}
        style={{ backgroundColor: product.stageBg }}
      >
        {/* Studio spotlight backdrop */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isCase
              ? 'radial-gradient(circle at 50% 42%, rgba(208,164,115,0.22) 0%, rgba(16,10,4,0.85) 58%, #070401 100%)'
              : 'radial-gradient(circle at 50% 44%, rgba(130,165,215,0.2) 0%, rgba(7,12,24,0.9) 58%, #04070e 100%)',
          }}
        />

        {/* Reflective studio plinth floor */}
        <div
          className="absolute inset-x-0 bottom-0 h-[28%] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.6) 100%)',
            borderTop: '1px solid rgba(207, 158, 97, 0.14)',
          }}
        />

        {/* Real cropped Nocturne cans arranged in perspective */}
        <div className="relative w-full h-full flex items-center justify-center">
          {cans.map((can, idx) => (
            <div
              key={idx}
              className="absolute"
              style={{
                width: '26%',
                aspectRatio: '224 / 564',
                transform: `translate(${can.x * 3.1}%, ${can.y}%) scale(${can.scale}) rotate(${can.rot}deg)`,
                zIndex: can.z,
                borderRadius: '13% / 4.2%',
                backgroundImage: `url("${can.src}")`,
                backgroundSize: '914.3% auto', // 2048 / 224 = 914.28%
                backgroundPosition: '44.18% 16.83%', // x: 806/(2048-224), y: 134/(1360-564)
                backgroundRepeat: 'no-repeat',
                boxShadow: '0 18px 34px rgba(0, 0, 0, 0.55)',
              }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: product.stageBg }}
    >
      {!imgError ? (
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          style={product.imageFilter ? { filter: product.imageFilter } : undefined}
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(207,158,97,0.18), rgba(4,7,14,0.98) 70%)',
          }}
        >
          <span className="font-ruqaa text-3xl text-[#cf9e61]">{product.name}</span>
          <span className="text-xs text-[#c4ccd7]/70 mt-2">{product.volumeMl}</span>
        </div>
      )}

      {/* Subtle bottom studio vignette so card blends cleanly */}
      <div
        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
        style={{
          background:
            product.stageBg === '#c3cdd7' || product.stageBg === '#bcc6d0'
              ? 'linear-gradient(180deg, transparent 0%, rgba(4,7,14,0.18) 100%)'
              : 'linear-gradient(180deg, transparent 0%, rgba(4,7,14,0.65) 100%)',
        }}
      />
    </div>
  );
};
