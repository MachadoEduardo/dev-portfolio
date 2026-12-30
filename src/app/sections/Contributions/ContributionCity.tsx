"use client";

import { useEffect, useRef, useState } from "react";
import { clamp } from "@/src/lib/browser";
import {
  formatDate,
  getDate,
  type Contributions,
} from "@/src/lib/contributionDates";
import { sound } from "@/src/lib/sound";
import { createCity } from "./city";

const keySteps: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowUp: 7,
  ArrowDown: -7,
  Home: -Infinity,
  End: Infinity,
};

function describeCount(count: number) {
  if (count === 0) return "nenhuma contribuição";
  return count === 1 ? "1 contribuição" : `${count} contribuições`;
}

/** Um prédio por dia. Arrastar gira; passar o cursor ou usar as setas escolhe o dia. */
export default function ContributionCity({
  contributions,
}: {
  contributions: Contributions;
}) {
  const { days } = contributions;
  const [selected, setSelected] = useState(() =>
    days.indexOf(Math.max(...days)),
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cityRef = useRef<ReturnType<typeof createCity>>(null);

  useEffect(() => {
    const city = createCity(canvasRef.current!, days, (day) => {
      sound.tick();
      setSelected(day);
    });
    cityRef.current = city;
    return () => city.destroy();
  }, [days]);

  useEffect(() => {
    cityRef.current?.select(selected);
  }, [selected, days]);

  function handleKeyDown(event: React.KeyboardEvent) {
    const step = keySteps[event.key];
    if (!step) return;
    event.preventDefault();
    sound.tick();
    setSelected((day) => clamp(day + step, 0, days.length - 1));
  }

  const date = formatDate(getDate(contributions, selected));
  const count = describeCount(days[selected]);

  return (
    <>
      <p className="city-day">
        <strong>{date}</strong>: {count}
      </p>
      <div className="city">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="slider"
          aria-label="Dia do calendário de contribuições"
          aria-valuemin={0}
          aria-valuemax={days.length - 1}
          aria-valuenow={selected}
          aria-valuetext={`${date}: ${count}`}
          onKeyDown={handleKeyDown}
        />
      </div>
    </>
  );
}
