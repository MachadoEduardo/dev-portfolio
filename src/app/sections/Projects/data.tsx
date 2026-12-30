export interface Project {
  id: number;
  name: string;
  description: string;
  mockupSrc?: string;
  mockupAlt?: string;
  techs: string[];
  href: string;
  demoHref?: string;
}

export const projects: Project[] = [
  {
    id: 1,
    name: "Rumo",
    description:
      "Compara um currículo com uma vaga e mostra, requisito por requisito, o trecho que comprova cada resposta. O modelo de linguagem classifica; o código confere as citações e calcula a nota. Na medição de dezembro de 2026, 51 de 62 classificações foram iguais às do gabarito, em 6 pares fictícios. Projeto pessoal, feito com apoio de agentes de código.",
    mockupSrc: "/images/projects/rumo.webp",
    mockupAlt:
      "Tela do Rumo com nota 84 de 100, o cálculo da nota e o trecho do currículo citado",
    techs: ["Python/FastAPI", "Next.js", "PostgreSQL", "Redis", "Gemini"],
    href: "https://github.com/MachadoEduardo/rumo",
    demoHref: "https://rumo-roan.vercel.app",
  },
  {
    id: 2,
    name: "Fillobby",
    description:
      "Ajuda grupos de amigos a decidir o que jogar: sugestões, votação, confirmação de quem está pronto e histórico. Fui o principal autor em uma equipe de três. O voto é gravado em transação para não duplicar, e o contrato OpenAPI mantém interface e API alinhadas.",
    mockupSrc: "/images/projects/fillobby.webp",
    mockupAlt:
      "Página inicial do Fillobby com o título Seus amigos. Seus jogos. Uma escolha simples.",
    techs: ["React", "TypeScript", "Node.js/Express", "MongoDB", "Playwright"],
    href: "https://github.com/MachadoEduardo/fillobby-frontend",
  },
  {
    id: 3,
    name: "DRS ERP",
    description:
      "Base de um ERP para o varejo de comunicação visual com várias filiais, em estágio inicial. Até aqui, o sistema tem autenticação, usuários, filiais e permissões. Trabalhei em dupla, principalmente na interface em Nuxt e em partes da API em Laravel.",
    techs: ["PHP/Laravel", "Vue/Nuxt", "PrimeVue", "PostgreSQL", "Docker"],
    href: "https://github.com/E2S-Systems/DRS",
  },
];
