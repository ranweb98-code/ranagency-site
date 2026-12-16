import { Navbar } from "@/components/site/navbar";
import { HeroSection } from "@/components/site/hero-section";
import { HearAgentsSection } from "@/components/site/hear-agents-section";
import { AboutSection } from "@/components/site/about-section";
import { AgentsSection } from "@/components/site/agents-section";
import { ServicesSection } from "@/components/site/services-section";
import { VoiceExamplesSection } from "@/components/site/voice-examples-section";
import { CrmDashboardSection } from "@/components/site/crm-dashboard-section";
import { IndustriesStrip } from "@/components/site/industries-strip";
import { FeaturesSection } from "@/components/site/features-section";
import { ProcessSection } from "@/components/site/process-section";
import { UseCasesSection } from "@/components/site/use-cases-section";
import { GrowthTimelineSection } from "@/components/site/growth-timeline-section";
import { TestimonialsSection } from "@/components/site/testimonials-section";
import { FoundingOfferSection } from "@/components/site/founding-offer-section";
import { CtaFaqSection } from "@/components/site/cta-faq-section";
import { Footer } from "@/components/site/footer";

// The CRM preview is generated demo data stamped with "now"; without this the
// page is frozen at the deploy and its dates age. Same hourly refresh the demo
// workspace itself uses.
export const revalidate = 3600;

export default function Home() {
  return (
    <main id="main-content" className="flex min-h-screen flex-col">
      <Navbar />
      <HeroSection />
      <HearAgentsSection />
      <AboutSection />
      <IndustriesStrip />
      <AgentsSection />
      <ServicesSection />
      <VoiceExamplesSection />
      <CrmDashboardSection />
      <FeaturesSection />
      <ProcessSection />
      <UseCasesSection />
      <GrowthTimelineSection />
      <TestimonialsSection />
      <FoundingOfferSection />
      <CtaFaqSection />
      <Footer />
    </main>
  );
}
