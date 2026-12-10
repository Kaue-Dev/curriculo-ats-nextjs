"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CircleAlert, FlaskConical, Loader2 } from "lucide-react";
import { ApiError, resumeRequest } from "@/lib/resume-api";

export function DemoCheckout({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const active = useRef(false);

  async function approve() {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setError(null);

    try {
      await resumeRequest(`/payments/demo/checkouts/${id}/approve`, { method: "POST" });
      router.push(`/?mp=success&checkout=${id}#input-cv`);
    } catch (error) {
      active.current = false;
      setBusy(false);
      setError(error instanceof ApiError ? error.message : "O checkout de teste está indisponível. Tente novamente.");
    }
  }

  return (
    <main className="demo-checkout-page">
      <section className="upload-card demo-checkout-card" aria-labelledby="demo-checkout-title">
        <header className="upload-header">
          <span className="upload-icon"><FlaskConical size={24} aria-hidden="true" /></span>
          <h1 id="demo-checkout-title">Checkout de demonstração</h1>
        </header>
        <p>Confirme o pagamento fictício para liberar as seções adicionais. Nenhuma cobrança será feita.</p>
        {error && <p role="alert" className="inline-error"><CircleAlert size={18} aria-hidden="true" /><span>{error}</span></p>}
        <div role="status" aria-atomic="true" className="sr-only">{busy ? "Confirmando a simulação de pagamento." : ""}</div>
        <button
          type="button"
          className="button button-primary upload-submit"
          disabled={busy}
          onClick={() => void approve()}
        >
          {busy ? "Confirmando…" : "Confirmar simulação"}
          {busy ? <Loader2 size={18} className="spinner" aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
        </button>
        <Link className="text-link saved-report-link" href="/#input-cv">
          <ArrowLeft size={16} aria-hidden="true" /> Voltar ao avaliador
        </Link>
      </section>
    </main>
  );
}
