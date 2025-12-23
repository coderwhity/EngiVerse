import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  Brain, 
  Users, 
  Trophy, 
  Zap, 
  GitBranch,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '@/components/shared/ProjectCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { demoProjects } from '@/data/demoData';

interface FeaturedProject {
  id: string;
  title: string;
  short_description: string | null;
  tech_stack: string[];
  status: string;
  stars: number;
  team_size: number;
  owner: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Matching',
    description: 'Our AI analyzes your skills and interests to find the perfect projects for you.',
  },
  {
    icon: GitBranch,
    title: 'Project Revival',
    description: 'Revive stalled projects with AI-generated roadmaps and contributor recommendations.',
  },
  {
    icon: Users,
    title: 'Smart Team Building',
    description: 'Find complementary team members based on skill gaps and collaboration history.',
  },
  {
    icon: Trophy,
    title: 'Gamified Experience',
    description: 'Earn credits, unlock achievements, and climb the leaderboards as you contribute.',
  },
];

const stats = [
  { value: '15K+', label: 'Projects' },
  { value: '50K+', label: 'Engineers' },
  { value: '2.5M+', label: 'Contributions' },
  { value: '98%', label: 'Match Rate' },
];

export default function Index() {
  const { user } = useAuth();
  const [featuredProjects, setFeaturedProjects] = useState<FeaturedProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProjects();
  }, []);

  const fetchFeaturedProjects = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        id,
        title,
        short_description,
        tech_stack,
        status,
        stars,
        team_size,
        owner:profiles!projects_owner_id_fkey (
          full_name,
          avatar_url
        )
      `)
      .eq('is_featured', true)
      .order('stars', { ascending: false })
      .limit(3);

    if (!error && data && data.length > 0) {
      setFeaturedProjects(data as FeaturedProject[]);
    }
    setLoading(false);
  };

  const displayProjects = featuredProjects.length > 0 
    ? featuredProjects.map(p => ({
        id: p.id,
        title: p.title,
        description: p.short_description || '',
        techStack: p.tech_stack || [],
        status: p.status as 'active' | 'stalled' | 'completed' | 'seeking_contributors',
        stars: p.stars || 0,
        teamSize: p.team_size || 1,
        ownerName: p.owner?.full_name || 'Anonymous',
        ownerAvatar: p.owner?.avatar_url || undefined,
      }))
    : demoProjects.slice(0, 3);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/20 rounded-full blur-[100px]" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-primary/30 mb-6"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm">AI-Powered Engineering Marketplace</span>
            </motion.div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Build the Future,{' '}
              <span className="gradient-text">Together</span>
            </h1>

            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Connect with engineers worldwide. Collaborate on innovative projects. 
              Let AI match you with opportunities that accelerate your career.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/projects">
                <Button variant="hero" size="xl" className="gap-2">
                  <Rocket className="h-5 w-5" />
                  Explore Projects
                </Button>
              </Link>
              {!user && (
                <Link to="/auth">
                  <Button variant="glass" size="xl" className="gap-2">
                    Get Started Free
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              )}
              {user && (
                <Link to="/dashboard">
                  <Button variant="glass" size="xl" className="gap-2">
                    Go to Dashboard
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              )}
            </div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold gradient-text">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Powered by <span className="gradient-text">Intelligence</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our AI understands your skills, analyzes projects, and creates perfect matches.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass-card p-6 rounded-xl border border-border/50 hover:border-primary/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-24 bg-card/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">
                Featured <span className="gradient-text">Projects</span>
              </h2>
              <p className="text-muted-foreground">Discover projects matched to your skills</p>
            </div>
            <Link to="/projects">
              <Button variant="outline" className="gap-2">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProjects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <ProjectCard {...project} />
              </motion.div>
            ))}
          </div>

          {!user && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <p className="text-muted-foreground mb-4">
                Sign up to see all projects and apply to collaborate
              </p>
              <Link to="/auth">
                <Button variant="cyan">
                  Create Free Account
                </Button>
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-cyan-500/10" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to Start Your <span className="gradient-text">Journey</span>?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of engineers building the future. Get matched with projects, 
              earn credits, and accelerate your career.
            </p>
            {!user ? (
              <Link to="/auth">
                <Button variant="hero" size="xl" className="gap-2">
                  <Zap className="h-5 w-5" />
                  Join EngiVerse Today
                </Button>
              </Link>
            ) : (
              <Link to="/create-project">
                <Button variant="hero" size="xl" className="gap-2">
                  <Sparkles className="h-5 w-5" />
                  Create Your Project
                </Button>
              </Link>
            )}
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
