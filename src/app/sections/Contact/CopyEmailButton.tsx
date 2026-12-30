"use client";

import { useEffect, useRef, useState } from "react";
import { copyEmail } from "@/src/lib/copyEmail";
import { site } from "@/src/lib/site";

const FEEDBACK_TIME = 2500;

export default function CopyEmailButton() {
  const [feedback, setFeedback] = useState("");
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    // Sem permissão para copiar, mostra o endereço.
    setFeedback((await copyEmail()) ? "Copiado" : site.email);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(""), FEEDBACK_TIME);
  }

  return (
    <button type="button" className="btn js-only" onClick={handleClick}>
      <span aria-live="polite">{feedback || "Copiar endereço"}</span>
    </button>
  );
}
