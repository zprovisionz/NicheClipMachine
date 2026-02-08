import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface GenerateRequest {
  episode_id: string;
  clip_types: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { episode_id, clip_types }: GenerateRequest = await req.json();

    const { data: episode } = await supabase
      .from("episodes")
      .select("*")
      .eq("id", episode_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!episode) {
      return new Response(JSON.stringify({ error: "Episode not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: jargonTerms } = await supabase
      .from("jargon_dictionary")
      .select("term, definition, category")
      .limit(100);

    const clips = [];

    for (const clipType of clip_types) {
      const content = generateClipContent(
        clipType,
        episode.title,
        episode.transcript_text || "",
        jargonTerms || []
      );

      const { data: clip, error } = await supabase
        .from("clips")
        .insert({
          episode_id,
          user_id: user.id,
          clip_type: clipType,
          title: content.title,
          content: content.content,
          virality_score: content.virality_score,
          compliance_flags: content.compliance_flags,
          status: "draft",
        })
        .select()
        .single();

      if (!error && clip) clips.push(clip);
    }

    return new Response(JSON.stringify({ clips }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function generateClipContent(
  clipType: string,
  title: string,
  _transcript: string,
  _jargon: any[]
) {
  const templates: Record<string, any> = {
    x_thread: {
      title: `Thread: Key Takeaways from "${title}"`,
      content: {
        text: `1/ Key insights from "${title}":\n\n2/ Your savings rate matters more than your investment returns when starting out.\n\n3/ The 4% Rule gives you a target: 25x your annual expenses = your FI number.\n\n4/ Coast FIRE is the most underrated milestone in the FIRE journey.\n\n5/ Tax optimization through Roth conversions can save you hundreds of thousands.\n\n6/ Follow for more FIRE strategies that work.`,
        hashtags: ["#FIRE", "#FinancialIndependence", "#PersonalFinance"],
        hook: "Key insights that could change your FIRE journey",
      },
      virality_score: Math.floor(Math.random() * 25) + 70,
      compliance_flags: [],
    },
    linkedin_carousel: {
      title: `Carousel: ${title}`,
      content: {
        slides: [
          `${title}\nKey insights from this episode`,
          "Slide 1: Your Savings Rate is Everything\nThe gap between income and spending determines your timeline to FI.",
          "Slide 2: Know Your FI Number\nMultiply annual expenses by 25. That's your target portfolio value.",
          "Slide 3: Tax-Advantaged Accounts First\nMax 401(k), Roth IRA, and HSA before taxable investing.",
          "Slide 4: Take Action Today\nEvery month of delay costs compound growth. Start now.",
        ],
        hashtags: ["#FIRE", "#WealthBuilding"],
      },
      virality_score: Math.floor(Math.random() * 20) + 65,
      compliance_flags: [
        {
          type: "disclaimer_needed",
          text: "Financial advice implied",
          suggestion:
            'Add: "Educational content only. Not financial advice."',
          severity: "warning",
        },
      ],
    },
    quote_graphic: {
      title: `Quote from "${title}"`,
      content: {
        quote:
          "Financial independence is not about having enough money to never work again. It is about having the freedom to do work that matters to you.",
        attribution: title,
        hashtags: ["#FIRE", "#FinancialFreedom"],
      },
      virality_score: Math.floor(Math.random() * 15) + 80,
      compliance_flags: [],
    },
    short_video: {
      title: `Video Script: ${title}`,
      content: {
        text: `[HOOK - 0:00]\n"Here's what most people get wrong about the 4% Rule..."\n\n[MAIN - 0:05]\n"The Trinity Study showed a 4% withdrawal rate sustained a portfolio for 30 years. But if you're retiring at 35, consider 3.5% for extra margin."\n\n[CTA - 0:50]\n"Follow for more FIRE strategies."`,
        segments: [
          { text: "Hook", start: 0, end: 5 },
          { text: "Main", start: 5, end: 50 },
          { text: "CTA", start: 50, end: 60 },
        ],
        hashtags: ["#FIRE", "#RetireEarly"],
        hook: "What most people get wrong about the 4% Rule",
      },
      virality_score: Math.floor(Math.random() * 20) + 75,
      compliance_flags: [
        {
          type: "disclaimer_needed",
          text: "Specific withdrawal rate recommendations",
          suggestion:
            'Add: "This is educational, not financial advice. Consult a financial advisor."',
          severity: "warning",
        },
      ],
    },
  };

  return templates[clipType] || templates.x_thread;
}
