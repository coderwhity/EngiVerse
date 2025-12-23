import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { ProjectCard } from '@/components/shared/ProjectCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Filter, Sparkles, Loader2, LayoutGrid, List, Lock, LogIn } from 'lucide-react';
import { demoProjects } from '@/data/demoData';

type ProjectStatus = 'active' | 'stalled' | 'seeking_contributors' | 'completed';

interface Project {
  id: string;
  title: string;
  short_description: string | null;
  tech_stack: string[];
  status: ProjectStatus;
  stars: number;
  views: number;
  team_size: number;
  max_team_size: number;
  image_url: string | null;
  ai_quality_score: number | null;
  owner: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

const statusFilters: { value: ProjectStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Projects' },
  { value: 'active', label: 'Active' },
  { value: 'seeking_contributors', label: 'Seeking Contributors' },
  { value: 'stalled', label: 'Stalled' },
  { value: 'completed', label: 'Completed' },
];

const techFilters = ['React', 'Python', 'Node.js', 'TypeScript', 'AI/ML', 'Blockchain', 'Mobile', 'Cloud'];

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [techFilter, setTechFilter] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Limit projects for non-logged users
  const MAX_PROJECTS_GUEST = 6;

  useEffect(() => {
    fetchProjects();
  }, [statusFilter]);

  const fetchProjects = async () => {
    setLoading(true);
    
    let query = supabase
      .from('projects')
      .select(`
        id,
        title,
        short_description,
        tech_stack,
        status,
        stars,
        views,
        team_size,
        max_team_size,
        image_url,
        ai_quality_score,
        owner:profiles!projects_owner_id_fkey (
          full_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching projects:', error);
    } else {
      setProjects(data as Project[] || []);
    }
    setLoading(false);
  };

  // Convert demo projects for display when no real data
  const convertedDemoProjects = demoProjects.map(p => ({
    id: p.id,
    title: p.title,
    short_description: p.description,
    tech_stack: p.techStack,
    status: p.status as ProjectStatus,
    stars: p.stars,
    views: p.views,
    team_size: p.teamSize,
    max_team_size: p.maxTeamSize,
    image_url: null,
    ai_quality_score: p.matchScore,
    owner: {
      full_name: p.ownerName,
      avatar_url: p.ownerAvatar,
    },
  }));

  const displayData = projects.length > 0 ? projects : convertedDemoProjects;

  const filteredProjects = displayData.filter((project) => {
    const matchesSearch =
      searchQuery === '' ||
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.short_description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTech =
      techFilter.length === 0 ||
      techFilter.some((tech) =>
        project.tech_stack.some((t) => t.toLowerCase().includes(tech.toLowerCase()))
      );

    return matchesSearch && matchesTech;
  });

  // Limit for guests
  const displayedProjects = user 
    ? filteredProjects 
    : filteredProjects.slice(0, MAX_PROJECTS_GUEST);
  const hasMoreProjects = !user && filteredProjects.length > MAX_PROJECTS_GUEST;

  const toggleTechFilter = (tech: string) => {
    setTechFilter((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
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
            className="mb-8"
          >
            <h1 className="text-4xl font-bold gradient-text mb-2">Discover Projects</h1>
            <p className="text-muted-foreground">
              Find innovative engineering projects to contribute to or get inspired by
            </p>
          </motion.div>

          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 rounded-2xl mb-8 space-y-4"
          >
            {/* Search Bar */}
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search projects by name, description, or tech..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="w-5 h-5" />
              </Button>
              <div className="flex border border-border rounded-lg overflow-hidden">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid className="w-5 h-5" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('list')}
                >
                  <List className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2">
              {statusFilters.map((filter) => (
                <Button
                  key={filter.value}
                  variant={statusFilter === filter.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(filter.value)}
                  className="rounded-full"
                >
                  {filter.label}
                </Button>
              ))}
            </div>

            {/* Tech Filters */}
            <div className="flex flex-wrap gap-2">
              {techFilters.map((tech) => (
                <Badge
                  key={tech}
                  variant={techFilter.includes(tech) ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-primary/20 transition-colors"
                  onClick={() => toggleTechFilter(tech)}
                >
                  {tech}
                </Badge>
              ))}
            </div>
          </motion.div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground">
              Showing <span className="text-foreground font-medium">{displayedProjects.length}</span>
              {!user && filteredProjects.length > MAX_PROJECTS_GUEST && (
                <span> of {filteredProjects.length}</span>
              )}
              {' '}projects
            </p>
            {displayedProjects.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="w-4 h-4 text-primary" />
                AI-powered recommendations available
              </div>
            )}
          </div>

          {/* Projects Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No projects found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your filters or search query
              </p>
              <Button onClick={() => { setSearchQuery(''); setStatusFilter('all'); setTechFilter([]); }}>
                Clear Filters
              </Button>
            </motion.div>
          ) : (
            <>
              <motion.div
                layout
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                    : 'flex flex-col gap-4'
                }
              >
                <AnimatePresence>
                  {displayedProjects.map((project, index) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <ProjectCard
                        id={project.id}
                        title={project.title}
                        description={project.short_description || ''}
                        techStack={project.tech_stack}
                        status={project.status}
                        stars={project.stars}
                        teamSize={project.team_size}
                        maxTeamSize={project.max_team_size}
                        imageUrl={project.image_url || undefined}
                        matchScore={project.ai_quality_score || undefined}
                        ownerName={project.owner?.full_name || 'Anonymous'}
                        ownerAvatar={project.owner?.avatar_url || undefined}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* Sign Up CTA for guests */}
              {hasMoreProjects && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-12"
                >
                  <Card className="glass-card border-primary/30 bg-gradient-to-r from-primary/5 to-cyan/5">
                    <CardContent className="p-8 text-center">
                      <Lock className="w-12 h-12 text-primary mx-auto mb-4" />
                      <h2 className="text-2xl font-bold mb-2">
                        Unlock All {filteredProjects.length} Projects
                      </h2>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        Sign up for free to explore all projects, apply to contribute, and track your progress.
                      </p>
                      <Link to="/auth">
                        <Button variant="hero" size="lg" className="gap-2">
                          <LogIn className="w-4 h-4" />
                          Sign Up Free
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
