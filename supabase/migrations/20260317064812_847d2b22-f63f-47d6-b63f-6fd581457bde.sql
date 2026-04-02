
CREATE TABLE public.concierge_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  fit TEXT NOT NULL DEFAULT 'low',
  topic TEXT NOT NULL DEFAULT '',
  problem TEXT NOT NULL DEFAULT '',
  urgency TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT ''
);

-- No RLS needed: table is only written to by the edge function (service role), not by clients
ALTER TABLE public.concierge_leads ENABLE ROW LEVEL SECURITY;
