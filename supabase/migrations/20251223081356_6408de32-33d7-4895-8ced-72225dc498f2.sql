
-- Create enums for the platform
CREATE TYPE public.app_role AS ENUM ('student', 'mentor', 'recruiter', 'admin');
CREATE TYPE public.project_status AS ENUM ('active', 'stalled', 'seeking_contributors', 'completed');
CREATE TYPE public.application_status AS ENUM ('pending', 'accepted', 'rejected');
CREATE TYPE public.achievement_rarity AS ENUM ('common', 'rare', 'epic', 'legendary');

-- User roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'student',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    skills TEXT[] DEFAULT '{}',
    resume_url TEXT,
    github_url TEXT,
    linkedin_url TEXT,
    portfolio_url TEXT,
    credits INTEGER DEFAULT 100,
    experience_level TEXT DEFAULT 'beginner',
    location TEXT,
    is_available_for_hire BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Projects table
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    short_description TEXT,
    tech_stack TEXT[] DEFAULT '{}',
    required_skills TEXT[] DEFAULT '{}',
    status project_status DEFAULT 'active',
    category TEXT,
    github_url TEXT,
    demo_url TEXT,
    image_url TEXT,
    team_size INTEGER DEFAULT 1,
    max_team_size INTEGER DEFAULT 5,
    stars INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    ai_quality_score INTEGER,
    ai_success_probability INTEGER,
    ai_roadmap JSONB,
    ai_pitch_deck JSONB,
    ai_analysis JSONB,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Project team members
CREATE TABLE public.project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role TEXT DEFAULT 'contributor',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (project_id, user_id)
);

-- Project applications
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    applicant_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role_applied TEXT,
    cover_letter TEXT,
    time_commitment TEXT,
    status application_status DEFAULT 'pending',
    ai_match_score INTEGER,
    ai_recommendation JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (project_id, applicant_id)
);

-- Achievement definitions
CREATE TABLE public.achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    rarity achievement_rarity DEFAULT 'common',
    credits_reward INTEGER DEFAULT 10,
    requirement_type TEXT,
    requirement_value INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User achievements (earned badges)
CREATE TABLE public.user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
    earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, achievement_id)
);

-- Credit transactions
CREATE TABLE public.credit_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    amount INTEGER NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mentor profiles (extension of profiles for mentors)
CREATE TABLE public.mentor_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
    expertise TEXT[] DEFAULT '{}',
    hourly_rate INTEGER DEFAULT 50,
    availability JSONB,
    total_sessions INTEGER DEFAULT 0,
    average_rating NUMERIC(3,2) DEFAULT 0,
    bio TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Mentorship sessions
CREATE TABLE public.mentorship_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mentor_id UUID REFERENCES public.mentor_profiles(id) ON DELETE CASCADE NOT NULL,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    status TEXT DEFAULT 'scheduled',
    meeting_url TEXT,
    notes TEXT,
    rating INTEGER,
    review TEXT,
    credits_paid INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Job postings (for recruiters)
CREATE TABLE public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recruiter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    company TEXT,
    description TEXT,
    requirements TEXT[] DEFAULT '{}',
    tech_stack TEXT[] DEFAULT '{}',
    location TEXT,
    salary_range TEXT,
    job_type TEXT DEFAULT 'full-time',
    is_remote BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bookmarked candidates (for recruiters)
CREATE TABLE public.bookmarked_candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recruiter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    candidate_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (recruiter_id, candidate_id)
);

-- Project stars (likes)
CREATE TABLE public.project_stars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (project_id, user_id)
);

-- Activity feed
CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarked_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_stars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role = _role
    )
$$;

-- Function to get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role
    FROM public.user_roles
    WHERE user_id = _user_id
    LIMIT 1
$$;

-- RLS Policies

-- User roles: users can view their own, admins can view all
CREATE POLICY "Users can view own roles" ON public.user_roles
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles" ON public.user_roles
    FOR SELECT TO authenticated
    USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles" ON public.user_roles
    FOR ALL TO authenticated
    USING (public.has_role(auth.uid(), 'admin'));

-- Profiles: public read, own write
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = id);

-- Projects: public read, owner write
CREATE POLICY "Projects are viewable by everyone" ON public.projects
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Owners can manage own projects" ON public.projects
    FOR ALL TO authenticated
    USING (auth.uid() = owner_id);

-- Project members: viewable by all, managed by project owner
CREATE POLICY "Project members viewable by all" ON public.project_members
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Project owners can manage members" ON public.project_members
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE id = project_id AND owner_id = auth.uid()
        )
    );

-- Applications: applicant and project owner can view
CREATE POLICY "Applicants can view own applications" ON public.applications
    FOR SELECT TO authenticated
    USING (auth.uid() = applicant_id);

CREATE POLICY "Project owners can view applications" ON public.applications
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE id = project_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Users can create applications" ON public.applications
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = applicant_id);

CREATE POLICY "Project owners can update applications" ON public.applications
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE id = project_id AND owner_id = auth.uid()
        )
    );

-- Achievements: public read
CREATE POLICY "Achievements are viewable by everyone" ON public.achievements
    FOR SELECT TO authenticated
    USING (true);

-- User achievements: own view
CREATE POLICY "Users can view own achievements" ON public.user_achievements
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id OR true);

CREATE POLICY "System can grant achievements" ON public.user_achievements
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Credit transactions: own view
CREATE POLICY "Users can view own transactions" ON public.credit_transactions
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own transactions" ON public.credit_transactions
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Mentor profiles: public read, own write
CREATE POLICY "Mentor profiles are public" ON public.mentor_profiles
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Mentors can manage own profile" ON public.mentor_profiles
    FOR ALL TO authenticated
    USING (auth.uid() = user_id);

-- Mentorship sessions: participants can view
CREATE POLICY "Session participants can view" ON public.mentorship_sessions
    FOR SELECT TO authenticated
    USING (
        auth.uid() = student_id OR
        EXISTS (
            SELECT 1 FROM public.mentor_profiles
            WHERE id = mentor_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Students can book sessions" ON public.mentorship_sessions
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Participants can update sessions" ON public.mentorship_sessions
    FOR UPDATE TO authenticated
    USING (
        auth.uid() = student_id OR
        EXISTS (
            SELECT 1 FROM public.mentor_profiles
            WHERE id = mentor_id AND user_id = auth.uid()
        )
    );

-- Jobs: public read, recruiter write
CREATE POLICY "Jobs are viewable by everyone" ON public.jobs
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Recruiters can manage own jobs" ON public.jobs
    FOR ALL TO authenticated
    USING (auth.uid() = recruiter_id);

-- Bookmarked candidates: recruiter only
CREATE POLICY "Recruiters can manage bookmarks" ON public.bookmarked_candidates
    FOR ALL TO authenticated
    USING (auth.uid() = recruiter_id);

-- Project stars: public read, own write
CREATE POLICY "Stars are viewable by everyone" ON public.project_stars
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Users can manage own stars" ON public.project_stars
    FOR ALL TO authenticated
    USING (auth.uid() = user_id);

-- Activities: public read
CREATE POLICY "Activities are viewable by everyone" ON public.activities
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY "Users can create own activities" ON public.activities
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Trigger to create profile and assign default role on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Create profile
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    
    -- Assign default student role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'student');
    
    -- Award signup credits
    INSERT INTO public.credit_transactions (user_id, amount, type, description)
    VALUES (NEW.id, 100, 'signup_bonus', 'Welcome bonus credits!');
    
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_applications_updated_at
    BEFORE UPDATE ON public.applications
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
    BEFORE UPDATE ON public.jobs
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert achievement definitions
INSERT INTO public.achievements (name, description, icon, rarity, credits_reward, requirement_type, requirement_value) VALUES
('First Step', 'Create your first project', 'rocket', 'common', 50, 'projects_created', 1),
('Collaborator', 'Join your first project team', 'users', 'common', 30, 'projects_joined', 1),
('Code Committer', 'Make your first contribution', 'git-commit', 'common', 25, 'contributions', 1),
('Project Savior', 'Revive a stalled project', 'heart', 'rare', 75, 'projects_revived', 1),
('Team Builder', 'Build a team of 5 members', 'users-plus', 'rare', 60, 'team_size', 5),
('Star Collector', 'Receive 10 stars on a project', 'star', 'rare', 50, 'stars_received', 10),
('Serial Builder', 'Create 5 projects', 'layers', 'epic', 100, 'projects_created', 5),
('Mentor Master', 'Complete 10 mentorship sessions', 'graduation-cap', 'epic', 150, 'sessions_completed', 10),
('Trending Creator', 'Get featured on the platform', 'trending-up', 'epic', 200, 'featured', 1),
('Innovation Champion', 'Have 3 projects with 90+ AI score', 'award', 'legendary', 300, 'high_score_projects', 3),
('Community Leader', 'Help 50 projects succeed', 'crown', 'legendary', 500, 'projects_helped', 50),
('Early Adopter', 'Join during beta phase', 'zap', 'rare', 100, 'early_adopter', 1),
('Skill Master', 'Add 10 skills to your profile', 'book', 'common', 20, 'skills_count', 10),
('Networker', 'Connect with 20 users', 'link', 'rare', 40, 'connections', 20),
('Pitch Perfect', 'Generate 5 AI pitch decks', 'presentation', 'epic', 75, 'pitch_decks', 5);
