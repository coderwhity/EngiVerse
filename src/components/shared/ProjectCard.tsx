import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Eye, Users, GitBranch } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { SkillTag } from './SkillTag';
import { StatusBadge } from './StatusBadge';
import { MatchScore } from './MatchScore';
import { UserAvatar } from './UserAvatar';

interface ProjectCardProps {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  status: 'active' | 'stalled' | 'seeking_contributors' | 'completed';
  stars: number;
  views?: number;
  teamSize: number;
  maxTeamSize?: number;
  ownerName: string;
  ownerAvatar?: string;
  matchScore?: number;
  imageUrl?: string;
}

export function ProjectCard({
  id,
  title,
  description,
  techStack,
  status,
  stars,
  views = 0,
  teamSize,
  ownerName,
  ownerAvatar,
  matchScore,
  imageUrl,
}: ProjectCardProps) {
  const displayStatus = status === 'seeking_contributors' ? 'seeking' : status;
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <Link to={`/projects/${id}`}>
        <Card className="h-full overflow-hidden gradient-border glass-card hover:shadow-glow transition-shadow duration-300 group">
          {/* Image */}
          {imageUrl && (
            <div className="relative h-40 overflow-hidden">
              <img 
                src={imageUrl} 
                alt={title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              {matchScore && (
                <div className="absolute top-3 right-3">
                  <MatchScore score={matchScore} size="sm" showLabel={false} />
                </div>
              )}
            </div>
          )}

          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
                  {title}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <UserAvatar name={ownerName} imageUrl={ownerAvatar} size="sm" />
                  <span className="text-sm text-muted-foreground">{ownerName}</span>
                </div>
              </div>
              <StatusBadge status={displayStatus as 'active' | 'stalled' | 'seeking' | 'completed'} />
            </div>
          </CardHeader>

          <CardContent className="pb-3">
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {description}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {techStack.slice(0, 4).map((tech) => (
                <SkillTag key={tech} skill={tech} size="sm" variant="primary" />
              ))}
              {techStack.length > 4 && (
                <span className="text-xs text-muted-foreground px-2 py-0.5">
                  +{techStack.length - 4} more
                </span>
              )}
            </div>
          </CardContent>

          <CardFooter className="pt-0 border-t border-border/50">
            <div className="flex items-center justify-between w-full text-sm text-muted-foreground">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4" />
                  {stars}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {views}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{teamSize} members</span>
              </div>
            </div>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
