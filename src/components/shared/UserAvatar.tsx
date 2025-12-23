import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface UserAvatarProps {
  name: string;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  status?: 'online' | 'offline' | 'busy';
}

export function UserAvatar({ 
  name, 
  imageUrl, 
  size = 'md', 
  showStatus = false,
  status = 'offline'
}: UserAvatarProps) {
  const initials = (name || 'U')
    .split(' ')
    .map(n => n[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-lg',
  };

  const statusColors = {
    online: 'bg-green-500',
    offline: 'bg-gray-500',
    busy: 'bg-red-500',
  };

  return (
    <div className="relative">
      <Avatar className={cn(sizeClasses[size], 'border-2 border-border')}>
        <AvatarImage src={imageUrl} alt={name} />
        <AvatarFallback className="bg-gradient-to-br from-primary/50 to-cyan-500/50 text-foreground font-medium">
          {initials}
        </AvatarFallback>
      </Avatar>
      {showStatus && (
        <span 
          className={cn(
            'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background',
            statusColors[status]
          )}
        />
      )}
    </div>
  );
}
