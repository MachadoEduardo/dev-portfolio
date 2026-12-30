import { formatDate, getDate } from "@/src/lib/contributionDates";
import { getContributions } from "@/src/lib/contributions";
import ContributionCity from "./ContributionCity";

export default async function Contributions() {
  const contributions = await getContributions();
  const { days } = contributions;
  const total = days.reduce((sum, count) => sum + count, 0);
  const lastDay = getDate(contributions, days.length - 1);

  return (
    <section
      className="section"
      id="github"
      aria-labelledby="titulo-github"
      data-hint="Arraste para girar a cidade."
    >
      <h2 id="titulo-github">{total.toLocaleString("pt-BR")} contribuições</h2>
      <p className="muted mt-4">
        No GitHub, em 12 meses, até {formatDate(lastDay)}.
      </p>
      <ContributionCity contributions={contributions} />
    </section>
  );
}
