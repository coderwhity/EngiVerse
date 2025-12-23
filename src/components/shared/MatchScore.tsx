import { cn } from '@/lib/utils';

interface MatchScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function MatchScore({ score, size = 'md', showLabel = true }: MatchScoreProps) {
  const sizes = {
    sm: { container: 40, stroke: 3, text: 'text-xs' },
    md: { container: 60, stroke: 4, text: 'text-sm' },
    lg: { container: 80, stroke: 5, text: 'text-base' },
  };

  const { container, stroke, text } = sizes[size];
  const radius = (container - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return 'hsl(142 71% 45%)'; // green
    if (score >= 60) return 'hsl(186 100% 50%)'; // cyan
    if (score >= 40) return 'hsl(38 92% 50%)'; // yellow
    return 'hsl(0 84% 60%)'; // red
  };

  return (
    <div className="match-score-ring flex flex-col items-center gap-1">
      <div className="relative" style={{ width: container, height: container }}>
        <svg width={container} height={container}>
          {/* Background circle */}
          <circle
            cx={container / 2}
            cy={container / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--secondary))"
            strokeWidth={stroke}
          />
          {/* Progress circle */}
          <circle
            cx={container / 2}
            cy={container / 2}
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            style={{
              filter: `drop-shadow(0 0 6px ${getColor()})`,
              transition: 'stroke-dashoffset 0.5s ease-out',
            }}
          />
        </svg>
        <div className={cn('absolute inset-0 flex items-center justify-center font-bold', text)}>
          {score}%
        </div>
      </div>
      {showLabel && (
        <span className="text-xs text-muted-foreground">Match</span>
      )}
    </div>
  );
}
