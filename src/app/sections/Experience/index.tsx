const jobs = [
  {
    period: "Maio de 2026 até hoje",
    place: "MM Tech",
    role: "Desenvolvedor Full Stack",
    description:
      "Criei sozinho o módulo de análise de limite, com motor de decisão. Também atuei na conferência automática de notas fiscais e no módulo que reúne os indicadores da empresa.",
  },
  {
    period: "Out. 2024 a maio 2026",
    place: "Lojas MM",
    role: "Suporte em Crédito e Cobrança",
    description:
      "Mantive e integrei o CRM da área e montei relatórios com SQL.",
  },
  {
    period: "Ago. a out. 2024",
    place: "Lojas MM",
    role: "Estágio em TI",
    description: "Ajudei no desenvolvimento e nos testes de sistemas internos.",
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
        {jobs.map(({ period, place, role, description }) => (
          <li key={period}>
            <p className="when">{period}</p>
            <div>
              <h3>{place}</h3>
              <p className="muted">{role}</p>
            </div>
            {description && <p>{description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
