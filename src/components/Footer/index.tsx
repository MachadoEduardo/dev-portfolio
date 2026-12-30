import Image from "next/image";
import { menu } from "../Navigation/utils/menu";
import Link from "next/link";
import { site } from "@/src/lib/site";

export default function Footer() {
  // Página estática: o ano é fixado no build e só muda no próximo deploy.
  const year = new Date().getFullYear();

  return (
    <footer className="dev-footer">
      <div className="footer-content container">
        <div className="footer-logo-container">
          <div className="footer-logo">
            <p>{site.name}</p>
            <div className="dot"></div>
          </div>

          <p className="footer-position">{site.role}</p>
        </div>

        <ul className="footer-menu">
          {menu.map((item) => (
            <li key={item.name}>
              <Link href={item.href}>{item.name}</Link>
            </li>
          ))}
        </ul>

        <div className="footer-actions">
          <div className="footer-socials">
            <a
              href={site.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <Image
                src="/icons/linkedin_icon_white.svg"
                alt="LinkedIn"
                width={0}
                height={0}
                className="h-5 w-auto cursor-pointer"
              />
            </a>

            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
            >
              <Image
                src="/icons/github_icon_white.svg"
                alt="GitHub"
                width={0}
                height={0}
                className="h-5 w-auto cursor-pointer"
              />
            </a>
          </div>

          <p className="footer-copyright"> © {year} {site.name}. Todos os direitos reservados. </p>
        </div>
      </div>
    </footer>
  );
}
