"use client";

import { useSyncExternalStore } from "react";
import Icon from "@/src/components/Icon";
import { sound } from "@/src/lib/sound";
import { getTheme, subscribeToTheme, toggleTheme } from "@/src/lib/theme";

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light");

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Tema escuro"
      aria-pressed={theme === "dark"}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        sound.theme(theme === "light");
        toggleTheme(box.left + box.width / 2, box.top + box.height / 2);
      }}
    >
      <span>
        <Icon name="sun" />
        <Icon name="moon" />
      </span>
    </button>
  );
}
