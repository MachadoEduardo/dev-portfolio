# Eduardo Machado, portfólio

Site pessoal com visual de mangá: retícula em canvas, projetos em volumes 3D, uma simulação da nota do [Rumo](https://github.com/MachadoEduardo/rumo) e as contribuições do GitHub em uma cidade 3D.

No ar em [eduardomachado.vercel.app](https://eduardomachado.vercel.app).

## Tecnologias

- Next.js (App Router), React e TypeScript
- Tailwind CSS e CSS por seção
- Canvas 2D, CSS 3D e Web Audio, sem bibliotecas de animação

## Como rodar

Precisa do Node.js 20.9 ou mais novo. Não usa variáveis de ambiente.

```bash
npm install
npm run dev
```

Antes de enviar uma mudança:

```bash
npm run lint
npm run build
```

## Estrutura

- `src/app/`: página, metadados e seções
- `src/components/`: topo, menu de atalhos, ícones, rodapé e o rosto do logo
- `src/lib/`: dados do site, tema, sons e leitura das contribuições do GitHub
- `src/styles/`: um arquivo de estilo por seção
- `public/`: imagens, ícones e CV

As contribuições são lidas do perfil público do GitHub uma vez por dia. Se a leitura falhar, o site usa a cópia em `src/lib/contributions.snapshot.json`.

## Contato

[LinkedIn](https://www.linkedin.com/in/eduardohcm/)
