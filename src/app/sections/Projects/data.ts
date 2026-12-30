export type Project = {
  name: string;
  summary: string;
  demo?: string;
  code: string;
  cover: { color: string; ink: string; tagline: string };
  /** Tela do projeto. Sem ela, a capa mostra as tecnologias. */
  screenshot?: { src: string; alt: string };
  logos?: { src: string; alt: string }[];
  story: string;
  highlight: { value: string; detail: string };
  techs: string;
};

export const projects: Project[] = [
  {
    name: "Rumo",
    summary:
      "Mostra o que um currículo comprova para cada requisito de uma vaga.",
    demo: "https://rumo-roan.vercel.app",
    code: "https://github.com/MachadoEduardo/rumo",
    cover: { color: "#18175b", ink: "#fff", tagline: "Currículo contra vaga." },
    screenshot: {
      src: "/images/projects/rumo.webp",
      alt: "Análise no Rumo com nota 84 de 100",
    },
    story:
      "A IA lê o currículo e a vaga. Depois, o código confere cada trecho citado e calcula a nota.",
    highlight: {
      value: "51 de 62",
      detail: "respostas iguais ao gabarito, em 6 pares fictícios",
    },
    techs: "FastAPI, Next.js, PostgreSQL, Redis e Gemini",
  },
  {
    name: "Fillobby",
    summary:
      "Ajuda grupos de amigos a escolher o que jogar e ver quem está pronto.",
    demo: "https://fillobby-frontend.vercel.app",
    code: "https://github.com/MachadoEduardo/fillobby-frontend",
    cover: {
      color: "#0f0f0f",
      ink: "#fff",
      tagline: "Seus amigos, seus jogos.",
    },
    screenshot: {
      src: "/images/projects/fillobby.webp",
      alt: "Página inicial do Fillobby",
    },
    story:
      "Cada pessoa sugere e vota. Dois votos ao mesmo tempo não se duplicam, porque são gravados em uma transação.",
    highlight: { value: "Trio", detail: "Fui o principal autor" },
    techs: "React, Node.js, Express, MongoDB e Playwright",
  },
  {
    name: "DRS",
    summary:
      "O começo de um ERP para lojas de comunicação visual, feito em dupla.",
    code: "https://github.com/E2S-Systems/DRS",
    cover: { color: "#fff", ink: "#0f0f0f", tagline: "Em construção." },
    logos: [
      { src: "/icons/tools/laravel.svg", alt: "Laravel" },
      { src: "/icons/tools/nuxtjs.svg", alt: "Nuxt" },
    ],
    story:
      "Por enquanto, tem login, usuários, filiais e permissões. Cuidei da interface e de partes da API.",
    highlight: { value: "Dupla", detail: "Em estágio inicial" },
    techs: "Laravel, Nuxt, PrimeVue, PostgreSQL e Docker",
  },
];
