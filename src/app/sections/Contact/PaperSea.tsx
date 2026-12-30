"use client";

import { useEffect, useRef } from "react";
import { createPaperSea } from "./seaCanvas";

export default function PaperSea() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    // O avião também faz uma pirueta quando o cursor passa pelos botões.
    const links = canvas.closest("section")!.querySelectorAll(".btn");
    return createPaperSea(canvas, [...links]);
  }, []);

  return <canvas ref={canvasRef} className="paper-sea" aria-hidden="true" />;
}
