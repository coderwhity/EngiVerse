import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  ArrowLeft,
  Briefcase,
  Building,
  MapPin,
  DollarSign,
  Plus,
  X,
  Loader2,
} from 'lucide-react';

const jobTypes = ['full-time', 'part-time', 'contract', 'internship'];

const suggestedTech = [
  'React', 'TypeScript', 'Python', 'Node.js', 'AWS', 'Docker', 'Kubernetes',
  'PostgreSQL', 'MongoDB', 'GraphQL', 'Go', 'Rust', 'Java', 'C++',
];

export default function CreateJob() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [jobType, setJobType] = useState('full-time');
  const [isRemote, setIsRemote] = useState(false);
  const [techStack, setTechStack] = useState<string[]>([]);
  const [requirements, setRequirements] = useState<string[]>([]);
  const [customTech, setCustomTech] = useState('');
  const [customReq, setCustomReq] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (role !== 'recruiter') {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center">
          <Briefcase className="w-16 h-16 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Recruiter Access Only</h1>
          <p className="text-muted-foreground mb-4">
            You need to be a recruiter to post jobs.
          </p>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </Layout>
    );
  }

  const addTech = (tech: string) => {
    if (!techStack.includes(tech)) {
      setTechStack([...techStack, tech]);
    }
  };

  const removeTech = (tech: string) => {
    setTechStack(techStack.filter((t) => t !== tech));
  };

  const addCustomTech = () => {
    if (customTech.trim() && !techStack.includes(customTech.trim())) {
      setTechStack([...techStack, customTech.trim()]);
      setCustomTech('');
    }
  };

  const addRequirement = () => {
    if (customReq.trim()) {
      setRequirements([...requirements, customReq.trim()]);
      setCustomReq('');
    }
  };

  const removeRequirement = (req: string) => {
    setRequirements(requirements.filter((r) => r !== req));
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({ title: 'Please sign in', variant: 'destructive' });
      return;
    }

    if (!title.trim()) {
      toast({ title: 'Job title is required', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase.from('jobs').insert({
      recruiter_id: user.id,
      title,
      company: company || null,
      description: description || null,
      location: location || null,
      salary_range: salaryRange || null,
      job_type: jobType,
      is_remote: isRemote,
      tech_stack: techStack,
      requirements,
    });

    if (error) {
      toast({ title: 'Failed to create job', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Job posted successfully!' });
      navigate('/jobs');
    }

    setIsSubmitting(false);
  };

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-6 h-6 text-primary" />
                  Post a New Job
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Senior Frontend Developer"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Company Name</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="company"
                        placeholder="Your company"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Job Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the role, responsibilities, and what you're looking for..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="location"
                        placeholder="e.g., San Francisco, CA"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salary">Salary Range</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="salary"
                        placeholder="e.g., $120k - $150k"
                        value={salaryRange}
                        onChange={(e) => setSalaryRange(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                {/* Job Type and Remote */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className="space-y-2">
                    <Label>Job Type</Label>
                    <div className="flex flex-wrap gap-2">
                      {jobTypes.map((type) => (
                        <Button
                          key={type}
                          type="button"
                          variant={jobType === type ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setJobType(type)}
                          className="capitalize"
                        >
                          {type}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="remote"
                      checked={isRemote}
                      onCheckedChange={setIsRemote}
                    />
                    <Label htmlFor="remote">Remote Friendly</Label>
                  </div>
                </div>

                {/* Tech Stack */}
                <div className="space-y-2">
                  <Label>Tech Stack</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {suggestedTech.map((tech) => (
                      <Badge
                        key={tech}
                        variant={techStack.includes(tech) ? 'default' : 'outline'}
                        className="cursor-pointer hover:bg-primary/20 transition-colors"
                        onClick={() =>
                          techStack.includes(tech) ? removeTech(tech) : addTech(tech)
                        }
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add custom technology..."
                      value={customTech}
                      onChange={(e) => setCustomTech(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addCustomTech()}
                    />
                    <Button type="button" variant="outline" onClick={addCustomTech}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Requirements */}
                <div className="space-y-2">
                  <Label>Requirements</Label>
                  {requirements.length > 0 && (
                    <ul className="space-y-2 mb-2">
                      {requirements.map((req, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <span className="flex-1">{req}</span>
                          <button
                            onClick={() => removeRequirement(req)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a requirement..."
                      value={customReq}
                      onChange={(e) => setCustomReq(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addRequirement()}
                    />
                    <Button type="button" variant="outline" onClick={addRequirement}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Submit */}
                <Button
                  className="w-full"
                  variant="hero"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-4 h-4 mr-2" />
                      Post Job
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
