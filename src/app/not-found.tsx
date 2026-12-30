import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada",
};

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <h1>Página não encontrada</h1>
      <p>O endereço que você acessou não existe ou mudou.</p>
      <Link href="/" className="underline">
        Voltar para o início
      </Link>
    </div>
  );
}
