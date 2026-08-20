import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { FaultCode } from "@/hooks/useFaultCodes";
import {
  OFFLINE_UPDATED_EVENT,
  clearOfflineCodes,
  getLastSync,
  getOfflineCodes,
  removeOfflineCode,
  saveOfflineCodes,
  setLastSync,
} from "@/lib/offline/offlineStore";

const FAULT_CODE_COLUMNS =
  "id,code,brand,model,machine_type,system,description,probable_causes,recommended_tests,solutions,severity,risk_level,module,code_type,symptoms,step_by_step_diagnosis,tools_needed,impact,repair_time,data_source";

const ESSENTIALS_LIMIT = 400;

/**
 * Local (offline) technical library: fault codes cached on the device
 * so they stay available in the field without internet.
 */
export function useOfflineLibrary() {
  const [codes, setCodes] = useState<FaultCode[]>(() => getOfflineCodes());
  const [lastSync, setLastSyncState] = useState<string | null>(() => getLastSync());
  const [isSyncing, setIsSyncing] = useState(false);

  const refresh = useCallback(() => {
    setCodes(getOfflineCodes());
    setLastSyncState(getLastSync());
  }, []);

  useEffect(() => {
    window.addEventListener(OFFLINE_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(OFFLINE_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  const saveCode = useCallback((code: FaultCode) => {
    const ok = saveOfflineCodes([code]);
    if (ok) toast.success(`${code.code} disponível offline`);
    else toast.error("Armazenamento local cheio. Remova itens offline.");
    return ok;
  }, []);

  const removeCode = useCallback((code: string) => {
    removeOfflineCode(code);
    toast.success(`${code} removido do pacote offline`);
  }, []);

  const clearAll = useCallback(() => {
    clearOfflineCodes();
    toast.success("Pacote offline limpo");
  }, []);

  /** Downloads the most critical codes for field use. */
  const syncEssentials = useCallback(async () => {
    if (!navigator.onLine) {
      toast.error("Sem internet. Conecte-se para baixar o pacote offline.");
      return;
    }

    setIsSyncing(true);
    const { data, error } = await supabase
      .from("fault_codes")
      .select(FAULT_CODE_COLUMNS)
      .in("severity", ["critical", "high"])
      .order("code", { ascending: true })
      .limit(ESSENTIALS_LIMIT);

    if (error) {
      console.error("Offline sync error:", error);
      toast.error("Não foi possível baixar o pacote offline.");
      setIsSyncing(false);
      return;
    }

    const ok = saveOfflineCodes((data ?? []) as FaultCode[]);
    if (ok) {
      setLastSync(new Date().toISOString());
      toast.success(`${data?.length ?? 0} códigos essenciais salvos no dispositivo`);
    } else {
      toast.error("Armazenamento local cheio. Limpe o pacote offline e tente novamente.");
    }
    setIsSyncing(false);
  }, []);

  /** Caches the full technical record of a code by its code string. */
  const cacheCodeByCode = useCallback(async (code: string) => {
    if (!navigator.onLine) return false;
    const { data } = await supabase
      .from("fault_codes")
      .select(FAULT_CODE_COLUMNS)
      .ilike("code", code)
      .limit(1)
      .maybeSingle();
    if (!data) return false;
    return saveOfflineCodes([data as FaultCode]);
  }, []);

  return {
    codes,
    count: codes.length,
    lastSync,
    isSyncing,
    saveCode,
    removeCode,
    clearAll,
    syncEssentials,
    cacheCodeByCode,
    isCodeOffline: (code: string) => codes.some((c) => c.code === code),
  };
}
