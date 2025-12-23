import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { SkillTag } from '@/components/shared/SkillTag';
import {
  Search,
  Star,
  Clock,
  DollarSign,
  Calendar,
  GraduationCap,
  Loader2,
  Filter,
} from 'lucide-react';
import { demoMentors } from '@/data/demoData';

interface MentorProfile {
  id: string;
  user_id: string;
  expertise: string[];
  hourly_rate: number;
  total_sessions: number;
  average_rating: number;
  bio: string | null;
  profile: {
    full_name: string | null;
    avatar_url: string | null;
    location: string | null;
  } | null;
}

const expertiseFilters = [
  'Frontend', 'Backend', 'DevOps', 'AI/ML', 'Mobile', 'System Design', 'Career'
];

export default function Mentors() {
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expertiseFilter, setExpertiseFilter] = useState<string[]>([]);

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    const { data, error } = await supabase
      .from('mentor_profiles')
      .select(`
        *,
        profile:profiles!mentor_profiles_user_id_fkey (
          full_name,
          avatar_url,
          location
        )
      `)
      .order('average_rating', { ascending: false });

    if (error) {
      console.error('Error fetching mentors:', error);
    } else {
      setMentors(data as MentorProfile[] || []);
    }
    setLoading(false);
  };

  // Convert demo mentors for display when no real data
  const convertedDemoMentors = demoMentors.map(m => ({
    id: m.id,
    user_id: m.id,
    expertise: m.expertise,
    hourly_rate: m.hourlyRate,
    total_sessions: m.totalSessions,
    average_rating: m.rating,
    bio: m.bio,
    profile: {
      full_name: m.name,
      avatar_url: m.avatar,
      location: m.location,
    },
  }));

  const displayData = mentors.length > 0 ? mentors : convertedDemoMentors;

  const filteredMentors = displayData.filter((mentor) => {
    const matchesSearch =
      searchQuery === '' ||
      mentor.profile?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.expertise.some((e) => e.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesExpertise =
      expertiseFilter.length === 0 ||
      expertiseFilter.some((filter) =>
        mentor.expertise.some((e) => e.toLowerCase().includes(filter.toLowerCase()))
      );

    return matchesSearch && matchesExpertise;
  });

  const toggleExpertiseFilter = (expertise: string) => {
    setExpertiseFilter((prev) =>
      prev.includes(expertise) ? prev.filter((e) => e !== expertise) : [...prev, expertise]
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
            <div className="inline-flex items-center gap-2 bg-cyan/10 px-4 py-2 rounded-full text-sm text-cyan mb-4">
              <GraduationCap className="w-4 h-4" />
              Expert Guidance Awaits
            </div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Mentor Marketplace</h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              Connect with experienced engineers for personalized mentorship sessions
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
                  placeholder="Search mentors by name or expertise..."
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
              {expertiseFilters.map((expertise) => (
                <Badge
                  key={expertise}
                  variant={expertiseFilter.includes(expertise) ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-primary/20 transition-colors"
                  onClick={() => toggleExpertiseFilter(expertise)}
                >
                  {expertise}
                </Badge>
              ))}
            </div>
          </motion.div>

          {/* Mentors Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredMentors.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <GraduationCap className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No mentors found</h3>
              <p className="text-muted-foreground mb-6">
                {mentors.length === 0
                  ? 'Be the first to become a mentor!'
                  : 'Try adjusting your filters'}
              </p>
              <Button onClick={() => { setSearchQuery(''); setExpertiseFilter([]); }}>
                Clear Filters
              </Button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMentors.map((mentor, index) => (
                <motion.div
                  key={mentor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="glass-card h-full hover:border-primary/30 transition-all">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <UserAvatar
                          name={mentor.profile?.full_name || 'Mentor'}
                          imageUrl={mentor.profile?.avatar_url || undefined}
                          size="lg"
                        />
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">
                            {mentor.profile?.full_name || 'Anonymous Mentor'}
                          </CardTitle>
                          {mentor.profile?.location && (
                            <p className="text-sm text-muted-foreground">{mentor.profile.location}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-sm font-medium">
                              {mentor.average_rating?.toFixed(1) || 'New'}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              ({mentor.total_sessions} sessions)
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {mentor.bio && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{mentor.bio}</p>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        {mentor.expertise.slice(0, 4).map((skill) => (
                          <SkillTag key={skill} skill={skill} size="sm" />
                        ))}
                        {mentor.expertise.length > 4 && (
                          <span className="text-xs text-muted-foreground px-2 py-0.5">
                            +{mentor.expertise.length - 4} more
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="flex items-center gap-2 text-sm">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <span className="font-medium">{mentor.hourly_rate} credits/hr</span>
                        </div>
                        <Button size="sm">
                          <Calendar className="w-4 h-4 mr-2" />
                          Book Session
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {/* Become a Mentor CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-16"
          >
            <Card className="glass-card border-cyan/30 bg-gradient-to-r from-cyan/5 to-primary/5">
              <CardContent className="p-8 text-center">
                <GraduationCap className="w-12 h-12 text-cyan mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Share Your Expertise</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Become a mentor and help the next generation of engineers while earning credits
                </p>
                <Button variant="cyan" size="lg">
                  Become a Mentor
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
