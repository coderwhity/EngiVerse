import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SkillTag } from '@/components/shared/SkillTag';
import {
  Search,
  Filter,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building,
  Loader2,
  Plus,
  Globe,
} from 'lucide-react';
import { demoJobs } from '@/data/demoData';

interface Job {
  id: string;
  title: string;
  company: string | null;
  description: string | null;
  requirements: string[];
  tech_stack: string[];
  location: string | null;
  salary_range: string | null;
  job_type: string;
  is_remote: boolean;
  created_at: string;
  recruiter: {
    full_name: string | null;
  } | null;
}

const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'];

export default function Jobs() {
  const { role } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [remoteOnly, setRemoteOnly] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const { data, error } = await supabase
      .from('jobs')
      .select(`
        *,
        recruiter:profiles!jobs_recruiter_id_fkey (
          full_name
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching jobs:', error);
    } else {
      setJobs(data as Job[] || []);
    }
    setLoading(false);
  };

  // Convert demo jobs for display when no real data
  const convertedDemoJobs = demoJobs.map(j => ({
    id: j.id,
    title: j.title,
    company: j.company,
    description: j.description,
    requirements: [],
    tech_stack: j.techStack,
    location: j.location,
    salary_range: j.salary,
    job_type: j.type,
    is_remote: j.isRemote,
    created_at: new Date().toISOString(),
    recruiter: null,
  }));

  const displayData = jobs.length > 0 ? jobs : convertedDemoJobs;

  const filteredJobs = displayData.filter((job) => {
    const matchesSearch =
      searchQuery === '' ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.tech_stack.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType =
      typeFilter === '' || job.job_type.toLowerCase() === typeFilter.toLowerCase();

    const matchesRemote = !remoteOnly || job.is_remote;

    return matchesSearch && matchesType && matchesRemote;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
          >
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">Job Board</h1>
              <p className="text-muted-foreground">
                Find your next engineering opportunity
              </p>
            </div>
            {role === 'recruiter' && (
              <Button asChild variant="hero">
                <Link to="/jobs/create">
                  <Plus className="w-4 h-4 mr-2" />
                  Post a Job
                </Link>
              </Button>
            )}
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
                  placeholder="Search jobs by title, company, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex flex-wrap gap-2">
                {jobTypes.map((type) => (
                  <Button
                    key={type}
                    variant={typeFilter === type ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
                    className="rounded-full"
                  >
                    {type}
                  </Button>
                ))}
              </div>
              <Button
                variant={remoteOnly ? 'default' : 'outline'}
                size="sm"
                onClick={() => setRemoteOnly(!remoteOnly)}
                className="rounded-full"
              >
                <Globe className="w-4 h-4 mr-1" />
                Remote Only
              </Button>
            </div>
          </motion.div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground">
              Showing <span className="text-foreground font-medium">{filteredJobs.length}</span> jobs
            </p>
          </div>

          {/* Jobs List */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredJobs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
              <p className="text-muted-foreground mb-6">
                {jobs.length === 0
                  ? 'No job postings yet. Check back later!'
                  : 'Try adjusting your filters'}
              </p>
              {jobs.length > 0 && (
                <Button onClick={() => { setSearchQuery(''); setTypeFilter(''); setRemoteOnly(false); }}>
                  Clear Filters
                </Button>
              )}
            </motion.div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="glass-card hover:border-primary/30 transition-all">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-4">
                            <div className="p-3 rounded-xl bg-primary/10">
                              <Building className="w-6 h-6 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-xl font-semibold mb-1">{job.title}</h3>
                              {job.company && (
                                <p className="text-muted-foreground">{job.company}</p>
                              )}
                              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                                {job.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    {job.location}
                                  </span>
                                )}
                                {job.is_remote && (
                                  <Badge variant="outline" className="text-cyan border-cyan">
                                    <Globe className="w-3 h-3 mr-1" />
                                    Remote
                                  </Badge>
                                )}
                                <Badge variant="secondary">{job.job_type}</Badge>
                                {job.salary_range && (
                                  <span className="flex items-center gap-1 text-green-500">
                                    <DollarSign className="w-4 h-4" />
                                    {job.salary_range}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {job.description && (
                            <p className="text-muted-foreground mt-4 line-clamp-2">
                              {job.description}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-1.5 mt-4">
                            {job.tech_stack.slice(0, 6).map((tech) => (
                              <SkillTag key={tech} skill={tech} size="sm" />
                            ))}
                            {job.tech_stack.length > 6 && (
                              <span className="text-xs text-muted-foreground px-2 py-0.5">
                                +{job.tech_stack.length - 6} more
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDate(job.created_at)}
                          </span>
                          <Button>Apply Now</Button>
                        </div>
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
