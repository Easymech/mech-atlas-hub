import previewDiagramElectrical from "@/assets/preview-diagram-electrical.jpg";
import previewDiagramHydraulic from "@/assets/preview-diagram-hydraulic.jpg";
import previewDiagramMotor from "@/assets/preview-diagram-motor.jpg";
import previewDiagramTransmission from "@/assets/preview-diagram-transmission.jpg";
import previewManual from "@/assets/preview-manual.jpg";
import previewCatalog from "@/assets/preview-catalog.jpg";

// Brand-specific images
import previewBrandCaterpillar from "@/assets/preview-brand-caterpillar.jpg";
import previewBrandKomatsu from "@/assets/preview-brand-komatsu.jpg";
import previewBrandJohnDeere from "@/assets/preview-brand-johndeere.jpg";
import previewBrandVolvo from "@/assets/preview-brand-volvo.jpg";
import previewBrandCase from "@/assets/preview-brand-case.jpg";
import previewBrandNewHolland from "@/assets/preview-brand-newholland.jpg";
import previewBrandMasseyFerguson from "@/assets/preview-brand-masseyferguson.jpg";
import previewBrandJCB from "@/assets/preview-brand-jcb.jpg";
import previewBrandHitachi from "@/assets/preview-brand-hitachi.jpg";
import previewBrandLiebherr from "@/assets/preview-brand-liebherr.jpg";
import previewBrandMercedes from "@/assets/preview-brand-mercedes.jpg";
import previewBrandScania from "@/assets/preview-brand-scania.jpg";

const imageMap: Record<string, string> = {
  "diagram-electrical": previewDiagramElectrical,
  "diagram-hydraulic": previewDiagramHydraulic,
  "diagram-motor": previewDiagramMotor,
  "diagram-transmission": previewDiagramTransmission,
  "manual": previewManual,
  "catalog": previewCatalog,
};

const brandImageMap: Record<string, string> = {
  "caterpillar": previewBrandCaterpillar,
  "cat": previewBrandCaterpillar,
  "komatsu": previewBrandKomatsu,
  "john deere": previewBrandJohnDeere,
  "johndeere": previewBrandJohnDeere,
  "volvo": previewBrandVolvo,
  "case": previewBrandCase,
  "case ih": previewBrandCase,
  "new holland": previewBrandNewHolland,
  "newholland": previewBrandNewHolland,
  "massey ferguson": previewBrandMasseyFerguson,
  "masseyferguson": previewBrandMasseyFerguson,
  "jcb": previewBrandJCB,
  "hitachi": previewBrandHitachi,
  "liebherr": previewBrandLiebherr,
  "mercedes-benz": previewBrandMercedes,
  "mercedes": previewBrandMercedes,
  "scania": previewBrandScania,
};

export function getContentImage(
  imageKey: string | null, 
  type?: string, 
  brand?: string | null
): string | undefined {
  // If there's a URL in the database, use it
  if (imageKey && imageKey.startsWith("http")) {
    return imageKey;
  }
  
  // If there's a mapped key, use it
  if (imageKey && imageMap[imageKey]) {
    return imageMap[imageKey];
  }
  
  // Try brand-specific image first
  if (brand) {
    const normalizedBrand = brand.toLowerCase().trim();
    if (brandImageMap[normalizedBrand]) {
      return brandImageMap[normalizedBrand];
    }
  }
  
  // Fallback based on type
  if (type === "diagram") return previewDiagramElectrical;
  if (type === "manual") return previewManual;
  if (type === "catalog") return previewCatalog;
  
  return undefined;
}

export function getBrandImage(brand: string | null): string | undefined {
  if (!brand) return undefined;
  const normalizedBrand = brand.toLowerCase().trim();
  return brandImageMap[normalizedBrand];
}
