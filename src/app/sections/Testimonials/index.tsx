const testimonials = [
  {
    text: "Conhecimentos que vão além do desenvolvimento, design, prototipação e comunicação técnica. Um pilar entre o produto, o cliente e o desenvolvimento.",
    author: "Matheus Padilha",
    role: "Mid Level Software Engineer",
  },
  {
    text: "Proativo, atencioso e colaborativo. Sempre disposto a ajudar, explica com clareza termos técnicos e fluxos de negócio. Não deixa para a última hora.",
    author: "Luis Chibilski",
    role: "Analista QA",
  },
];

export default function Testimonials() {
  return (
    <section
      className="section"
      id="depoimentos"
      aria-labelledby="titulo-depoimentos"
    >
      <h2 id="titulo-depoimentos">Quem trabalhou comigo</h2>
      <div className="quotes">
        {testimonials.map(({ text, author, role }) => (
          <figure key={author}>
            <blockquote>“{text}”</blockquote>
            <figcaption>
              <strong>{author}</strong>, {role}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
