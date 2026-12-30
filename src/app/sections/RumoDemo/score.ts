export type Requirement = {
  /** Trecho do currículo fictício que responde ao requisito. */
  claim: string;
  name: string;
  isMandatory: boolean;
  /** O trecho comprova só parte do que a vaga pede. */
  isPartial?: boolean;
};

export type Status = "met" | "partial" | "missing";

/** Currículo e vaga inventados. A regra da nota é a mesma do Rumo. */
export const requirements: Requirement[] = [
  {
    claim: "Desenvolvi APIs em Python por três anos.",
    name: "Python",
    isMandatory: true,
  },
  {
    claim: "Mantive bancos PostgreSQL em produção.",
    name: "PostgreSQL em produção",
    isMandatory: true,
  },
  {
    claim: "Criei telas em React durante um ano.",
    name: "Dois anos de React",
    isMandatory: true,
    isPartial: true,
  },
  {
    claim: "Escrevi testes automatizados com Pytest.",
    name: "Testes automatizados",
    isMandatory: false,
  },
];

const getWeight = (requirement: Requirement) =>
  requirement.isMandatory ? 1 : 0.5;

const credit: Record<Status, number> = { met: 1, partial: 0.5, missing: 0 };

export function getStatus(requirement: Requirement, hasClaim: boolean): Status {
  if (!hasClaim) return "missing";
  return requirement.isPartial ? "partial" : "met";
}

export function getScore(hasClaims: boolean[]) {
  let total = 0;
  let earned = 0;
  requirements.forEach((requirement, i) => {
    const weight = getWeight(requirement);
    total += weight;
    earned += weight * credit[getStatus(requirement, hasClaims[i])];
  });
  return Math.round((earned / total) * 100);
}
