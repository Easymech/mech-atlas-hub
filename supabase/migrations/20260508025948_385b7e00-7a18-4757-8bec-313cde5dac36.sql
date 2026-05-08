
CREATE TABLE public.diagnostics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  brand TEXT,
  model TEXT,
  year TEXT,
  fault_code TEXT,
  symptoms TEXT,
  detected_codes TEXT[],
  mode TEXT NOT NULL DEFAULT 'offline',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  severity TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_diagnostics_user ON public.diagnostics(user_id, created_at DESC);
CREATE INDEX idx_diagnostics_code ON public.diagnostics(fault_code);

ALTER TABLE public.diagnostics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own diagnostics"
  ON public.diagnostics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own diagnostics"
  ON public.diagnostics FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own diagnostics"
  ON public.diagnostics FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own diagnostics"
  ON public.diagnostics FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_diagnostics_updated_at
  BEFORE UPDATE ON public.diagnostics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
