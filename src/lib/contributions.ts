import type { Contributions } from "./contributionDates";
import { site } from "./site";
import snapshot from "./contributions.snapshot.json";

const ONE_DAY_IN_SECONDS = 86400;
const REQUEST_TIMEOUT = 8000;
const MINIMUM_DAYS = 350;

/**
 * Lê o calendário público do perfil no GitHub, uma vez por dia.
 * Se o GitHub falhar ou mudar a página, usa a última cópia guardada no projeto.
 */
export async function getContributions(): Promise<Contributions> {
  try {
    const response = await fetch(
      `https://github.com/users/${site.githubUser}/contributions`,
      {
        next: { revalidate: ONE_DAY_IN_SECONDS },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      },
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseCalendar(await response.text());
  } catch (error) {
    console.warn("Calendário do GitHub indisponível, usando a cópia.", error);
    return snapshot;
  }
}

function parseCalendar(html: string): Contributions {
  const countById = new Map<string, number>();
  for (const [, id, text] of html.matchAll(
    /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g,
  )) {
    // "12 contributions on March 3rd." ou "No contributions on March 3rd."
    countById.set(id, Number(text.match(/^\d+/)?.[0] ?? 0));
  }

  const days: { date: string; count: number }[] = [];
  for (const [cell] of html.matchAll(
    /<td[^>]*ContributionCalendar-day[^>]*>/g,
  )) {
    const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = cell.match(/\bid="([^"]+)"/)?.[1];
    if (!date || !id || !countById.has(id)) {
      throw new Error("Formato do calendário mudou");
    }
    days.push({ date, count: countById.get(id)! });
  }
  if (days.length < MINIMUM_DAYS) throw new Error("Calendário incompleto");

  days.sort((a, b) => a.date.localeCompare(b.date));
  return { start: days[0].date, days: days.map((day) => day.count) };
}
