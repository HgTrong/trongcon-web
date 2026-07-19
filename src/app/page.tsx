import ClubsSection from "@/components/home/ClubsSection";
import ContactSection from "@/components/home/ContactSection";
import GymHighlights from "@/components/home/GymHighlights";
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import MemberUtilities from "@/components/home/MemberUtilities";
import PricingSection from "@/components/home/PricingSection";
import ScheduleSection from "@/components/home/ScheduleSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <GymHighlights />
      <HowItWorks />
      <MemberUtilities />
      <ClubsSection />
      <ScheduleSection />
      <PricingSection />
      <ContactSection />
    </>
  );
}
