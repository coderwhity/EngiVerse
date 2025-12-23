import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  Star, 
  Zap, 
  Trophy, 
  Crown, 
  Flame,
  Rocket,
  Heart,
  Code,
  Users
} from 'lucide-react';

type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

interface AchievementBadgeProps {
  name: string;
  description: string;
  icon: string;
  rarity: Rarity;
  unlocked?: boolean;
  showAnimation?: boolean;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  star: Star,
  zap: Zap,
  trophy: Trophy,
  crown: Crown,
  flame: Flame,
  rocket: Rocket,
  heart: Heart,
  code: Code,
  users: Users,
};

const rarityStyles: Record<Rarity, string> = {
  common: 'badge-common',
  rare: 'badge-rare',
  epic: 'badge-epic',
  legendary: 'badge-legendary',
};

export function AchievementBadge({ 
  name, 
  description, 
  icon, 
  rarity, 
  unlocked = true,
  showAnimation = false 
}: AchievementBadgeProps) {
  const IconComponent = iconMap[icon] || Star;

  return (
    <motion.div
      initial={showAnimation ? { scale: 0, rotate: -180 } : false}
      animate={showAnimation ? { scale: 1, rotate: 0 } : false}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className={cn(
        'relative flex flex-col items-center p-4 rounded-xl border transition-all',
        unlocked ? rarityStyles[rarity] : 'bg-secondary/30 border-border/30 opacity-50',
        'hover:scale-105'
      )}
    >
      <div className={cn(
        'w-12 h-12 rounded-full flex items-center justify-center mb-2',
        unlocked ? 'bg-background/50' : 'bg-muted/20'
      )}>
        <IconComponent className={cn(
          'w-6 h-6',
          !unlocked && 'text-muted-foreground'
        )} />
      </div>
      <h4 className="text-sm font-semibold text-center">{name}</h4>
      <p className="text-xs text-muted-foreground text-center mt-1">{description}</p>
      <span className={cn(
        'text-[10px] uppercase tracking-wider mt-2 font-medium',
        rarity === 'common' && 'text-muted-foreground',
        rarity === 'rare' && 'text-blue-400',
        rarity === 'epic' && 'text-purple-400',
        rarity === 'legendary' && 'text-yellow-400'
      )}>
        {rarity}
      </span>
    </motion.div>
  );
}
