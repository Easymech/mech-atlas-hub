import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { QuickAccessSection } from "@/components/home/QuickAccessSection";
import { StatsSection } from "@/components/home/StatsSection";
import { CTASection } from "@/components/home/CTASection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background scrollbar-industrial">
      <Header />
      <HeroSection />
      <QuickAccessSection />
      <StatsSection />
      <CTASection />
      <Footer />
    </div>
  );
};

export default Index;
