import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { SkillTag } from '@/components/shared/SkillTag';
import { AchievementBadge } from '@/components/shared/AchievementBadge';
import { ProjectCard } from '@/components/shared/ProjectCard';
import {
  Edit2,
  Save,
  Github,
  Linkedin,
  Globe,
  MapPin,
  Coins,
  Star,
  Rocket,
  Award,
  Loader2,
  X,
  Plus,
} from 'lucide-react';

interface ProfileData {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  skills: string[];
  github_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  credits: number;
  experience_level: string | null;
  location: string | null;
  is_available_for_hire: boolean;
}

interface UserProject {
  id: string;
  title: string;
  short_description: string | null;
  tech_stack: string[];
  status: string;
  stars: number;
  team_size: number;
}

interface UserAchievement {
  id: string;
  earned_at: string;
  achievement: {
    name: string;
    description: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
  };
}

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [projects, setProjects] = useState<UserProject[]>([]);
  const [achievements, setAchievements] = useState<UserAchievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    full_name: '',
    bio: '',
    location: '',
    github_url: '',
    linkedin_url: '',
    portfolio_url: '',
    skills: [] as string[],
  });
  const [newSkill, setNewSkill] = useState('');

  const profileId = id || user?.id;
  const isOwnProfile = user?.id === profileId;

  useEffect(() => {
    if (profileId) {
      fetchProfile();
      fetchProjects();
      fetchAchievements();
    }
  }, [profileId]);

  const fetchProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', profileId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
    } else if (data) {
      setProfile(data);
      setEditForm({
        full_name: data.full_name || '',
        bio: data.bio || '',
        location: data.location || '',
        github_url: data.github_url || '',
        linkedin_url: data.linkedin_url || '',
        portfolio_url: data.portfolio_url || '',
        skills: data.skills || [],
      });
    }
    setLoading(false);
  };

  const fetchProjects = async () => {
    const { data } = await supabase
      .from('projects')
      .select('id, title, short_description, tech_stack, status, stars, team_size')
      .eq('owner_id', profileId)
      .order('created_at', { ascending: false });

    if (data) setProjects(data);
  };

  const fetchAchievements = async () => {
    const { data } = await supabase
      .from('user_achievements')
      .select(`
        id,
        earned_at,
        achievement:achievements (
          name,
          description,
          icon,
          rarity
        )
      `)
      .eq('user_id', profileId);

    if (data) setAchievements(data as unknown as UserAchievement[]);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: editForm.full_name,
        bio: editForm.bio,
        location: editForm.location,
        github_url: editForm.github_url || null,
        linkedin_url: editForm.linkedin_url || null,
        portfolio_url: editForm.portfolio_url || null,
        skills: editForm.skills,
      })
      .eq('id', user.id);

    if (error) {
      toast({ title: 'Failed to update profile', variant: 'destructive' });
    } else {
      toast({ title: 'Profile updated!' });
      setEditing(false);
      fetchProfile();
    }
    setSaving(false);
  };

  const addSkill = () => {
    if (newSkill.trim() && !editForm.skills.includes(newSkill.trim())) {
      setEditForm({ ...editForm, skills: [...editForm.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setEditForm({ ...editForm, skills: editForm.skills.filter((s) => s !== skill) });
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

  if (!profile) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center">
          <h1 className="text-2xl font-bold mb-4">Profile not found</h1>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass-card overflow-hidden mb-8">
              <div className="h-32 bg-gradient-to-r from-primary/20 via-cyan/20 to-primary/20" />
              <CardContent className="relative pt-0 pb-6">
                <div className="flex flex-col sm:flex-row items-start gap-6 -mt-12">
                  <UserAvatar
                    name={profile.full_name || 'User'}
                    imageUrl={profile.avatar_url || undefined}
                    size="xl"
                  />
                  <div className="flex-1 pt-4">
                    <div className="flex items-start justify-between">
                      <div>
                        {editing ? (
                          <Input
                            value={editForm.full_name}
                            onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                            className="text-2xl font-bold mb-2"
                            placeholder="Your name"
                          />
                        ) : (
                          <h1 className="text-2xl font-bold">{profile.full_name || 'Anonymous'}</h1>
                        )}
                        {profile.location && (
                          <p className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            {profile.location}
                          </p>
                        )}
                      </div>
                      {isOwnProfile && (
                        <div className="flex gap-2">
                          {editing ? (
                            <>
                              <Button variant="ghost" onClick={() => setEditing(false)}>
                                Cancel
                              </Button>
                              <Button onClick={handleSave} disabled={saving}>
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                Save
                              </Button>
                            </>
                          ) : (
                            <Button variant="outline" onClick={() => setEditing(true)}>
                              <Edit2 className="w-4 h-4 mr-2" />
                              Edit Profile
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {editing ? (
                      <Textarea
                        value={editForm.bio}
                        onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        placeholder="Tell us about yourself..."
                        className="mt-4"
                        rows={3}
                      />
                    ) : (
                      profile.bio && (
                        <p className="text-muted-foreground mt-2">{profile.bio}</p>
                      )
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-6 mt-4">
                      <div className="flex items-center gap-2">
                        <Coins className="w-5 h-5 text-yellow-500" />
                        <span className="font-medium">{profile.credits} credits</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Rocket className="w-5 h-5 text-primary" />
                        <span>{projects.length} projects</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-cyan" />
                        <span>{achievements.length} badges</span>
                      </div>
                    </div>

                    {/* Social Links */}
                    {!editing && (
                      <div className="flex gap-3 mt-4">
                        {profile.github_url && (
                          <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                            <Github className="w-5 h-5" />
                          </a>
                        )}
                        {profile.linkedin_url && (
                          <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                            <Linkedin className="w-5 h-5" />
                          </a>
                        )}
                        {profile.portfolio_url && (
                          <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors">
                            <Globe className="w-5 h-5" />
                          </a>
                        )}
                      </div>
                    )}

                    {editing && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <Input
                          placeholder="GitHub URL"
                          value={editForm.github_url}
                          onChange={(e) => setEditForm({ ...editForm, github_url: e.target.value })}
                        />
                        <Input
                          placeholder="LinkedIn URL"
                          value={editForm.linkedin_url}
                          onChange={(e) => setEditForm({ ...editForm, linkedin_url: e.target.value })}
                        />
                        <Input
                          placeholder="Portfolio URL"
                          value={editForm.portfolio_url}
                          onChange={(e) => setEditForm({ ...editForm, portfolio_url: e.target.value })}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="mt-6">
                  <h3 className="text-sm font-medium mb-2">Skills</h3>
                  {editing ? (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {editForm.skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="pr-1">
                            {skill}
                            <button onClick={() => removeSkill(skill)} className="ml-1 hover:text-destructive">
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a skill..."
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                        />
                        <Button type="button" variant="outline" onClick={addSkill}>
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.length > 0 ? (
                        profile.skills.map((skill) => (
                          <SkillTag key={skill} skill={skill} />
                        ))
                      ) : (
                        <span className="text-muted-foreground text-sm">No skills added yet</span>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs */}
          <Tabs defaultValue="projects" className="space-y-6">
            <TabsList>
              <TabsTrigger value="projects">Projects ({projects.length})</TabsTrigger>
              <TabsTrigger value="achievements">Achievements ({achievements.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="projects">
              {projects.length === 0 ? (
                <Card className="glass-card">
                  <CardContent className="text-center py-12">
                    <Rocket className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
                    <p className="text-muted-foreground mb-4">
                      {isOwnProfile ? 'Create your first project!' : 'This user hasn\'t created any projects yet.'}
                    </p>
                    {isOwnProfile && (
                      <Button asChild>
                        <Link to="/create-project">Create Project</Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      id={project.id}
                      title={project.title}
                      description={project.short_description || ''}
                      techStack={project.tech_stack}
                      status={project.status as any}
                      stars={project.stars}
                      teamSize={project.team_size}
                      ownerName={profile.full_name || 'Anonymous'}
                      ownerAvatar={profile.avatar_url || undefined}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="achievements">
              {achievements.length === 0 ? (
                <Card className="glass-card">
                  <CardContent className="text-center py-12">
                    <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No achievements yet</h3>
                    <p className="text-muted-foreground">
                      Start contributing to earn badges!
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {achievements.map((ua) => (
                    <AchievementBadge
                      key={ua.id}
                      name={ua.achievement.name}
                      description={ua.achievement.description}
                      icon={ua.achievement.icon}
                      rarity={ua.achievement.rarity}
                      unlocked={true}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
