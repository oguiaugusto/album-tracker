import React, { useId, useState } from 'react';
import { StarIcon } from 'lucide-react';

type TrackRating = { rating: number; isFavorite: boolean };

type Props = {
  value: TrackRating;
  onChange: (x: TrackRating) => void;
  size?: number;
};

type StarHalfProps = {
  fillAmount: 0 | 0.5 | 1;
  size: number;
  isFavorite: boolean;
  burst?: boolean;
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

const getLeftHalfFromMouse = (
  e: React.MouseEvent<HTMLElement>,
  starIndex: number,
) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const isLeftHalf = x < rect.width / 2;

  return starIndex * 2 + (isLeftHalf ? 1 : 2);
};

const StarHalf: React.FC<StarHalfProps> = ({
  fillAmount,
  size,
  isFavorite,
  burst,
}) => {
  const clipId = useId();

  const fillClass = isFavorite ? 'fill-yellow-200' : 'fill-zinc-300';

  const animationStyle = isFavorite
    ? { animation: 'pulseGlow 1.6s ease-in-out infinite' }
    : {};

  return (
    <span
      className="relative inline-block"
      style={{ width: size, height: size }}
    >
      <StarIcon
        size={size}
        className="fill-zinc-700"
        stroke="none"
        fill="none"
      />
      {fillAmount > 0 && (
        <>
          {burst && fillAmount === 1 && (
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{
                animation: 'favBurst 0.4s ease-out',
              }}
            >
              <StarIcon size={size} className="fill-yellow-200" stroke="none" />
            </div>
          )}
          {isFavorite && fillAmount === 1 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <StarIcon
                size={size}
                strokeWidth={0}
                className="fill-yellow-200 drop-shadow-[0_0_8px_rgba(250,204,21,0.7)]"
                style={animationStyle}
              />
            </div>
          )}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="absolute left-0 top-0"
          >
            <defs>
              <clipPath id={clipId}>
                <rect
                  x="0"
                  y="0"
                  width={fillAmount === 1 ? size : size / 2}
                  height={size}
                />
              </clipPath>
            </defs>

            <foreignObject
              width={size}
              height={size}
              clipPath={`url(#${clipId})`}
            >
              <div className="h-full w-full">
                <StarIcon size={size} strokeWidth={0} className={fillClass} />
              </div>
            </foreignObject>
          </svg>
        </>
      )}
    </span>
  );
};

const RatingStars: React.FC<Props> = ({ value, onChange, size = 25 }) => {
  const [hover, setHover] = useState<number | null>(null);
  const [burstIndex, setBurstIndex] = useState<number | null>(null);

  const displayValue = hover ?? value.rating;

  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }, (_, i) => {
        const starBase = i * 2;
        const filledSteps = clamp(displayValue - starBase, 0, 2);
        const fillAmount = filledSteps === 0 ? 0 : filledSteps === 1 ? 0.5 : 1;

        return (
          <button
            key={i}
            type="button"
            className="cursor-pointer"
            onMouseMove={(e) => setHover(getLeftHalfFromMouse(e, i))}
            onMouseLeave={() => setHover(null)}
            onClick={(e) => {
              const next = getLeftHalfFromMouse(e, i);

              let rating = next;
              let isFavorite = value.isFavorite;

              let triggerBurst = false;

              if (next === value.rating) {
                if (next === 10 && !isFavorite) {
                  isFavorite = true;
                  triggerBurst = true;
                } else {
                  rating = 0;
                  isFavorite = false;
                }
              }

              if (rating !== 10) {
                isFavorite = false;
              }

              if (triggerBurst) {
                setBurstIndex(i);
                setTimeout(() => setBurstIndex(null), 400);
              }

              setHover(null);
              onChange({ rating, isFavorite });
            }}
          >
            <StarHalf
              fillAmount={fillAmount}
              size={size}
              isFavorite={value.isFavorite}
              burst={burstIndex === i}
            />
          </button>
        );
      })}
    </div>
  );
};

export { RatingStars };
