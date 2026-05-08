import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { ScannerDashboard } from "@/components/home/ScannerDashboard";
import { CTASection } from "@/components/home/CTASection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background scrollbar-industrial">
      <Header />
      <HeroSection />
      <ScannerDashboard />
      <CTASection />
      <Footer />
    </div>
  );
};

export default Index;
