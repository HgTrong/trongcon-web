import ClubsSection from "@/components/home/ClubsSection";
import CoachesStrip from "@/components/home/CoachesStrip";
import ContactSection from "@/components/home/ContactSection";
import HeroSection from "@/components/home/HeroSection";
import MembershipPackagesSection from "@/components/home/MembershipPackagesSection";
import PromoNewsSection from "@/components/home/PromoNewsSection";
import BrandValuesSection from "@/components/home/BrandValuesSection";
import AppPromoSection from "@/components/home/AppPromoSection";
import StartTodayCTA from "@/components/home/StartTodayCTA";
import PricingSection from "@/components/home/PricingSection";
import ScheduleSection from "@/components/home/ScheduleSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <MembershipPackagesSection />
      <PromoNewsSection />
      <BrandValuesSection />
      <ClubsSection />
      <CoachesStrip />
      <AppPromoSection />
      <StartTodayCTA />
      <ScheduleSection />
      <PricingSection />
      <ContactSection />
    </>
  );
}
