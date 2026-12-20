
import HeroSection from '../components/sections/HeroSection';
import ProcessSection from '@/components/sections/ProcessSection';
import CollectionSection from '@/components/sections/CollectionSection';
import FeaturedEssenceSection from '@/components/sections/FeaturedEssenceSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedEssenceSection />
      <ProcessSection />
      <CollectionSection />
    </>
  );
}
