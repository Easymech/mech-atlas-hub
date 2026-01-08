-- Create contents table for technical documentation
CREATE TABLE public.contents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('diagram', 'manual', 'catalog')),
  brand TEXT,
  model TEXT,
  year INTEGER,
  machine_type TEXT,
  system TEXT,
  file_url TEXT,
  image_url TEXT,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contents ENABLE ROW LEVEL SECURITY;

-- Public read access - anyone can view technical content
CREATE POLICY "Anyone can view contents"
ON public.contents
FOR SELECT
USING (true);

-- Create indexes for search optimization
CREATE INDEX idx_contents_type ON public.contents(type);
CREATE INDEX idx_contents_brand ON public.contents(brand);
CREATE INDEX idx_contents_model ON public.contents(model);
CREATE INDEX idx_contents_year ON public.contents(year);
CREATE INDEX idx_contents_machine_type ON public.contents(machine_type);
CREATE INDEX idx_contents_system ON public.contents(system);
CREATE INDEX idx_contents_title_search ON public.contents USING gin(to_tsvector('portuguese', title));
CREATE INDEX idx_contents_description_search ON public.contents USING gin(to_tsvector('portuguese', coalesce(description, '')));

-- Update trigger for timestamps
CREATE TRIGGER update_contents_updated_at
BEFORE UPDATE ON public.contents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();