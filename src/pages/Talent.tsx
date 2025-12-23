import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { SkillTag } from '@/components/shared/SkillTag';
import {
  Search,
  Filter,
  Bookmark,
  BookmarkCheck,
  MapPin,
  Briefcase,
  Loader2,
  Users,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { demoCandidates } from '@/data/demoData';

interface Candidate {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  skills: string[];
  location: string | null;
  experience_level: string | null;
  is_available_for_hire: boolean;
  projectsCount?: number;
}

const skillFilters = [
  'React', 'Python', 'Node.js', 'TypeScript', 'AI/ML', 'DevOps', 'Mobile', 'Cloud'
];

const experienceLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function Talent() {
  const { user, role } = useAuth();
  const { toast } = useToast();
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState<string[]>([]);
  const [experienceFilter, setExperienceFilter] = useState<string>('');
  const [bookmarked, setBookmarked] = useState<string[]>([]);

  useEffect(() => {
    fetchCandidates();
    if (user && role === 'recruiter') {
      fetchBookmarks();
    }
  }, [user, role]);

  const fetchCandidates = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, bio, skills, location, experience_level, is_available_for_hire')
      .eq('is_available_for_hire', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching candidates:', error);
    } else {
      setCandidates(data || []);
    }
    setLoading(false);
  };

  const fetchBookmarks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('bookmarked_candidates')
      .select('candidate_id')
      .eq('recruiter_id', user.id);

    if (data) {
      setBookmarked(data.map((b) => b.candidate_id));
    }
  };

  const toggleBookmark = async (candidateId: string) => {
    if (!user) {
      toast({ title: 'Please sign in', variant: 'destructive' });
      return;
    }

    if (bookmarked.includes(candidateId)) {
      await supabase
        .from('bookmarked_candidates')
        .delete()
        .eq('recruiter_id', user.id)
        .eq('candidate_id', candidateId);
      setBookmarked(bookmarked.filter((id) => id !== candidateId));
      toast({ title: 'Removed from bookmarks' });
    } else {
      await supabase
        .from('bookmarked_candidates')
        .insert({ recruiter_id: user.id, candidate_id: candidateId });
      setBookmarked([...bookmarked, candidateId]);
      toast({ title: 'Added to bookmarks' });
    }
  };

  // Convert demo candidates for display when no real data
  const convertedDemoCandidates = demoCandidates.map(c => ({
    id: c.id,
    full_name: c.name,
    avatar_url: c.avatar,
    bio: c.bio,
    skills: c.skills,
    location: c.location,
    experience_level: c.experience,
    is_available_for_hire: c.available,
  }));

  const displayData = candidates.length > 0 ? candidates : convertedDemoCandidates;

  const filteredCandidates = displayData.filter((candidate) => {
    const matchesSearch =
      searchQuery === '' ||
      candidate.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSkill =
      skillFilter.length === 0 ||
      skillFilter.some((filter) =>
        candidate.skills.some((s) => s.toLowerCase().includes(filter.toLowerCase()))
      );

    const matchesExperience =
      experienceFilter === '' ||
      candidate.experience_level?.toLowerCase() === experienceFilter.toLowerCase();

    return matchesSearch && matchesSkill && matchesExperience;
  });

  const toggleSkillFilter = (skill: string) => {
    setSkillFilter((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-status-active/10 px-4 py-2 rounded-full text-sm text-status-active mb-4">
              <Users className="w-4 h-4" />
              Discover Engineering Talent
            </div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Talent Pool</h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              Find skilled engineers for your projects and job opportunities
            </p>
          </motion.div>

          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 rounded-2xl mb-8 space-y-4"
          >
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search by name or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skillFilters.map((skill) => (
                <Badge
                  key={skill}
                  variant={skillFilter.includes(skill) ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-primary/20 transition-colors"
                  onClick={() => toggleSkillFilter(skill)}
                >
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {experienceLevels.map((level) => (
                <Button
                  key={level}
                  variant={experienceFilter === level ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExperienceFilter(experienceFilter === level ? '' : level)}
                  className="rounded-full"
                >
                  {level}
                </Button>
              ))}
            </div>
          </motion.div>

          {/* Results */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredCandidates.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No candidates found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your filters
              </p>
              <Button onClick={() => { setSearchQuery(''); setSkillFilter([]); setExperienceFilter(''); }}>
                Clear Filters
              </Button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCandidates.map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="glass-card h-full hover:border-primary/30 transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <Link to={`/profile/${candidate.id}`} className="flex items-center gap-3 group">
                          <UserAvatar
                            name={candidate.full_name || 'User'}
                            imageUrl={candidate.avatar_url || undefined}
                            size="lg"
                          />
                          <div>
                            <h3 className="font-semibold group-hover:text-primary transition-colors">
                              {candidate.full_name || 'Anonymous'}
                            </h3>
                            {candidate.location && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {candidate.location}
                              </p>
                            )}
                          </div>
                        </Link>
                        {role === 'recruiter' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleBookmark(candidate.id)}
                          >
                            {bookmarked.includes(candidate.id) ? (
                              <BookmarkCheck className="w-5 h-5 text-primary fill-primary" />
                            ) : (
                              <Bookmark className="w-5 h-5" />
                            )}
                          </Button>
                        )}
                      </div>

                      {candidate.experience_level && (
                        <Badge variant="outline" className="mb-3">
                          <Briefcase className="w-3 h-3 mr-1" />
                          {candidate.experience_level}
                        </Badge>
                      )}

                      {candidate.bio && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                          {candidate.bio}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.slice(0, 5).map((skill) => (
                          <SkillTag key={skill} skill={skill} size="sm" />
                        ))}
                        {candidate.skills.length > 5 && (
                          <span className="text-xs text-muted-foreground px-2 py-0.5">
                            +{candidate.skills.length - 5} more
                          </span>
                        )}
                      </div>

                      <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                        <Badge variant={candidate.is_available_for_hire ? 'default' : 'secondary'}>
                          {candidate.is_available_for_hire ? 'Available' : 'Not Available'}
                        </Badge>
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/profile/${candidate.id}`}>View Profile</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
