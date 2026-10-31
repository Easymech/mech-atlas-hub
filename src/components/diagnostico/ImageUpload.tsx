import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { Camera, X, ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  checkDiagnosticUploadAccess,
  isPlanRefusal,
  showLoginToast,
  showUpgradeToast,
} from "@/lib/uploadAccess";

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  disabled?: boolean;
}

class PlanRefusedError extends Error {}

export function ImageUpload({ images, onImagesChange, disabled }: ImageUploadProps) {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(async (file: File) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const ext = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("diagnostic-images")
      .upload(path, file, { contentType: file.type });

    if (error) {
      console.error("Upload error:", error);
      if (isPlanRefusal(error)) throw new PlanRefusedError();
      toast.error("Erro ao enviar imagem");
      return null;
    }

    // Bucket is private — issue a signed URL (7 days) so it works in chat history
    const { data: signed, error: signErr } = await supabase.storage
      .from("diagnostic-images")
      .createSignedUrl(path, 60 * 60 * 24 * 7);

    if (signErr || !signed?.signedUrl) {
      console.error("Signed URL error:", signErr);
      toast.error("Erro ao gerar URL da imagem");
      return null;
    }

    return signed.signedUrl;
  }, []);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const validFiles = Array.from(files).filter(f => {
      if (!f.type.startsWith("image/")) {
        toast.error(`"${f.name}" não é uma imagem válida`);
        return false;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast.error(`"${f.name}" excede 10MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;
    if (images.length + validFiles.length > 4) {
      toast.error("Máximo de 4 imagens por mensagem");
      return;
    }

    setIsUploading(true);
    try {
      // Plan check BEFORE any byte is sent to storage
      const access = await checkDiagnosticUploadAccess();
      if (access === "login") return showLoginToast(navigate);
      if (access === "upgrade") return showUpgradeToast(navigate);

      const urls = await Promise.all(validFiles.map(uploadFile));
      const validUrls = urls.filter(Boolean) as string[];
      if (validUrls.length > 0) {
        onImagesChange([...images, ...validUrls]);
      }
    } catch (err) {
      if (err instanceof PlanRefusedError) showUpgradeToast(navigate);
      else toast.error("Erro ao enviar imagem");
    } finally {
      setIsUploading(false);
    }
  }, [images, onImagesChange, uploadFile, navigate]);

  const removeImage = useCallback((index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  }, [images, onImagesChange]);

  return (
    <div className="flex flex-col gap-2">
      {/* Image previews */}
      {images.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {images.map((url, i) => (
            <div key={i} className="relative w-16 h-16 rounded-md overflow-hidden border border-border group">
              <img src={url} alt={`Imagem ${i + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-bl-md p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload buttons */}
      <div className="flex gap-1">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                disabled={disabled || isUploading || images.length >= 4}
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Anexar imagem</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                disabled={disabled || isUploading || images.length >= 4}
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Tirar foto</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}
