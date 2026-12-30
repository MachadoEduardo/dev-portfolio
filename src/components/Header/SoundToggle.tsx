"use client";

import { useEffect, useSyncExternalStore } from "react";
import Icon from "@/src/components/Icon";
import {
  isSoundEnabled,
  sound,
  subscribeToSound,
  toggleSound,
  unlockSound,
} from "@/src/lib/sound";

export default function SoundToggle() {
  const isEnabled = useSyncExternalStore(
    subscribeToSound,
    isSoundEnabled,
    () => true,
  );

  // Libera o áudio no primeiro gesto e dá som a links e botões da página toda.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    addEventListener("pointerdown", unlockSound, { capture: true, signal });
    addEventListener("keydown", unlockSound, { capture: true, signal });
    document.addEventListener(
      "click",
      (event) => {
        if ((event.target as Element).closest("a, .btn")) sound.click();
      },
      { signal },
    );
    document.addEventListener(
      "pointerover",
      (event) => {
        const link = (event.target as Element).closest(".btn, header nav > a");
        const cameFromInside = link?.contains(event.relatedTarget as Node);
        if (link && !cameFromInside) sound.hover();
      },
      { signal },
    );

    return () => controller.abort();
  }, []);

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label="Som"
      aria-pressed={isEnabled}
      onClick={toggleSound}
    >
      <Icon name="sound" />
    </button>
  );
}
