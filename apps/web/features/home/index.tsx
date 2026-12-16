import AnnouncementBanner from "@/features/shared/announcement/announcement-banner";
import CtaSection from "./components/cta/cta-section";
import DriveSection from "./components/drive/drive-section";
import FilesSection from "./components/files/files-section";
import HomeFooter from "./components/footer/home-footer";
import HeroSection from "./components/hero/hero-section";
import HomeNav from "./components/nav/home-nav";
import PricingSection from "./components/pricing/pricing-section";
import WorkspaceSection from "./components/workspace/workspace-section";

export default function Home() {
  return (
    <div className="h-dvh w-full shrink-0 scroll-smooth overflow-x-hidden overflow-y-auto overscroll-y-contain">
      <AnnouncementBanner />
      <HomeNav />
      <main>
        <HeroSection />
        <DriveSection />
        <FilesSection />
        <WorkspaceSection />
        <PricingSection />
        <CtaSection />
      </main>
      <HomeFooter />
    </div>
  );
}
