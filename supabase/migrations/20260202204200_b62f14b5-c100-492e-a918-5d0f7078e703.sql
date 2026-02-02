-- Tabela de Códigos de Falha
CREATE TABLE public.fault_codes (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(50) NOT NULL,
    brand VARCHAR(100),
    model VARCHAR(100),
    machine_type VARCHAR(100),
    system VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    probable_causes TEXT[],
    recommended_tests TEXT[],
    solutions TEXT[],
    severity VARCHAR(20) DEFAULT 'medium',
    risk_level VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.fault_codes ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view fault codes" 
ON public.fault_codes 
FOR SELECT 
USING (true);

-- Create index for faster searches
CREATE INDEX idx_fault_codes_code ON public.fault_codes(code);
CREATE INDEX idx_fault_codes_brand ON public.fault_codes(brand);
CREATE INDEX idx_fault_codes_system ON public.fault_codes(system);

-- Tabela de Planos de Manutenção
CREATE TABLE public.maintenance_plans (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    machine_type VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    interval_hours INTEGER,
    interval_km INTEGER,
    interval_months INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.maintenance_plans ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view maintenance plans" 
ON public.maintenance_plans 
FOR SELECT 
USING (true);

-- Tabela de Itens de Manutenção
CREATE TABLE public.maintenance_items (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    plan_id UUID NOT NULL REFERENCES public.maintenance_plans(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    part_number VARCHAR(100),
    quantity VARCHAR(50),
    specifications TEXT,
    torque_value VARCHAR(100),
    notes TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.maintenance_items ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view maintenance items" 
ON public.maintenance_items 
FOR SELECT 
USING (true);

-- Create index
CREATE INDEX idx_maintenance_items_plan_id ON public.maintenance_items(plan_id);

-- Tabela de Checklists de Manutenção do Usuário
CREATE TABLE public.user_maintenance_checklists (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    plan_id UUID NOT NULL REFERENCES public.maintenance_plans(id) ON DELETE CASCADE,
    machine_identifier VARCHAR(255),
    current_hours INTEGER,
    current_km INTEGER,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_maintenance_checklists ENABLE ROW LEVEL SECURITY;

-- User-specific access
CREATE POLICY "Users can view their own checklists" 
ON public.user_maintenance_checklists 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own checklists" 
ON public.user_maintenance_checklists 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checklists" 
ON public.user_maintenance_checklists 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own checklists" 
ON public.user_maintenance_checklists 
FOR DELETE 
USING (auth.uid() = user_id);

-- Tabela de Itens Completados no Checklist
CREATE TABLE public.checklist_completed_items (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    checklist_id UUID NOT NULL REFERENCES public.user_maintenance_checklists(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.maintenance_items(id) ON DELETE CASCADE,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    notes TEXT
);

-- Enable RLS
ALTER TABLE public.checklist_completed_items ENABLE ROW LEVEL SECURITY;

-- User access via checklist ownership
CREATE POLICY "Users can view their completed items" 
ON public.checklist_completed_items 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.user_maintenance_checklists 
        WHERE id = checklist_completed_items.checklist_id 
        AND user_id = auth.uid()
    )
);

CREATE POLICY "Users can insert their completed items" 
ON public.checklist_completed_items 
FOR INSERT 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_maintenance_checklists 
        WHERE id = checklist_completed_items.checklist_id 
        AND user_id = auth.uid()
    )
);

CREATE POLICY "Users can delete their completed items" 
ON public.checklist_completed_items 
FOR DELETE 
USING (
    EXISTS (
        SELECT 1 FROM public.user_maintenance_checklists 
        WHERE id = checklist_completed_items.checklist_id 
        AND user_id = auth.uid()
    )
);

CREATE INDEX idx_checklist_completed_items_checklist ON public.checklist_completed_items(checklist_id);

-- Trigger para updated_at
CREATE TRIGGER update_fault_codes_updated_at
    BEFORE UPDATE ON public.fault_codes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_maintenance_plans_updated_at
    BEFORE UPDATE ON public.maintenance_plans
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_maintenance_checklists_updated_at
    BEFORE UPDATE ON public.user_maintenance_checklists
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();