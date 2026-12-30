import Image from "next/image";
import Link from "next/link";
import { site } from "@/src/lib/site";
import CommandPalette from "./CommandPalette";
import SoundToggle from "./SoundToggle";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header>
      <Link className="logo" href="/">
        <Image
          src="/icon.svg"
          alt={`${site.name}, página inicial`}
          width={46}
          height={38}
        />
      </Link>

      <nav aria-label="Principal">
        <Link href="/#projetos">Projetos</Link>
        <Link href="/#experiencia">Experiência</Link>
        <Link href="/#contato">Contato</Link>
        <CommandPalette />
        <SoundToggle />
        <ThemeToggle />
      </nav>
    </header>
  );
}
