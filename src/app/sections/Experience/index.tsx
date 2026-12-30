type Job = {
  period: string;
  place: string;
  role: string;
  description?: string;
  results?: { value: string; detail: string }[];
};

const jobs: Job[] = [
  {
    period: "Maio de 2026 até hoje",
    place: "MM Tech",
    role: "Desenvolvedor Full Stack",
    results: [
      {
        value: "3 a 5 minutos",
        detail:
          "por análise de limite de crédito. Antes, em um sistema terceirizado, eram de 15 a 20. Criei sozinho o módulo e o motor que recomenda o limite.",
      },
      {
        value: "13 a 16 mil notas fiscais",
        detail:
          "conferidas por mês, o que antes era feito à mão. Criei toda a automação. Nos casos sem problema, ela faz 95% do trabalho.",
      },
      {
        value: "Cerca de 120 áreas",
        detail:
          "no primeiro sistema de planejamento estratégico da empresa, com mais de 500 resultados esperados. Fiz a hierarquia, o mapa de objetivos, os drivers e a escala de valores.",
      },
    ],
  },
  {
    period: "Out. 2024 a maio 2026",
    place: "Lojas MM",
    role: "Suporte em Crédito e Cobrança",
    description:
      "Cuidei do CRM usado por toda a área e das integrações com campanhas, SMS, e-mail, protesto e empréstimo pessoal. Meus relatórios em SQL eram usados todos os dias pelas lideranças.",
  },
  {
    period: "Ago. a out. 2024",
    place: "Lojas MM",
    role: "Estágio em TI",
    description:
      "Criei consultas SQL para dados que antes eram buscados e montados à mão, e melhorei rotinas internas.",
  },
  {
    period: "2023 a 2025",
    place: "SENAC",
    role: "Análise e Desenvolvimento de Sistemas",
  },
];

export default function Experience() {
  return (
    <section
      className="section"
      id="experiencia"
      aria-labelledby="titulo-experiencia"
    >
      <h2 id="titulo-experiencia">Onde trabalhei</h2>
      <ul className="timeline">
        {jobs.map(({ period, place, role, description, results }) => (
          <li key={period}>
            <p className="when">{period}</p>
            <div>
              <h3>{place}</h3>
              <p className="muted">{role}</p>
            </div>
            {description && <p>{description}</p>}
            {results && (
              <dl className="results">
                {results.map(({ value, detail }) => (
                  <div key={value}>
                    <dt>{value}</dt>
                    <dd>{detail}</dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
