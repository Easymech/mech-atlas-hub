-- Add data_source column: 'sae_generic' or 'manufacturer_verified'
ALTER TABLE public.fault_codes
  ADD COLUMN IF NOT EXISTS data_source text NOT NULL DEFAULT 'sae_generic';

ALTER TABLE public.fault_codes
  ADD CONSTRAINT fault_codes_data_source_chk
  CHECK (data_source IN ('sae_generic', 'manufacturer_verified'));

CREATE INDEX IF NOT EXISTS fault_codes_data_source_idx
  ON public.fault_codes (data_source);