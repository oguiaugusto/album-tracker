import React, { useId, useState } from 'react';
import { StarIcon } from 'lucide-react';

type Props = {
  value: number;
  onChange: (x: number) => void;
  size?: number;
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

const StarHalf: React.FC<{ fillAmount: 0 | 0.5 | 1; size: number }> = ({
  fillAmount,
  size,
}) => {
  const clipId = useId();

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
              <StarIcon
                size={size}
                strokeWidth={0}
                className="fill-zinc-200"
                stroke="none"
                fill="none"
              />
            </div>
          </foreignObject>
        </svg>
      )}
    </span>
  );
};

const RatingStars: React.FC<Props> = ({ value, onChange, size = 25 }) => {
  const [hover, setHover] = useState<number | null>(null);
  const displayValue = hover ?? value;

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
              const final = next === value ? 0 : next;
              onChange(final);
            }}
          >
            <StarHalf fillAmount={fillAmount} size={size} />
          </button>
        );
      })}
    </div>
  );
};

export { RatingStars };
