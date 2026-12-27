import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

/** Image bytes are fetched with the user's session; no reusable storage link is rendered. */
export function PrivateDiagnosticImage({ source, alt, className }: { source: string; alt: string; className?: string }) {
  const { user } = useAuth();
  const [preview, setPreview] = useState<{ blob: Blob; url: string } | null>(null);
  const { data } = useQuery({
    queryKey: ["private-diagnostic-image", user?.id, source],
    enabled: !!user && !!source,
    gcTime: 0,
    queryFn: async () => {
      let path = source;
      if (source.includes(":") || source.startsWith("/")) {
        const url = new URL(source);
        const prefix = "/storage/v1/object/sign/diagnostic-images/";
        if (url.origin !== new URL(import.meta.env.VITE_SUPABASE_URL).origin || !url.pathname.startsWith(prefix)) throw new Error("Imagem inválida");
        path = decodeURIComponent(url.pathname.slice(prefix.length));
      }
      const segments = path.split("/");
      if (segments[0] !== user.id || segments.some(s => !s || s === "." || s === ".." || s.includes("\\"))) throw new Error("Imagem não autorizada");
      const { data: blob, error } = await supabase.storage.from("diagnostic-images").download(path);
      if (error) throw error;
      return blob;
    },
    retry: false,
  });
  useEffect(() => {
    if (!data || !user) return;
    const url = URL.createObjectURL(data);
    setPreview({ blob: data, url });
    return () => URL.revokeObjectURL(url);
  }, [data, user?.id]);
  if (!user || !data || preview?.blob !== data) return <span className={className} role="img" aria-label={alt}>Imagem privada</span>;
  return <img src={preview.url} alt={alt} className={className} />;
}