import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { ScanLine, Camera, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  checkDiagnosticUploadAccess,
  isPlanRefusal,
  showLoginToast,
  showUpgradeToast,
} from "@/lib/uploadAccess";

interface OcrResult {
  codes: { code: string; confidence: string }[];
  image_description: string;
}

interface OcrScannerProps {
  onCodesFound: (codes: string[], imageUrl: string) => void;
  disabled?: boolean;
}

const OCR_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ocr-scan`;

export function OcrScanner({ onCodesFound, disabled }: OcrScannerProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<OcrResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setResult(null);
    setPreviewUrl(null);
    setIsOpen(false);
  }, []);

  const openScanner = useCallback(async () => {
    setIsChecking(true);
    try {
      const access = await checkDiagnosticUploadAccess();
      if (access === "login") return showLoginToast(navigate);
      if (access === "upgrade") return showUpgradeToast(navigate);
      setIsOpen(true);
    } finally {
      setIsChecking(false);
    }
  }, [navigate]);

  const uploadAndScan = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem válida");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Imagem excede 10MB");
      return;
    }

    // Plan check BEFORE any byte is sent to storage
    const access = await checkDiagnosticUploadAccess();
    if (access === "login") return showLoginToast(navigate);
    if (access === "upgrade") {
      setIsOpen(false);
      return showUpgradeToast(navigate);
    }

    // Show local preview
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setIsUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        showLoginToast(navigate);
        return;
      }

      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/ocr-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("diagnostic-images")
        .upload(path, file, { contentType: file.type });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        if (isPlanRefusal(uploadError)) {
          setPreviewUrl(null);
          setIsOpen(false);
          showUpgradeToast(navigate);
        } else {
          toast.error("Erro ao enviar imagem");
        }
        return;
      }

      const { data: signed, error: signErr } = await supabase.storage
        .from("diagnostic-images")
        .createSignedUrl(path, 60 * 60 * 24 * 7);

      if (signErr || !signed?.signedUrl) {
        toast.error("Erro ao gerar URL da imagem");
        console.error("Signed URL error:", signErr);
        return;
      }

      const imageUrl = signed.signedUrl;
      setPreviewUrl(imageUrl);
      setIsUploading(false);
      setIsScanning(true);

      // Call OCR edge function
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) throw new Error("Faça login para usar este recurso.");

      const resp = await fetch(OCR_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ imageUrl }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        if (resp.status === 403) {
          setPreviewUrl(null);
          setIsOpen(false);
          showUpgradeToast(navigate);
          return;
        }
        throw new Error(errData.error || "Erro no scanner OCR");
      }

      const ocrResult: OcrResult = await resp.json();
      setResult(ocrResult);

      if (ocrResult.codes.length > 0) {
        toast.success(`${ocrResult.codes.length} código(s) encontrado(s)!`);
      } else {
        toast.info("Nenhum código de erro encontrado na imagem");
      }
    } catch (err) {
      console.error("OCR error:", err);
      toast.error(err instanceof Error ? err.message : "Erro no scanner");
    } finally {
      setIsUploading(false);
      setIsScanning(false);
      URL.revokeObjectURL(localUrl);
    }
  }, [navigate]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadAndScan(file);
    e.target.value = "";
  }, [uploadAndScan]);

  const handleUseCodes = useCallback(() => {
    if (!result || result.codes.length === 0 || !previewUrl) return;
    const codes = result.codes.map(c => c.code);
    onCodesFound(codes, previewUrl);
    reset();
  }, [result, previewUrl, onCodesFound, reset]);

  const confidenceBadge = (confidence: string) => {
    const map: Record<string, { variant: "default" | "secondary" | "destructive"; label: string }> = {
      alta: { variant: "default", label: "Alta" },
      media: { variant: "secondary", label: "Média" },
      baixa: { variant: "destructive", label: "Baixa" },
    };
    const c = map[confidence] || map.media;
    return <Badge variant={c.variant} className="text-[10px] px-1.5 py-0">{c.label}</Badge>;
  };

  if (!isOpen) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={openScanner}
        disabled={disabled || isChecking}
        className="flex items-center gap-2 border-primary/30 text-primary hover:bg-primary/5"
      >
        {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
        Scanner OCR
      </Button>
    );
  }

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScanLine className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Scanner de Códigos OCR</span>
          </div>
          <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={reset}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Capture buttons */}
        {!previewUrl && (
          <div className="flex gap-2">
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            <Button type="button" variant="default" size="sm" onClick={() => cameraRef.current?.click()} className="flex-1 gap-2">
              <Camera className="w-4 h-4" />
              Tirar Foto
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="flex-1 gap-2">
              <ScanLine className="w-4 h-4" />
              Galeria
            </Button>
          </div>
        )}

        {/* Preview + loading */}
        {previewUrl && (
          <div className="relative rounded-md overflow-hidden border border-border">
            <img src={previewUrl} alt="Scanner" className="w-full max-h-48 object-contain bg-black/5" />
            {(isUploading || isScanning) && (
              <div className="absolute inset-0 bg-background/70 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <span className="text-xs font-medium text-foreground">
                  {isUploading ? "Enviando imagem..." : "Analisando códigos..."}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{result.image_description}</p>
            {result.codes.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {result.codes.map((c, i) => (
                    <div key={i} className="flex items-center gap-1.5 bg-background border border-border rounded-md px-2 py-1">
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                      <span className="text-sm font-mono font-bold">{c.code}</span>
                      {confidenceBadge(c.confidence)}
                    </div>
                  ))}
                </div>
                <Button type="button" size="sm" className="w-full gap-2" onClick={handleUseCodes}>
                  <ScanLine className="w-4 h-4" />
                  Diagnosticar {result.codes.length} código(s)
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <AlertCircle className="w-4 h-4" />
                Nenhum código encontrado. Tente outra foto com melhor visibilidade.
              </div>
            )}
            <Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => { setResult(null); setPreviewUrl(null); }}>
              Escanear novamente
            </Button>
          </div>
        )}

        <p className="text-[10px] text-muted-foreground text-center">
          Aponte para o painel, display ou tela do scanner para leitura automática dos códigos
        </p>
      </CardContent>
    </Card>
  );
}
