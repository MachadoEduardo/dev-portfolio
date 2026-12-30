import { site } from "@/src/lib/site";

export default function Footer() {
  // Calculado na geração da página, que se renova todo dia.
  const year = new Date().getFullYear();

  return (
    <footer>
      © {year} {site.name}
    </footer>
  );
}
