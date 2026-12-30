import Icon from "@/src/components/Icon";
import { site } from "@/src/lib/site";
import CopyEmailButton from "./CopyEmailButton";
import PaperSea from "./PaperSea";

export default function Contact() {
  return (
    <section className="contact" id="contato" aria-labelledby="titulo-contato">
      <h2 id="titulo-contato">Vamos conversar?</h2>
      <p>Me escreva por e-mail ou pelo LinkedIn.</p>

      <div className="actions">
        <a className="btn btn-primary" href={`mailto:${site.email}`}>
          <Icon name="mail" /> Enviar e-mail
        </a>
        <CopyEmailButton />
        <a
          className="btn btn-round"
          href={site.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <Icon name="github" />
        </a>
        <a
          className="btn btn-round"
          href={site.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
        >
          <Icon name="linkedin" />
        </a>
      </div>

      <PaperSea />
    </section>
  );
}
