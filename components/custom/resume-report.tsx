import type { Ref } from "react";
import { ArrowRight, ChevronDown, CircleAlert, Coins, FileText, ListChecks, Loader2, LockKeyhole } from "lucide-react";
import type { AnalysisResult } from "@/lib/resume-api";
import { ScoreGauge } from "./score-gauge";

type Section = AnalysisResult["evaluation"]["sections"][number];

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });
const scoreFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function getPriorities(sections: Section[]) {
  const candidates = sections.flatMap(({ title, tips }) => tips.map((text, position) => ({ title, text, position })));
  candidates.sort((a, b) => a.position - b.position);
  const unique = new Map<string, (typeof candidates)[number]>();
  for (const action of candidates) {
    const key = action.text.trim().toLocaleLowerCase("pt-BR");
    if (key && !unique.has(key)) unique.set(key, action);
  }
  return [...unique.values()].slice(0, 3);
}

function ImprovementText({ text }: { text: string }) {
  const match = /\s+exemplo:\s*/i.exec(text);
  if (!match) return <p>{text}</p>;
  return (
    <>
      <p>{text.slice(0, match.index)}</p>
      <p className="tip-example"><strong>Exemplo</strong> · {text.slice(match.index + match[0].length)}</p>
    </>
  );
}

type ReportProps = {
  result: AnalysisResult;
  creditsBalance: number;
  headingRef: Ref<HTMLHeadingElement>;
  paymentPending: boolean;
  generating: boolean;
  busy: boolean;
  paymentError: string | null;
  onUnlock: () => void;
};

export function ResumeReport({
  result, creditsBalance, headingRef, paymentPending, generating, busy, paymentError, onUnlock,
}: ReportProps) {
  const { analysis, evaluation, premium } = result;
  const hasPremium = !premium.unlocked && premium.lockedSectionsCount > 0;
  const canUnlock = creditsBalance > 0 || premium.offer !== null;
  const lockedAction = creditsBalance > 0
    ? "Desbloquear com 1 crédito"
    : premium.offer
      ? (premium.offer.simulated ? "Desbloquear na demonstração" : `Desbloquear por ${currency.format(premium.offer.amountCents / 100)}`)
      : "Seção premium bloqueada";
  const lockedLabel = generating
    ? "Gerando sugestões…"
    : paymentPending ? "Aguardando pagamento" : busy ? "Processando…" : lockedAction;
  const LockedIcon = generating ? Loader2 : LockKeyhole;
  const actions = getPriorities(evaluation.sections);
  const date = new Date(analysis.createdAt);
  const dateLabel = Number.isNaN(date.getTime()) ? null : dateFormat.format(date);

  return (
    <section className="report-section section-anchor" id="resultado" aria-labelledby="report-title">
      <div className="shell">
        <header className="report-heading">
          <div>
            <p className={`label ${hasPremium ? "label-muted" : "label-green"}`}>{hasPremium ? "Prévia gratuita" : "Relatório completo"}</p>
            <h2 ref={headingRef} id="report-title" tabIndex={-1}>Seu relatório</h2>
            {analysis.filename && (
              <p className="report-file">
                <FileText size={17} aria-hidden="true" />
                <span>{analysis.filename}</span>
                {dateLabel && <time dateTime={analysis.createdAt}>{dateLabel}</time>}
              </p>
            )}
          </div>
          <a className="button button-outline report-new" href="#input-cv">Enviar outro currículo <ArrowRight size={16} aria-hidden="true" /></a>
        </header>
        <div className="report-grid">
          <div className="report-column">
            <section className="report-card report-overview" aria-labelledby="score-title">
              <ScoreGauge score={evaluation.overallScore} />
              <div>
                <h3 id="score-title">Nota estimada</h3>
                <p className="score-explanation">Estimativa da IA com base no texto do seu currículo.</p>
                <p className="report-summary">{evaluation.summary}</p>
              </div>
            </section>
            {actions.length > 0 && (
              <section className="report-card priorities-card" aria-labelledby="priorities-title">
                <div className="card-title">
                  <span className="step-icon"><ListChecks size={20} aria-hidden="true" /></span>
                  <h3 id="priorities-title">O que ajustar primeiro</h3>
                </div>
                <ul className="priority-list">
                  {actions.map((action) => (
                    <li key={action.text}>
                      <div className="priority-marker" aria-hidden="true" />
                      <div>
                        <h4>{action.title}</h4>
                        <ImprovementText text={action.text} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <div className="report-column">
            <section className="report-card section-breakdown" aria-labelledby="breakdown-title">
              <h3 id="breakdown-title">Avaliação por seção</h3>
              <p>Selecione uma seção para ler as sugestões.</p>
              {evaluation.sections.map((section) => (
                <details className="disclosure result-area" key={section.title}>
                  <summary>
                    <span>{section.title}</span>
                    <span className="area-score">{scoreFormat.format(section.score)}<span className="area-score-max">/100</span></span>
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <ul className="area-tips">
                    {section.tips.map((tip, index) => (
                      <li key={`${index}-${tip}`}><ImprovementText text={tip} /></li>
                    ))}
                  </ul>
                </details>
              ))}
              {hasPremium && (
                <>
                  <div role="status" aria-atomic="true">
                    {generating && (
                      <div className="premium-progress">
                        <Loader2 size={22} className="spinner" aria-hidden="true" />
                        <div>
                          <strong>Gerando as seções adicionais</strong>
                          <p>As sugestões vão aparecer aqui assim que estiverem prontas.</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div aria-busy={generating}>
                    {Array.from({ length: premium.lockedSectionsCount }, (_, index) => (
                      <button
                        key={index}
                        type="button"
                        className="result-area locked-area"
                        onClick={onUnlock}
                        disabled={!canUnlock || paymentPending || generating || busy}
                        data-generating={generating || undefined}
                        aria-describedby="premium-pricing"
                      >
                        <span className="locked-skeleton" aria-hidden="true">
                          <span /><span />
                        </span>
                        <span className="locked-area-label">
                          <LockedIcon size={15} aria-hidden="true" />
                          {lockedLabel}
                          {!paymentPending && !generating && !busy && canUnlock && <ArrowRight size={14} aria-hidden="true" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>
            {hasPremium && (
              <PremiumOffer
                premium={premium}
                creditsBalance={creditsBalance}
                paymentPending={paymentPending}
                generating={generating}
                error={paymentError}
                busy={busy}
                onUnlock={onUnlock}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function PremiumOffer({
  premium, creditsBalance, paymentPending, generating, error, busy, onUnlock,
}: {
  premium: AnalysisResult["premium"];
  creditsBalance: number;
  paymentPending: boolean;
  generating: boolean;
  error: string | null;
  busy: boolean;
  onUnlock: () => void;
}) {
  const { offer, lockedSectionsCount, lockedTipsCount } = premium;
  const hasCredits = creditsBalance > 0;
  const creditsLabel = offer && plural(offer.credits, "crédito", "créditos");
  const canUnlock = hasCredits || offer !== null;
  const action = generating
    ? "Gerando sugestões…"
    : paymentPending
      ? "Aguardando pagamento"
      : hasCredits ? "Usar 1 crédito" : offer?.simulated ? "Testar checkout" : `Comprar ${creditsLabel}`;

  return (
    <section className="report-card premium-card" aria-labelledby="premium-title">
      <div className="card-title">
        <span className="step-icon"><LockKeyhole size={19} aria-hidden="true" /></span>
        <h3 id="premium-title">Relatório completo</h3>
      </div>
      <p>
        Libere {plural(lockedSectionsCount, "seção adicional", "seções adicionais")}
        {lockedTipsCount > 0 && <> com {plural(lockedTipsCount, "sugestão", "sugestões")}.</>}
        {lockedTipsCount === 0 && "."}
      </p>
      <div className="premium-pricing" id="premium-pricing">
        <p className="credit-balance"><Coins size={16} aria-hidden="true" /> Saldo: {plural(creditsBalance, "crédito", "créditos")}</p>
        {!hasCredits && offer && canUnlock && (
          <p className="offer-price">{currency.format(offer.amountCents / 100)} <span>{offer.simulated ? "simulados " : ""}por {creditsLabel}</span></p>
        )}
        {offer?.simulated && <p>O checkout de demonstração não realiza cobranças.</p>}
        {canUnlock
          ? <p>Use 1 crédito para gerar as seções adicionais. O saldo restante fica neste navegador.</p>
          : <p>Compra indisponível no momento.</p>}
      </div>
      {error && <p role="alert" className="inline-error"><CircleAlert size={18} aria-hidden="true" /> <span>{error}</span></p>}
      {canUnlock && (
        <button
          className="button button-primary premium-action"
          type="button"
          onClick={onUnlock}
          disabled={busy || paymentPending || generating}
          aria-describedby="premium-pricing"
        >
          {busy && !generating ? "Processando…" : action}
          {busy || generating ? <Loader2 className="spinner" size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
        </button>
      )}
    </section>
  );
}
