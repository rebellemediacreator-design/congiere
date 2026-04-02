import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type Status = "loading" | "valid" | "already" | "invalid" | "success" | "error";

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    const validate = async () => {
      try {
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${token}`;
        const res = await fetch(url, {
          headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        });
        const data = await res.json();
        if (res.ok && data.valid) setStatus("valid");
        else if (data.reason === "already_unsubscribed") setStatus("already");
        else setStatus("invalid");
      } catch {
        setStatus("error");
      }
    };
    validate();
  }, [token]);

  const handleUnsubscribe = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (error) { setStatus("error"); return; }
      if (data?.success) setStatus("success");
      else if (data?.reason === "already_unsubscribed") setStatus("already");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-sm w-full text-center">
        <p className="text-[9px] tracking-[0.5em] uppercase text-muted-foreground/60 mb-8">
          RE:BELLE™ Media
        </p>
        {status === "loading" && <p className="text-sm text-muted-foreground">Wird geladen…</p>}
        {status === "valid" && (
          <>
            <h1 className="font-display text-xl mb-4 text-foreground">E-Mails abbestellen?</h1>
            <p className="text-sm text-muted-foreground mb-8">Du wirst keine weiteren E-Mails von uns erhalten.</p>
            <button
              onClick={handleUnsubscribe}
              className="px-6 py-3 text-[11px] tracking-[0.2em] uppercase border border-foreground/30 text-foreground/80 hover:bg-foreground hover:text-background transition-all duration-500"
            >
              Abbestellen
            </button>
          </>
        )}
        {status === "already" && (
          <>
            <h1 className="font-display text-xl mb-4 text-foreground">Bereits abbestellt</h1>
            <p className="text-sm text-muted-foreground">Du erhältst bereits keine E-Mails mehr.</p>
          </>
        )}
        {status === "success" && (
          <>
            <h1 className="font-display text-xl mb-4 text-foreground">Erfolgreich abbestellt</h1>
            <p className="text-sm text-muted-foreground">Du wirst keine weiteren E-Mails erhalten.</p>
          </>
        )}
        {status === "invalid" && (
          <>
            <h1 className="font-display text-xl mb-4 text-foreground">Ungültiger Link</h1>
            <p className="text-sm text-muted-foreground">Dieser Abmelde-Link ist ungültig oder abgelaufen.</p>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="font-display text-xl mb-4 text-foreground">Fehler</h1>
            <p className="text-sm text-muted-foreground">Etwas ist schiefgelaufen. Bitte versuche es später erneut.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default Unsubscribe;
