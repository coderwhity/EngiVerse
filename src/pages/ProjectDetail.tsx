import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { SkillTag } from '@/components/shared/SkillTag';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { MatchScore } from '@/components/shared/MatchScore';
import {
  Star,
  Eye,
  Users,
  Github,
  ExternalLink,
  ArrowLeft,
  Send,
  Brain,
  Sparkles,
  CheckCircle,
  Clock,
  Target,
  Loader2,
  FileText,
  Shield,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string | null;
  short_description: string | null;
  tech_stack: string[];
  required_skills: string[];
  status: string;
  category: string | null;
  github_url: string | null;
  demo_url: string | null;
  image_url: string | null;
  stars: number;
  views: number;
  team_size: number;
  max_team_size: number;
  ai_quality_score: number | null;
  ai_success_probability: number | null;
  ai_roadmap: any;
  ai_analysis: any;
  ai_pitch_deck: any;
  owner_id: string;
  created_at: string;
}

interface Owner {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [project, setProject] = useState<Project | null>(null);
  const [owner, setOwner] = useState<Owner | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  
  // AI loading states
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [plagiarismResult, setPlagiarismResult] = useState<any>(null);
  
  // Application form
  const [roleApplied, setRoleApplied] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [timeCommitment, setTimeCommitment] = useState('');

  useEffect(() => {
    if (id) {
      fetchProject();
      incrementViews();
    }
  }, [id]);

  useEffect(() => {
    if (id && user) {
      checkApplicationStatus();
      checkStarStatus();
    }
  }, [id, user]);

  const fetchProject = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching project:', error);
    } else if (data) {
      setProject(data);
      
      // Fetch owner
      const { data: ownerData } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .eq('id', data.owner_id)
        .single();
      
      if (ownerData) setOwner(ownerData);
    }
    setLoading(false);
  };

  const incrementViews = async () => {
    // Views increment handled server-side if needed
  };

  const checkApplicationStatus = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('applications')
      .select('id')
      .eq('project_id', id)
      .eq('applicant_id', user.id)
      .maybeSingle();
    
    setHasApplied(!!data);
  };

  const checkStarStatus = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('project_stars')
      .select('id')
      .eq('project_id', id)
      .eq('user_id', user.id)
      .maybeSingle();
    
    setIsStarred(!!data);
  };

  const handleStar = async () => {
    if (!user) {
      toast({ title: 'Please sign in to star projects', variant: 'destructive' });
      return;
    }

    if (isStarred) {
      await supabase
        .from('project_stars')
        .delete()
        .eq('project_id', id)
        .eq('user_id', user.id);
      setIsStarred(false);
      if (project) setProject({ ...project, stars: project.stars - 1 });
    } else {
      await supabase
        .from('project_stars')
        .insert({ project_id: id, user_id: user.id });
      setIsStarred(true);
      if (project) setProject({ ...project, stars: project.stars + 1 });
    }
  };

  const handleApply = async () => {
    if (!user) {
      toast({ title: 'Please sign in to apply', variant: 'destructive' });
      return;
    }

    if (!roleApplied.trim()) {
      toast({ title: 'Please specify the role you want to apply for', variant: 'destructive' });
      return;
    }

    setApplying(true);

    const { error } = await supabase.from('applications').insert({
      project_id: id,
      applicant_id: user.id,
      role_applied: roleApplied,
      cover_letter: coverLetter,
      time_commitment: timeCommitment,
    });

    if (error) {
      toast({ title: 'Failed to submit application', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Application submitted!', description: 'The project owner will review your application.' });
      setHasApplied(true);
    }

    setApplying(false);
  };

  const runAiAction = async (action: 'analyze' | 'roadmap' | 'pitch' | 'plagiarism') => {
    if (!id) return;
    
    setAiLoading(action);
    
    try {
      const response = await supabase.functions.invoke('analyze-project', {
        body: { projectId: id, action }
      });
      
      if (response.error) {
        throw new Error(response.error.message);
      }
      
      const data = response.data;
      
      if (data.error) {
        toast({ title: 'AI Error', description: data.error, variant: 'destructive' });
      } else {
        toast({ title: 'Success!', description: `${action.charAt(0).toUpperCase() + action.slice(1)} completed.` });
        
        if (action === 'plagiarism') {
          setPlagiarismResult(data.result);
        } else {
          // Refresh project data
          fetchProject();
        }
      }
    } catch (error: any) {
      console.error('AI action error:', error);
      toast({ title: 'Error', description: error.message || 'Failed to run AI analysis', variant: 'destructive' });
    } finally {
      setAiLoading(null);
    }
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

  if (!project) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center">
          <h1 className="text-2xl font-bold mb-4">Project not found</h1>
          <Button asChild>
            <Link to="/projects">Browse Projects</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const isOwner = user?.id === project.owner_id;
  const displayStatus = project.status === 'seeking_contributors' ? 'seeking' : project.status;

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Button variant="ghost" asChild className="mb-6">
            <Link to="/projects">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Projects
            </Link>
          </Button>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Project Header */}
              <Card className="glass-card overflow-hidden">
                {project.image_url && (
                  <div className="h-64 overflow-hidden">
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h1 className="text-3xl font-bold gradient-text mb-2">{project.title}</h1>
                      <div className="flex items-center gap-3">
                        {owner && (
                          <div className="flex items-center gap-2">
                            <UserAvatar name={owner.full_name || 'Anonymous'} imageUrl={owner.avatar_url || undefined} size="sm" />
                            <span className="text-muted-foreground">{owner.full_name || 'Anonymous'}</span>
                          </div>
                        )}
                        <StatusBadge status={displayStatus as any} />
                      </div>
                    </div>
                    {project.ai_quality_score && (
                      <MatchScore score={project.ai_quality_score} />
                    )}
                  </div>

                  <p className="text-muted-foreground mb-6">
                    {project.description || project.short_description}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-6 mb-6">
                    <button
                      onClick={handleStar}
                      className={`flex items-center gap-2 transition-colors ${
                        isStarred ? 'text-yellow-500' : 'text-muted-foreground hover:text-yellow-500'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${isStarred ? 'fill-current' : ''}`} />
                      <span>{project.stars}</span>
                    </button>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Eye className="w-5 h-5" />
                      <span>{project.views} views</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-5 h-5" />
                      <span>{project.team_size}/{project.max_team_size} members</span>
                    </div>
                  </div>

                  {/* Tech Stack */}
                  <div className="mb-4">
                    <h3 className="text-sm font-medium mb-2">Tech Stack</h3>
                    <div className="flex flex-wrap gap-2">
                      {project.tech_stack.map((tech) => (
                        <SkillTag key={tech} skill={tech} variant="primary" />
                      ))}
                    </div>
                  </div>

                  {/* Required Skills */}
                  {project.required_skills.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium mb-2">Required Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {project.required_skills.map((skill) => (
                          <SkillTag key={skill} skill={skill} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Links */}
                  <div className="flex gap-3 mt-6">
                    {project.github_url && (
                      <Button variant="outline" asChild>
                        <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                          <Github className="w-4 h-4 mr-2" />
                          GitHub
                        </a>
                      </Button>
                    )}
                    {project.demo_url && (
                      <Button variant="outline" asChild>
                        <a href={project.demo_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Live Demo
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Tabs */}
              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="flex-wrap h-auto">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="roadmap">AI Roadmap</TabsTrigger>
                  <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
                  <TabsTrigger value="pitch">Pitch Deck</TabsTrigger>
                  <TabsTrigger value="plagiarism">Plagiarism Check</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                  <Card className="glass-card">
                    <CardContent className="p-6">
                      <h3 className="text-lg font-semibold mb-4">About This Project</h3>
                      <p className="text-muted-foreground whitespace-pre-wrap">
                        {project.description || 'No detailed description available.'}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="roadmap">
                  <Card className="glass-card">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Target className="w-5 h-5 text-primary" />
                          <h3 className="text-lg font-semibold">90-Day Roadmap</h3>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => runAiAction('roadmap')}
                          disabled={aiLoading === 'roadmap'}
                        >
                          {aiLoading === 'roadmap' ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                          )}
                          {project.ai_roadmap ? 'Regenerate' : 'Generate'}
                        </Button>
                      </div>
                      {project.ai_roadmap ? (
                        <div className="space-y-4">
                          {Object.entries(project.ai_roadmap).filter(([key]) => key.toLowerCase().includes('phase')).map(([phase, tasks]: [string, any]) => (
                            <div key={phase} className="border-l-2 border-primary/30 pl-4">
                              <h4 className="font-medium text-primary mb-2">{phase}</h4>
                              {Array.isArray(tasks) ? (
                                <ul className="space-y-2">
                                  {tasks.map((task: string, i: number) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                      <CheckCircle className="w-4 h-4 text-muted-foreground/50 mt-0.5 flex-shrink-0" />
                                      <span>{task}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-sm text-muted-foreground">{String(tasks)}</p>
                              )}
                            </div>
                          ))}
                          {project.ai_roadmap.milestones && (
                            <div className="mt-6 pt-4 border-t border-border">
                              <h4 className="font-medium mb-3">Key Milestones</h4>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {project.ai_roadmap.milestones.map((m: any, i: number) => (
                                  <div key={i} className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                                    <span className="text-xs text-primary font-medium">Day {m.day}</span>
                                    <p className="text-sm mt-1">{m.milestone}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground mb-4">Generate an AI-powered 90-day roadmap</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="analysis">
                  <Card className="glass-card">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Brain className="w-5 h-5 text-cyan" />
                          <h3 className="text-lg font-semibold">AI Analysis</h3>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => runAiAction('analyze')}
                          disabled={aiLoading === 'analyze'}
                        >
                          {aiLoading === 'analyze' ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                          )}
                          {project.ai_analysis ? 'Re-analyze' : 'Analyze'}
                        </Button>
                      </div>
                      {project.ai_analysis && !project.ai_analysis.parseError ? (
                        <div className="space-y-6">
                          {/* Scores */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                              <p className="text-sm text-muted-foreground">Quality Score</p>
                              <p className="text-3xl font-bold text-primary">{project.ai_analysis.qualityScore || 'N/A'}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20">
                              <p className="text-sm text-muted-foreground">Success Probability</p>
                              <p className="text-3xl font-bold text-green-500">{project.ai_analysis.successProbability || 'N/A'}%</p>
                            </div>
                          </div>
                          
                          {/* Strengths */}
                          {project.ai_analysis.strengths && (
                            <div>
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-green-500" />
                                Strengths
                              </h4>
                              <ul className="space-y-1">
                                {project.ai_analysis.strengths.map((s: string, i: number) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {/* Improvements */}
                          {project.ai_analysis.improvements && (
                            <div>
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                Areas for Improvement
                              </h4>
                              <ul className="space-y-1">
                                {project.ai_analysis.improvements.map((s: string, i: number) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {/* Market & Technical */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 rounded-lg bg-muted/50">
                              <p className="text-xs text-muted-foreground mb-1">Market Potential</p>
                              <p className="text-sm font-medium">{project.ai_analysis.marketPotential}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-muted/50">
                              <p className="text-xs text-muted-foreground mb-1">Technical Complexity</p>
                              <p className="text-sm font-medium">{project.ai_analysis.technicalComplexity}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground mb-4">Get AI-powered insights about your project</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="pitch">
                  <Card className="glass-card">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-primary" />
                          <h3 className="text-lg font-semibold">Pitch Deck</h3>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => runAiAction('pitch')}
                          disabled={aiLoading === 'pitch'}
                        >
                          {aiLoading === 'pitch' ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                          )}
                          {project.ai_pitch_deck ? 'Regenerate' : 'Generate'}
                        </Button>
                      </div>
                      {project.ai_pitch_deck && !project.ai_pitch_deck.parseError ? (
                        <div className="space-y-6">
                          {/* Elevator Pitch */}
                          <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-cyan/10 border border-primary/20">
                            <h4 className="font-medium mb-2">Elevator Pitch</h4>
                            <p className="text-lg italic">{project.ai_pitch_deck.elevatorPitch}</p>
                          </div>
                          
                          {/* Problem & Solution */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {project.ai_pitch_deck.problem && (
                              <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/20">
                                <h4 className="font-medium text-red-400 mb-2">The Problem</h4>
                                <p className="text-sm text-muted-foreground">{project.ai_pitch_deck.problem.statement}</p>
                                {project.ai_pitch_deck.problem.impact && (
                                  <p className="text-xs text-muted-foreground mt-2 italic">{project.ai_pitch_deck.problem.impact}</p>
                                )}
                              </div>
                            )}
                            {project.ai_pitch_deck.solution && (
                              <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                                <h4 className="font-medium text-green-400 mb-2">Our Solution</h4>
                                <p className="text-sm text-muted-foreground">{project.ai_pitch_deck.solution.overview}</p>
                                {project.ai_pitch_deck.solution.uniqueness && (
                                  <p className="text-xs text-muted-foreground mt-2 italic">{project.ai_pitch_deck.solution.uniqueness}</p>
                                )}
                              </div>
                            )}
                          </div>
                          
                          {/* Value Proposition */}
                          {project.ai_pitch_deck.valueProposition && (
                            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                              <h4 className="font-medium mb-2">Value Proposition</h4>
                              <p className="text-muted-foreground">{project.ai_pitch_deck.valueProposition}</p>
                            </div>
                          )}
                          
                          {/* Competitive Advantages */}
                          {project.ai_pitch_deck.competitiveAdvantage && (
                            <div>
                              <h4 className="font-medium mb-2">Competitive Advantages</h4>
                              <div className="flex flex-wrap gap-2">
                                {project.ai_pitch_deck.competitiveAdvantage.map((adv: string, i: number) => (
                                  <Badge key={i} variant="secondary">{adv}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {/* Business Model */}
                          {project.ai_pitch_deck.businessModel && (
                            <div className="p-4 rounded-lg bg-muted/50">
                              <h4 className="font-medium mb-2">Business Model</h4>
                              {project.ai_pitch_deck.businessModel.revenueStreams && (
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {project.ai_pitch_deck.businessModel.revenueStreams.map((r: string, i: number) => (
                                    <Badge key={i} variant="outline">{r}</Badge>
                                  ))}
                                </div>
                              )}
                              {project.ai_pitch_deck.businessModel.pricingStrategy && (
                                <p className="text-sm text-muted-foreground">{project.ai_pitch_deck.businessModel.pricingStrategy}</p>
                              )}
                            </div>
                          )}
                          
                          {/* Call to Action */}
                          {project.ai_pitch_deck.callToAction && (
                            <div className="p-4 rounded-xl bg-gradient-to-r from-primary/20 to-cyan/20 border border-primary/30 text-center">
                              <p className="text-lg font-medium">{project.ai_pitch_deck.callToAction}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground mb-4">Generate an investor-ready pitch deck</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="plagiarism">
                  <Card className="glass-card">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Shield className="w-5 h-5 text-cyan" />
                          <h3 className="text-lg font-semibold">Plagiarism Check</h3>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => runAiAction('plagiarism')}
                          disabled={aiLoading === 'plagiarism'}
                        >
                          {aiLoading === 'plagiarism' ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                          )}
                          Check Originality
                        </Button>
                      </div>
                      {plagiarismResult && !plagiarismResult.parseError ? (
                        <div className="space-y-6">
                          {/* Originality Score */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className={`p-4 rounded-xl border ${
                              (plagiarismResult.originalityScore || 0) >= 80 
                                ? 'bg-green-500/10 border-green-500/20' 
                                : (plagiarismResult.originalityScore || 0) >= 50
                                ? 'bg-yellow-500/10 border-yellow-500/20'
                                : 'bg-red-500/10 border-red-500/20'
                            }`}>
                              <p className="text-sm text-muted-foreground">Originality Score</p>
                              <p className={`text-3xl font-bold ${
                                (plagiarismResult.originalityScore || 0) >= 80 
                                  ? 'text-green-500' 
                                  : (plagiarismResult.originalityScore || 0) >= 50
                                  ? 'text-yellow-500'
                                  : 'text-red-500'
                              }`}>{plagiarismResult.originalityScore || 'N/A'}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-muted/50 border border-border">
                              <p className="text-sm text-muted-foreground">Assessment</p>
                              <p className="text-lg font-medium">{plagiarismResult.overallAssessment || 'N/A'}</p>
                            </div>
                          </div>
                          
                          {/* Unique Aspects */}
                          {plagiarismResult.uniqueAspects && plagiarismResult.uniqueAspects.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                Unique Aspects
                              </h4>
                              <ul className="space-y-1">
                                {plagiarismResult.uniqueAspects.map((u: string, i: number) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                    {u}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {/* Similar Projects */}
                          {plagiarismResult.similarProjects && plagiarismResult.similarProjects.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                Similar Projects Found
                              </h4>
                              <div className="space-y-2">
                                {plagiarismResult.similarProjects.map((p: any, i: number) => (
                                  <div key={i} className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                                    <div className="flex items-center justify-between">
                                      <p className="font-medium">{p.name}</p>
                                      <Badge variant="outline">{p.similarity}</Badge>
                                    </div>
                                    {p.description && (
                                      <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {/* Verdict */}
                          {plagiarismResult.verdict && (
                            <div className="p-4 rounded-xl bg-muted/50 border border-border">
                              <h4 className="font-medium mb-2">Verdict</h4>
                              <p className="text-muted-foreground">{plagiarismResult.verdict}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground mb-4">Check your project for originality and potential similarities</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Apply Card */}
              {!isOwner && (
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Send className="w-5 h-5 text-primary" />
                      Apply to Contribute
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {hasApplied ? (
                      <div className="text-center py-4">
                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                        <p className="text-muted-foreground">You've already applied!</p>
                      </div>
                    ) : user ? (
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">Role *</label>
                          <Input
                            placeholder="e.g., Frontend Developer"
                            value={roleApplied}
                            onChange={(e) => setRoleApplied(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">Time Commitment</label>
                          <Input
                            placeholder="e.g., 10 hrs/week"
                            value={timeCommitment}
                            onChange={(e) => setTimeCommitment(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">Cover Letter</label>
                          <Textarea
                            placeholder="Why do you want to contribute?"
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            rows={4}
                          />
                        </div>
                        <Button
                          className="w-full"
                          variant="hero"
                          onClick={handleApply}
                          disabled={applying}
                        >
                          {applying ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Submit Application
                            </>
                          )}
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-muted-foreground mb-4">Sign in to apply</p>
                        <Button asChild>
                          <Link to="/auth">Sign In</Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Quick Stats */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Category</span>
                    <Badge variant="outline">{project.category || 'Uncategorized'}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Team Size</span>
                    <span>{project.team_size}/{project.max_team_size}</span>
                  </div>
                  {project.ai_success_probability && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Success Rate</span>
                      <span className="text-green-500">{project.ai_success_probability}%</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
