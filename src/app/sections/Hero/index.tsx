import Icon from "@/src/components/Icon";
import { site } from "@/src/lib/site";
import HeroStage from "./HeroStage";
import PlayfulName from "./PlayfulName";

export default function Hero() {
  return (
    <HeroStage>
      <p className="location">
        <Icon name="pin" />
        {site.location}
      </p>

      <h1 id="nome">
        <PlayfulName name={site.name} />{" "}
        <span className="role">{site.role}</span>
      </h1>

      <p className="summary">
        Faço sistemas web e automações na MM Tech. Por conta própria, criei o{" "}
        <a href="#rumo">Rumo</a>, que usa IA para comparar currículos com vagas.
      </p>

      <div className="actions">
        <a className="btn btn-primary" href={site.cv} download>
          Baixar CV <Icon name="download" />
        </a>
        <a className="btn" href={`mailto:${site.email}`}>
          E-mail <Icon name="mail" />
        </a>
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
    </HeroStage>
  );
}
