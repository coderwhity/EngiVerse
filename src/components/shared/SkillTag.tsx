import { cn } from '@/lib/utils';

interface SkillTagProps {
  skill: string;
  variant?: 'default' | 'primary' | 'accent';
  size?: 'sm' | 'md';
}

export function SkillTag({ skill, variant = 'default', size = 'md' }: SkillTagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium transition-colors',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs',
        variant === 'default' && 'skill-tag',
        variant === 'primary' && 'skill-tag-primary',
        variant === 'accent' && 'skill-tag-accent'
      )}
    >
      {skill}
    </span>
  );
}
