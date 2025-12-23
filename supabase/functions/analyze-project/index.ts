import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AnalyzeRequest {
  projectId: string;
  action: 'analyze' | 'roadmap' | 'pitch' | 'plagiarism';
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { projectId, action } = await req.json() as AnalyzeRequest;

    console.log(`Processing ${action} for project ${projectId}`);

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get project data
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      console.error("Project not found:", projectError);
      throw new Error("Project not found");
    }

    // Build prompt based on action
    let systemPrompt = "";
    let userPrompt = "";

    if (action === "analyze") {
      systemPrompt = `You are an expert project analyst for engineering projects. Analyze the given project thoroughly and provide a comprehensive assessment.

Return a JSON object with EXACTLY these fields:
{
  "qualityScore": <number 1-100>,
  "successProbability": <number 1-100>,
  "strengths": ["strength1", "strength2", ...],
  "improvements": ["improvement1", "improvement2", ...],
  "marketPotential": "<Low/Medium/High with brief explanation>",
  "technicalComplexity": "<Low/Medium/High with brief explanation>",
  "riskFactors": ["risk1", "risk2", ...],
  "recommendations": ["recommendation1", "recommendation2", ...]
}`;

      userPrompt = `Analyze this engineering project:
Title: ${project.title}
Description: ${project.description || project.short_description || 'No description'}
Tech Stack: ${project.tech_stack?.join(", ") || 'Not specified'}
Category: ${project.category || 'General'}
Team Size: ${project.team_size}/${project.max_team_size}
Required Skills: ${project.required_skills?.join(", ") || 'Not specified'}`;

    } else if (action === "roadmap") {
      systemPrompt = `You are an expert project manager. Create a detailed, actionable 90-day roadmap for the given project.

Return a JSON object with this structure:
{
  "Phase 1: Foundation (Days 1-30)": [
    "Task 1 with specific deliverable",
    "Task 2 with specific deliverable",
    ...
  ],
  "Phase 2: Core Development (Days 31-60)": [
    "Task 1 with specific deliverable",
    ...
  ],
  "Phase 3: Polish & Launch (Days 61-90)": [
    "Task 1 with specific deliverable",
    ...
  ],
  "milestones": [
    {"day": 15, "milestone": "Description"},
    {"day": 30, "milestone": "Description"},
    {"day": 60, "milestone": "Description"},
    {"day": 90, "milestone": "Description"}
  ],
  "teamAllocation": {
    "role1": "responsibilities",
    "role2": "responsibilities"
  }
}`;

      userPrompt = `Create a detailed 90-day roadmap for:
Title: ${project.title}
Description: ${project.description || project.short_description}
Tech Stack: ${project.tech_stack?.join(", ")}
Required Skills: ${project.required_skills?.join(", ")}
Team Size: ${project.team_size}/${project.max_team_size}`;

    } else if (action === "pitch") {
      systemPrompt = `You are a world-class startup pitch consultant. Create a compelling, investor-ready pitch deck outline.

Return a JSON object with this structure:
{
  "elevatorPitch": "<2-3 compelling sentences>",
  "problem": {
    "statement": "<The core problem>",
    "impact": "<Why this matters>",
    "statistics": "<Relevant data points>"
  },
  "solution": {
    "overview": "<Your solution>",
    "howItWorks": "<Key features>",
    "uniqueness": "<What makes it different>"
  },
  "targetMarket": {
    "primary": "<Primary audience>",
    "secondary": "<Secondary audience>",
    "marketSize": "<TAM/SAM/SOM if applicable>"
  },
  "valueProposition": "<Clear value statement>",
  "competitiveAdvantage": ["advantage1", "advantage2", ...],
  "businessModel": {
    "revenueStreams": ["stream1", "stream2"],
    "pricingStrategy": "<Pricing approach>"
  },
  "traction": "<Suggested metrics to track>",
  "teamStrengths": ["strength1", "strength2"],
  "askAndUse": {
    "funding": "<What you need>",
    "allocation": ["use1", "use2"]
  },
  "callToAction": "<Compelling closing statement>"
}`;

      userPrompt = `Create an investor-ready pitch deck for:
Title: ${project.title}
Description: ${project.description || project.short_description}
Category: ${project.category}
Tech Stack: ${project.tech_stack?.join(", ")}
Team Size: ${project.team_size}`;

    } else if (action === "plagiarism") {
      systemPrompt = `You are an expert at detecting plagiarism and assessing project originality. Analyze the given project for potential plagiarism or similarity to existing projects.

Return a JSON object with this structure:
{
  "originalityScore": <number 1-100, where 100 is completely original>,
  "overallAssessment": "<Original/Partially Similar/Highly Similar>",
  "similarProjects": [
    {
      "name": "<Known project name>",
      "similarity": "<percentage or Low/Medium/High>",
      "description": "<Brief description of the similar project>"
    }
  ],
  "uniqueAspects": ["unique1", "unique2", ...],
  "concernAreas": ["area1", "area2", ...],
  "recommendations": ["recommendation1", "recommendation2", ...],
  "verdict": "<Summary of originality assessment>"
}

Note: This is based on your knowledge of existing projects. Look for similarities in concept, tech stack combination, and problem being solved.`;

      userPrompt = `Assess the originality and potential plagiarism of this project:
Title: ${project.title}
Description: ${project.description || project.short_description}
Category: ${project.category}
Tech Stack: ${project.tech_stack?.join(", ")}
Required Skills: ${project.required_skills?.join(", ")}`;
    }

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI Gateway error:", aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI request failed: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const aiContent = aiData.choices?.[0]?.message?.content || "";

    console.log("AI response received, parsing...");

    // Parse JSON from response
    let parsedResult;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = aiContent.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1].trim() : aiContent.trim();
      parsedResult = JSON.parse(jsonString);
    } catch (e) {
      console.error("Failed to parse AI response:", e);
      console.error("Raw response:", aiContent);
      parsedResult = { rawResponse: aiContent, parseError: true };
    }

    // Update project with AI results
    const updateData: Record<string, any> = {};

    if (action === "analyze") {
      updateData.ai_analysis = parsedResult;
      updateData.ai_quality_score = parsedResult.qualityScore || null;
      updateData.ai_success_probability = parsedResult.successProbability || null;
    } else if (action === "roadmap") {
      updateData.ai_roadmap = parsedResult;
    } else if (action === "pitch") {
      updateData.ai_pitch_deck = parsedResult;
    }
    // Plagiarism results are returned but not stored permanently

    if (Object.keys(updateData).length > 0) {
      const { error: updateError } = await supabase
        .from("projects")
        .update(updateData)
        .eq("id", projectId);
      
      if (updateError) {
        console.error("Failed to update project:", updateError);
      }
    }

    console.log(`Successfully completed ${action} for project ${projectId}`);

    return new Response(
      JSON.stringify({ success: true, result: parsedResult, action }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error in analyze-project:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
