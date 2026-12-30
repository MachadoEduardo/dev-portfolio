import type { Metadata } from "next";
import { site } from "@/src/lib/site";
import Hero from '@/src/app/sections/Hero'
import Contributions from './sections/Contributions';
import Experience from './sections/Experience';
import Testimonials from './sections/Testimonials';
import Contact from './sections/Contact';
import Projects from './sections/Projects';
import RumoDemo from './sections/RumoDemo';
import Tools from './sections/Tools';

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    url: site.url,
    sameAs: [site.linkedin, site.github],
    description: site.description,
    worksFor: { "@type": "Organization", name: "MM Tech" },
  },
};

export default function Home() {
  return (
    <div className="home-page container-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero/>
      <Projects/>
      <RumoDemo/>
      <Experience/>
      <Contributions/>
      <Tools/>
      <Testimonials/>
      <Contact/>
    </div>
  );
}
