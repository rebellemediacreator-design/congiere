import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type FitScore = "high" | "medium" | "low";

interface ConciergePayload {
  topic: string;
  problem: string;
  urgency: string;
  name: string;
  email: string;
  message: string;
}

function scoreFit(p: ConciergePayload): FitScore {
  const urgentTopics = ["Markenauftritt", "Produkt / Angebot schärfen"];
  const clearProblems = ["Es wirkt nicht klar", "Es verkauft nicht"];

  if (p.urgency === "Sofort" && urgentTopics.includes(p.topic)) return "high";
  if (p.urgency === "Sofort" && clearProblems.includes(p.problem)) return "high";
  if (
    p.urgency === "In den nächsten Wochen" &&
    (urgentTopics.includes(p.topic) || clearProblems.includes(p.problem))
  )
    return "medium";
  if (p.urgency === "In den nächsten Wochen") return "medium";
  return "low";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: ConciergePayload = await req.json();

    if (!payload.name?.trim() || !payload.email?.trim()) {
      return new Response(
        JSON.stringify({ error: "Name und E-Mail sind erforderlich." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const fit = scoreFit(payload);

    // Save to database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sb = createClient(supabaseUrl, supabaseKey);

    const { error: dbError } = await sb.from("concierge_leads").insert({
      fit,
      topic: payload.topic,
      problem: payload.problem,
      urgency: payload.urgency,
      name: payload.name.trim(),
      email: payload.email.trim(),
      message: payload.message?.trim() || "",
    });

    if (dbError) console.error("DB insert error:", dbError);

    // Send notification email
    try {
      const emailRes = await fetch(`${supabaseUrl}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseKey}`,
          "apikey": supabaseKey,
        },
        body: JSON.stringify({
          templateName: "concierge-notification",
          recipientEmail: "rebelle.media.creator@gmail.com",
          idempotencyKey: `concierge-${Date.now()}-${payload.email.trim()}`,
          templateData: {
            name: payload.name.trim(),
            email: payload.email.trim(),
            company: "",
            type: payload.topic,
            message: payload.message?.trim() || "",
          },
        }),
      });
      if (!emailRes.ok) {
        const errText = await emailRes.text();
        console.error("Email error:", emailRes.status, errText);
      } else {
        await emailRes.text();
      }
    } catch (emailErr) {
      console.error("Email error:", emailErr);
    }

    // Forward to webhook (optional — only if URL is configured)
    const webhookUrl = Deno.env.get("CONCIERGE_WEBHOOK_URL");
    if (webhookUrl && webhookUrl.startsWith("http")) {
      const forwardPayload = {
        timestamp: new Date().toISOString(),
        fit,
        topic: payload.topic,
        problem: payload.problem,
        urgency: payload.urgency,
        name: payload.name.trim(),
        email: payload.email.trim(),
        message: payload.message?.trim() || "",
      };

      const webhookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(forwardPayload),
      });

      await webhookRes.text();
    }

    return new Response(
      JSON.stringify({ success: true, fit }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Concierge webhook error:", e);
    return new Response(
      JSON.stringify({ error: "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
