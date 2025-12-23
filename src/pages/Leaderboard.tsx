import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { AchievementBadge } from '@/components/shared/AchievementBadge';
import { Trophy, Medal, Award, Star, Rocket, Users, Flame, Loader2 } from 'lucide-react';
import { demoLeaderboard, demoAchievements } from '@/data/demoData';

interface LeaderboardUser {
  id: string;
  full_name: string;
  avatar_url: string | null;
  credits: number;
  projectsCount?: number;
  starsReceived?: number;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  credits_reward: number;
}

export default function Leaderboard() {
  const [topContributors, setTopContributors] = useState<LeaderboardUser[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
    fetchAchievements();
  }, []);

  const fetchLeaderboard = async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, credits')
      .order('credits', { ascending: false })
      .limit(20);

    if (profiles && profiles.length > 0) {
      setTopContributors(profiles);
    } else {
      // Use demo data
      setTopContributors(demoLeaderboard.map(l => ({
        id: `demo-${l.rank}`,
        full_name: l.name,
        avatar_url: l.avatar,
        credits: l.credits,
      })));
    }
    setLoading(false);
  };

  const fetchAchievements = async () => {
    const { data } = await supabase
      .from('achievements')
      .select('*')
      .order('rarity', { ascending: true });

    if (data && data.length > 0) {
      setAchievements(data as Achievement[]);
    } else {
      // Use demo achievements
      setAchievements(demoAchievements.map(a => ({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
        rarity: a.rarity,
        credits_reward: 50,
      })));
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-muted-foreground font-bold">{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-500/30';
      case 2:
        return 'bg-gradient-to-r from-gray-400/10 to-gray-500/10 border-gray-400/30';
      case 3:
        return 'bg-gradient-to-r from-amber-600/10 to-orange-600/10 border-amber-600/30';
      default:
        return 'bg-card border-border/50';
    }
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
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full text-sm text-primary mb-4">
              <Flame className="w-4 h-4" />
              Weekly Rankings Reset in 5 days
            </div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Leaderboard</h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              Compete with fellow engineers and climb the ranks to earn exclusive rewards
            </p>
          </motion.div>

          <Tabs defaultValue="contributors" className="space-y-8">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
              <TabsTrigger value="contributors" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Contributors
              </TabsTrigger>
              <TabsTrigger value="creators" className="flex items-center gap-2">
                <Rocket className="w-4 h-4" />
                Creators
              </TabsTrigger>
              <TabsTrigger value="achievements" className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                Badges
              </TabsTrigger>
            </TabsList>

            <TabsContent value="contributors">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto space-y-4"
              >
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : topContributors.length === 0 ? (
                  <Card className="glass-card">
                    <CardContent className="text-center py-12">
                      <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No rankings yet</h3>
                      <p className="text-muted-foreground">
                        Start contributing to climb the leaderboard!
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  topContributors.map((user, index) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className={`${getRankBg(index + 1)} border transition-all hover:scale-[1.02]`}>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 flex justify-center">
                              {getRankIcon(index + 1)}
                            </div>
                            <UserAvatar
                              name={user.full_name || 'Anonymous'}
                              imageUrl={user.avatar_url || undefined}
                              size="md"
                            />
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground">
                                {user.full_name || 'Anonymous'}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {user.credits} credits
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold gradient-text">
                                #{index + 1}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </motion.div>
            </TabsContent>

            <TabsContent value="creators">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto"
              >
                <Card className="glass-card">
                  <CardContent className="text-center py-12">
                    <Rocket className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Coming Soon</h3>
                    <p className="text-muted-foreground">
                      Creator rankings based on project impact
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            <TabsContent value="achievements">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="glass-card mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-primary" />
                      All Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {achievements.map((achievement, index) => (
                        <motion.div
                          key={achievement.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <AchievementBadge
                            name={achievement.name}
                            description={achievement.description}
                            icon={achievement.icon}
                            rarity={achievement.rarity}
                            unlocked={false}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
