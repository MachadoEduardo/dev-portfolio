import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada",
};

export default function NotFound() {
  return (
    <div className="section flex min-h-[80svh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-5xl tracking-tighter">Página não encontrada</h1>
      <p>O endereço que você acessou não existe ou mudou.</p>
      <Link href="/" className="btn btn-primary">
        Voltar para o início
      </Link>
    </div>
  );
}
