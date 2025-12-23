import { cn } from '@/lib/utils';

type ProjectStatus = 'active' | 'stalled' | 'seeking' | 'completed';

interface StatusBadgeProps {
  status: ProjectStatus;
}

const statusConfig: Record<ProjectStatus, { label: string; className: string }> = {
  active: {
    label: 'Active',
    className: 'bg-green-500/20 text-green-400 border-green-500/40',
  },
  stalled: {
    label: 'Stalled',
    className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  },
  seeking: {
    label: 'Seeking Contributors',
    className: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
  },
  completed: {
    label: 'Completed',
    className: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        config.className
      )}
    >
      <span className={cn(
        'w-1.5 h-1.5 rounded-full',
        status === 'active' && 'status-active',
        status === 'stalled' && 'status-stalled',
        status === 'seeking' && 'status-seeking',
        status === 'completed' && 'status-completed'
      )} />
      {config.label}
    </span>
  );
}
