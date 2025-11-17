import { HeroSection } from '@/components/website/HeroSection';
import { FeaturedServices } from '@/components/website/FeaturedServices';
import { Testimonials } from '@/components/website/Testimonials';
import { WhyChooseUs } from '@/components/website/WhyChooseUs';
import ServicesPage from './services/page';
import ContactPage from './contact/page';
import LoyaltyPage from './loyalty/page';
import AboutPage from './about/page';

export default function WebHome() {
  return (
    <main>
      <div id="home">
        <HeroSection />
      </div>
      <div id="services">
        <ServicesPage />
      </div>
      <div id="about">
        <AboutPage />
      </div>
       <div id="loyalty">
        <LoyaltyPage />
      </div>
      <div id="contact">
        <ContactPage />
      </div>
      <Testimonials />
    </main>
  );
}
