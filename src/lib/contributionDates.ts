export type Contributions = {
  /** Primeiro dia, no formato AAAA-MM-DD. */
  start: string;
  /** Contribuições de cada dia, em sequência a partir de `start`. */
  days: number[];
};

export function getDate({ start }: Contributions, dayIndex: number) {
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + dayIndex);
  return date;
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
