import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import {
  Rocket,
  Users,
  Star,
  Coins,
  TrendingUp,
  Plus,
  ArrowRight,
  Briefcase,
  GraduationCap,
  Shield,
  Loader2,
} from 'lucide-react';

interface DashboardStats {
  projectsCount: number;
  applicationsCount: number;
  starsReceived: number;
  credits: number;
}

export default function Dashboard() {
  const { user, profile, role, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    projectsCount: 0,
    applicationsCount: 0,
    starsReceived: 0,
    credits: 100,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    if (!user) return;

    const [projectsRes, applicationsRes] = await Promise.all([
      supabase.from('projects').select('id, stars').eq('owner_id', user.id),
      supabase.from('applications').select('id').eq('applicant_id', user.id),
    ]);

    const projects = projectsRes.data || [];
    const totalStars = projects.reduce((acc, p) => acc + (p.stars || 0), 0);

    setStats({
      projectsCount: projects.length,
      applicationsCount: applicationsRes.data?.length || 0,
      starsReceived: totalStars,
      credits: profile?.credits || 100,
    });
    setLoadingStats(false);
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const roleConfig = {
    student: { icon: Rocket, color: 'text-primary', label: 'Student' },
    mentor: { icon: GraduationCap, color: 'text-cyan', label: 'Mentor' },
    recruiter: { icon: Briefcase, color: 'text-status-active', label: 'Recruiter' },
    admin: { icon: Shield, color: 'text-status-stalled', label: 'Admin' },
  };

  const currentRole = role || 'student';
  const RoleIcon = roleConfig[currentRole].icon;

  const statCards = [
    { title: 'My Projects', value: stats.projectsCount, icon: Rocket, color: 'text-primary' },
    { title: 'Applications', value: stats.applicationsCount, icon: Users, color: 'text-cyan' },
    { title: 'Stars Received', value: stats.starsReceived, icon: Star, color: 'text-yellow-500' },
    { title: 'Credits', value: stats.credits, icon: Coins, color: 'text-status-active' },
  ];

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Welcome Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg bg-card ${roleConfig[currentRole].color}`}>
                <RoleIcon className="w-6 h-6" />
              </div>
              <span className="text-sm text-muted-foreground font-medium uppercase tracking-wider">
                {roleConfig[currentRole].label} Dashboard
              </span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">
              Welcome back, <span className="gradient-text">{profile?.full_name || 'Engineer'}</span>!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your projects and collaborations
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="glass-card border-border/50 hover:border-primary/30 transition-colors">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">
                      {loadingStats ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        stat.value
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
          >
            <Card className="glass-card border-border/50 hover:border-primary/30 transition-all cursor-pointer group">
              <Link to="/create-project">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Plus className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">Create New Project</h3>
                      <p className="text-sm text-muted-foreground">Start building something amazing</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="glass-card border-border/50 hover:border-cyan/30 transition-all cursor-pointer group">
              <Link to="/projects">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-cyan/10 group-hover:bg-cyan/20 transition-colors">
                      <TrendingUp className="w-6 h-6 text-cyan" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">Discover Projects</h3>
                      <p className="text-sm text-muted-foreground">Find projects to contribute to</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-cyan group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="glass-card border-border/50 hover:border-status-active/30 transition-all cursor-pointer group">
              <Link to="/leaderboard">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-status-active/10 group-hover:bg-status-active/20 transition-colors">
                      <Star className="w-6 h-6 text-status-active" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">Leaderboard</h3>
                      <p className="text-sm text-muted-foreground">See top contributors</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-status-active group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Link>
            </Card>
          </motion.div>

          {/* Role-specific Content */}
          {currentRole === 'mentor' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-cyan" />
                    Mentor Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Manage your mentorship sessions and track your impact.
                  </p>
                  <Button asChild>
                    <Link to="/mentors">Go to Mentor Hub</Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {currentRole === 'recruiter' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-status-active" />
                    Recruiter Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Discover talented engineers and post job opportunities.
                  </p>
                  <div className="flex gap-3">
                    <Button asChild>
                      <Link to="/talent">Browse Talent</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link to="/jobs/create">Post a Job</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}
