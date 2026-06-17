import { Star, StarHalf } from 'lucide-react';

interface StarRatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (value: number) => void;
}

const sizeMap = {
  sm: 'h-3.5 w-3.5',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

export default function StarRating({
  value,
  max = 5,
  size = 'md',
  interactive = false,
  onChange,
}: StarRatingProps) {
  const iconSize = sizeMap[size];
  const stars = [];

  for (let i = 1; i <= max; i++) {
    const filled = i <= Math.floor(value);
    const half = !filled && i === Math.ceil(value) && value % 1 >= 0.25;

    stars.push(
      <button
        key={i}
        type="button"
        disabled={!interactive}
        onClick={() => interactive && onChange?.(i)}
        className={`inline-flex ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
      >
        {filled ? (
          <Star className={`${iconSize} fill-amber-400 text-amber-400`} />
        ) : half ? (
          <StarHalf className={`${iconSize} fill-amber-400 text-amber-400`} />
        ) : (
          <Star className={`${iconSize} text-gray-600`} />
        )}
      </button>
    );
  }

  return <div className="inline-flex items-center gap-0.5">{stars}</div>;
}
