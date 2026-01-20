import previewDiagramElectrical from "@/assets/preview-diagram-electrical.jpg";
import previewDiagramHydraulic from "@/assets/preview-diagram-hydraulic.jpg";
import previewDiagramMotor from "@/assets/preview-diagram-motor.jpg";
import previewDiagramTransmission from "@/assets/preview-diagram-transmission.jpg";
import previewManual from "@/assets/preview-manual.jpg";
import previewCatalog from "@/assets/preview-catalog.jpg";

const imageMap: Record<string, string> = {
  "diagram-electrical": previewDiagramElectrical,
  "diagram-hydraulic": previewDiagramHydraulic,
  "diagram-motor": previewDiagramMotor,
  "diagram-transmission": previewDiagramTransmission,
  "manual": previewManual,
  "catalog": previewCatalog,
};

export function getContentImage(imageKey: string | null, type?: string): string | undefined {
  if (!imageKey) {
    // Fallback based on type
    if (type === "diagram") return previewDiagramElectrical;
    if (type === "manual") return previewManual;
    if (type === "catalog") return previewCatalog;
    return undefined;
  }
  
  // If it's a URL (starts with http), return as-is
  if (imageKey.startsWith("http")) {
    return imageKey;
  }
  
  // Map the key to the imported image
  return imageMap[imageKey] || undefined;
}
