import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { QuickAccessSection } from "@/components/home/QuickAccessSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { FeaturedContentSection } from "@/components/home/FeaturedContentSection";
import { CTASection } from "@/components/home/CTASection";
import { BrandsSection } from "@/components/home/BrandsSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background scrollbar-industrial">
      <Header />
      <HeroSection />
      <QuickAccessSection />
      <CategoriesSection />
      <FeaturedContentSection />
      <CTASection />
      <BrandsSection />
      <Footer />
    </div>
  );
};

export default Index;
