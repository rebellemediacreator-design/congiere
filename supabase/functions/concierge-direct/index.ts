import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface DirectPayload {
  name: string;
  email: string;
  company: string;
  type: string; // kooperation, auftrag, presse, sonstiges
  message: string;
  lang: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: DirectPayload = await req.json();

    if (!payload.name?.trim() || !payload.email?.trim() || !payload.message?.trim()) {
      return new Response(
        JSON.stringify({ error: "Name, E-Mail und Nachricht sind erforderlich." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 1. AI-powered response
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    let aiResponse = "";

    if (LOVABLE_API_KEY) {
      const systemPrompt = payload.lang === "en"
        ? `You are the concierge of RE:BELLE™ Media, a premium creative studio. Respond in 2-3 sentences max. Be warm but selective. Acknowledge their specific request type and give a brief, elegant confirmation. Never be generic. Never sound like a chatbot. Speak like a luxury brand concierge — controlled, confident, personal. Address them by first name.`
        : `Du bist der Concierge von RE:BELLE™ Media, einem Premium-Kreativstudio. Antworte in maximal 2-3 Sätzen. Sei warm, aber selektiv. Gehe auf ihren konkreten Anfragetyp ein und gib eine kurze, elegante Bestätigung. Niemals generisch. Niemals wie ein Chatbot. Sprich wie ein Luxusmarken-Concierge — kontrolliert, souverän, persönlich. Sprich sie beim Vornamen an.`;

      const userPrompt = `Name: ${payload.name}\nUnternehmen: ${payload.company}\nAnfragetyp: ${payload.type}\nNachricht: ${payload.message}`;

      try {
        const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
        });

        if (aiRes.ok) {
          const aiData = await aiRes.json();
          aiResponse = aiData.choices?.[0]?.message?.content || "";
        }
      } catch (aiErr) {
        console.error("AI error:", aiErr);
      }
    }

    // 2. Save to database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sb = createClient(supabaseUrl, supabaseKey);

    const { error: dbError } = await sb.from("concierge_leads").insert({
      fit: "direct",
      topic: payload.type,
      problem: "Direct brand inquiry",
      urgency: "Sofort",
      name: payload.name.trim(),
      email: payload.email.trim(),
      message: `[${payload.company}] ${payload.message.trim()}`,
    });

    if (dbError) console.error("DB insert error:", dbError);

    // 3. Send notification email via transactional email system
    const notificationEmail = "rebelle.media.creator@gmail.com";
    const idempotencyKey = `concierge-direct-${Date.now()}-${payload.email.trim()}`;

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
          recipientEmail: notificationEmail,
          idempotencyKey,
          templateData: {
            name: payload.name.trim(),
            email: payload.email.trim(),
            company: payload.company.trim(),
            type: payload.type,
            message: payload.message.trim(),
            aiResponse: aiResponse,
          },
        }),
      });
      if (!emailRes.ok) {
        const errText = await emailRes.text();
        console.error("Email send error:", emailRes.status, errText);
      } else {
        await emailRes.text();
      }
    } catch (emailErr) {
      console.error("Email send error:", emailErr);
    }

    // 4. Forward to webhook (optional)
    const webhookUrl = Deno.env.get("CONCIERGE_WEBHOOK_URL");
    const whatsappNumber = "491629471865";

    if (webhookUrl && webhookUrl.startsWith("http")) {
      const whatsappText = encodeURIComponent(
        `🖤 RE:BELLE™ Direct Inquiry\n\n` +
        `Name: ${payload.name}\n` +
        `Firma: ${payload.company}\n` +
        `E-Mail: ${payload.email}\n` +
        `Typ: ${payload.type}\n\n` +
        `Nachricht:\n${payload.message}`
      );

      const forwardPayload = {
        timestamp: new Date().toISOString(),
        source: "direct-inquiry",
        type: payload.type,
        name: payload.name.trim(),
        email: payload.email.trim(),
        company: payload.company.trim(),
        message: payload.message.trim(),
        ai_response: aiResponse,
        whatsapp_link: `https://wa.me/${whatsappNumber}?text=${whatsappText}`,
        whatsapp_number: `+${whatsappNumber}`,
      };

      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(forwardPayload),
        });
      } catch (whErr) {
        console.error("Webhook forward error:", whErr);
      }
    }

    return new Response(
      JSON.stringify({ success: true, response: aiResponse }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Concierge direct error:", e);
    return new Response(
      JSON.stringify({ error: "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
