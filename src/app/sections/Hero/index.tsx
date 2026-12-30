import Image from "next/image";
import Button from "@/src/components/Button";
import { site } from "@/src/lib/site";

export default function Hero() {
  return (
    <section id="inicio" className="section-home-hero">
      <div className="home-hero-content container">
        <div>
          <h1>{site.name}</h1>
          <p className="home-hero-role">{site.role}</p>
          <p className="home-hero-headline">{site.headline}</p>

          <div className="home-hero-actions">
            <Button href="#projetos">Ver projetos</Button>
            <Button href={site.cv} variant="secondary" download>
              Baixar CV
            </Button>
          </div>
        </div>

        <Image
          src="/images/hero_illustration.webp"
          alt=""
          width={580}
          height={755}
          loading="eager"
        />
      </div>
    </section>
  );
}
