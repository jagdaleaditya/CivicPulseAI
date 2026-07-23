import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Features from "../components/Features";
import HowItWorks from "../components/HowItWorks";
import StatsSection from "../components/StatsSection";
import TestimonialsSection from "../components/TestimonialsSection";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

export default function LandingPage() {
  return (
    <div className="bg-slate-950">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <StatsSection />
      <TestimonialsSection />
      <CTA />
      <Footer />
    </div>
  );
}
