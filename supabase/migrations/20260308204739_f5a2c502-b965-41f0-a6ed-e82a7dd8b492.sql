
-- Add new columns to fault_codes table for comprehensive diagnostic data
ALTER TABLE public.fault_codes
  ADD COLUMN IF NOT EXISTS module varchar NULL,
  ADD COLUMN IF NOT EXISTS code_type varchar NULL DEFAULT 'DTC',
  ADD COLUMN IF NOT EXISTS symptoms text[] NULL,
  ADD COLUMN IF NOT EXISTS step_by_step_diagnosis text[] NULL,
  ADD COLUMN IF NOT EXISTS tools_needed text[] NULL,
  ADD COLUMN IF NOT EXISTS impact text NULL,
  ADD COLUMN IF NOT EXISTS repair_time varchar NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.fault_codes.module IS 'Electronic module (ECU, TCM, BCM, etc.)';
COMMENT ON COLUMN public.fault_codes.code_type IS 'Code standard: SPN, FMI, MID, PID, SID, DTC, OBD-II';
COMMENT ON COLUMN public.fault_codes.symptoms IS 'Machine symptoms array';
COMMENT ON COLUMN public.fault_codes.step_by_step_diagnosis IS 'Step-by-step diagnosis procedure';
COMMENT ON COLUMN public.fault_codes.tools_needed IS 'Tools needed for diagnosis';
COMMENT ON COLUMN public.fault_codes.impact IS 'Impact on machine operation';
COMMENT ON COLUMN public.fault_codes.repair_time IS 'Average repair time estimate';
