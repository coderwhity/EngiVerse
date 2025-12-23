import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Rocket,
  Code,
  Users,
  Image,
  Github,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Plus,
} from 'lucide-react';

const steps = [
  { id: 1, title: 'Basic Info', icon: Rocket },
  { id: 2, title: 'Tech Stack', icon: Code },
  { id: 3, title: 'Team Needs', icon: Users },
  { id: 4, title: 'Media & Links', icon: Image },
];

const suggestedTech = [
  'React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'MongoDB',
  'AWS', 'Docker', 'GraphQL', 'Next.js', 'TensorFlow', 'Rust',
  'Go', 'Kubernetes', 'Redis', 'Firebase', 'Vue.js', 'Flutter',
];

const suggestedSkills = [
  'Frontend Development', 'Backend Development', 'UI/UX Design',
  'DevOps', 'Machine Learning', 'Data Science', 'Mobile Development',
  'Cloud Architecture', 'Database Design', 'API Development',
];

const categories = [
  'Web Application', 'Mobile App', 'AI/ML Project', 'DevTools',
  'Open Source', 'Blockchain', 'IoT', 'Game Development', 'SaaS',
];

export default function CreateProject() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!user) {
    return null;
  }

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [category, setCategory] = useState('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [customTech, setCustomTech] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [maxTeamSize, setMaxTeamSize] = useState(5);
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');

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

  const addSkill = (skill: string) => {
    if (!requiredSkills.includes(skill)) {
      setRequiredSkills([...requiredSkills, skill]);
    }
  };

  const removeSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter((s) => s !== skill));
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !requiredSkills.includes(customSkill.trim())) {
      setRequiredSkills([...requiredSkills, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in to create a project.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    const { data, error } = await supabase
      .from('projects')
      .insert({
        owner_id: user.id,
        title,
        description,
        short_description: shortDescription,
        category,
        tech_stack: techStack,
        required_skills: requiredSkills,
        max_team_size: maxTeamSize,
        github_url: githubUrl || null,
        demo_url: demoUrl || null,
        image_url: imageUrl || null,
        status: 'active',
      })
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error creating project',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      // Award credits for creating project
      await supabase.from('credit_transactions').insert({
        user_id: user.id,
        amount: 50,
        type: 'project_created',
        description: `Created project: ${title}`,
      });

      toast({
        title: 'Project created!',
        description: 'You earned 50 credits for creating a project.',
      });
      navigate(`/projects/${data.id}`);
    }

    setIsSubmitting(false);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return title.trim() && shortDescription.trim() && category;
      case 2:
        return techStack.length > 0;
      case 3:
        return requiredSkills.length > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold gradient-text">Create New Project</h1>
            <p className="text-muted-foreground mt-1">
              Share your idea and find collaborators
            </p>
          </motion.div>

          {/* Progress Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center justify-between mb-8"
          >
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    currentStep >= step.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span
                  className={`ml-2 text-sm font-medium hidden sm:inline ${
                    currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div
                    className={`w-12 h-0.5 mx-4 ${
                      currentStep > step.id ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                )}
              </div>
            ))}
          </motion.div>

          {/* Form Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-8 rounded-2xl"
          >
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label htmlFor="title">Project Title *</Label>
                    <Input
                      id="title"
                      placeholder="e.g., AI-Powered Code Review Tool"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shortDescription">Short Description * (one liner)</Label>
                    <Input
                      id="shortDescription"
                      placeholder="e.g., Automated code review powered by GPT-4"
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                      maxLength={150}
                    />
                    <p className="text-xs text-muted-foreground">{shortDescription.length}/150</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Full Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your project in detail..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={5}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <Badge
                          key={cat}
                          variant={category === cat ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-primary/20 transition-colors"
                          onClick={() => setCategory(cat)}
                        >
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label>Tech Stack *</Label>
                    <p className="text-sm text-muted-foreground">
                      Select the technologies used in your project
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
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
                          {techStack.includes(tech) && (
                            <X className="w-3 h-3 ml-1" />
                          )}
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

                    {techStack.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium mb-2">Selected ({techStack.length}):</p>
                        <div className="flex flex-wrap gap-2">
                          {techStack.map((tech) => (
                            <Badge key={tech} variant="secondary" className="pr-1">
                              {tech}
                              <button
                                onClick={() => removeTech(tech)}
                                className="ml-1 hover:text-destructive"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label>Required Skills *</Label>
                    <p className="text-sm text-muted-foreground">
                      What skills are you looking for in collaborators?
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {suggestedSkills.map((skill) => (
                        <Badge
                          key={skill}
                          variant={requiredSkills.includes(skill) ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-primary/20 transition-colors"
                          onClick={() =>
                            requiredSkills.includes(skill) ? removeSkill(skill) : addSkill(skill)
                          }
                        >
                          {skill}
                          {requiredSkills.includes(skill) && (
                            <X className="w-3 h-3 ml-1" />
                          )}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <Input
                        placeholder="Add custom skill..."
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addCustomSkill()}
                      />
                      <Button type="button" variant="outline" onClick={addCustomSkill}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="teamSize">Maximum Team Size</Label>
                    <Input
                      id="teamSize"
                      type="number"
                      min={1}
                      max={20}
                      value={maxTeamSize}
                      onChange={(e) => setMaxTeamSize(parseInt(e.target.value) || 5)}
                    />
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label htmlFor="githubUrl">
                      <Github className="w-4 h-4 inline mr-2" />
                      GitHub Repository URL
                    </Label>
                    <Input
                      id="githubUrl"
                      placeholder="https://github.com/username/repo"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="demoUrl">Demo URL</Label>
                    <Input
                      id="demoUrl"
                      placeholder="https://your-project-demo.com"
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Project Image URL</Label>
                    <Input
                      id="imageUrl"
                      placeholder="https://example.com/image.png"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                    {imageUrl && (
                      <div className="mt-2 rounded-lg overflow-hidden border border-border">
                        <img
                          src={imageUrl}
                          alt="Project preview"
                          className="w-full h-40 object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-border">
              <Button
                variant="outline"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                disabled={currentStep === 1}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {currentStep < 4 ? (
                <Button
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  disabled={!canProceed()}
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  variant="hero"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                      Creating...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Rocket className="w-4 h-4" />
                      Create Project
                    </span>
                  )}
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
