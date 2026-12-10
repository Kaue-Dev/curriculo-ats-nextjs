"use client";

import { CircleAlert, CircleCheck, Clock3, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError, resumeRequest, type AnalysisResult, type CheckoutStatus } from "@/lib/resume-api";
import { ResumeReport } from "./resume-report";
import { ResumeUpload } from "./resume-upload";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const CHECKOUT_ID = /^[0-9a-f-]{36}$/i;

function fileError(file: File) {
  if (!/\.(pdf|docx)$/i.test(file.name)) return "Envie um arquivo PDF ou DOCX.";
  if (!file.size) return "O arquivo selecionado está vazio.";
  if (file.size > MAX_FILE_SIZE_BYTES) return "Arquivo excede 5 MB.";
  return null;
}

function requestError(error: unknown) {
  return error instanceof ApiError ? error.message : "Serviço indisponível. Tente novamente.";
}

function analysisRequest(analysisId: string, signal: AbortSignal) {
  const query = analysisId ? `?analysisId=${encodeURIComponent(analysisId)}` : "";
  return resumeRequest<AnalysisResult>(`/resume/latest${query}`, { signal });
}

function unlockReport(analysisId: string, signal?: AbortSignal) {
  return resumeRequest<AnalysisResult>("/resume/unlock-latest", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ analysisId }),
    signal,
  });
}

type PaymentNotice = {
  title: string;
  message: string;
  tone: "pending" | "success" | "warning";
  waiting: boolean;
  generating?: boolean;
  canRefresh?: boolean;
};

const checkingPayment: PaymentNotice = {
  title: "Consultando pagamento",
  message: "Verificando a confirmação do Mercado Pago.",
  tone: "pending",
  waiting: true,
};

export function ResumeEvaluator({ intro, portfolioDemo }: { intro: ReactNode; portfolioDemo: boolean }) {
  const uploadRef = useRef<AbortController | null>(null);
  const paymentAction = useRef(false);
  const revision = useRef(0);
  const reportHeading = useRef<HTMLHeadingElement>(null);
  const focusReport = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingExample, setLoadingExample] = useState(false);
  const [unlockAction, setUnlockAction] = useState<"checkout" | "generate" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [creditsBalance, setCreditsBalance] = useState<number | null>(null);
  const [payment, setPayment] = useState<PaymentNotice | null>(null);
  const [checkoutRefresh, setCheckoutRefresh] = useState(0);

  const updateResult = useCallback((data: AnalysisResult, focus = false) => {
    focusReport.current = focus;
    setResult(data);
    setCreditsBalance(data.credits.balance);
  }, []);

  useEffect(() => {
    if (result && focusReport.current) {
      focusReport.current = false;
      const heading = reportHeading.current;
      if (!heading) return;
      heading.focus({ preventScroll: true });
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      heading.closest("section")?.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [result]);

  useEffect(() => {
    function restorePage(event: PageTransitionEvent) {
      if (!event.persisted) return;
      paymentAction.current = false;
      setUnlockAction(null);
      setCheckoutRefresh((value) => value + 1);
    }
    window.addEventListener("pageshow", restorePage);
    return () => {
      window.removeEventListener("pageshow", restorePage);
      uploadRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const initialRevision = revision.current;
    const params = new URLSearchParams(window.location.search);
    const checkoutId = params.get("checkout") ?? "";
    const returnedFromCheckout = params.get("mp");
    let timer: ReturnType<typeof setTimeout>;
    let checks = 0;

    const isCurrent = () => !signal.aborted && revision.current === initialRevision;

    async function loadAnalysis(analysisId = "", focus = false) {
      try {
        const data = await analysisRequest(analysisId, signal);
        if (isCurrent()) updateResult(data, focus);
      } catch (error) {
        if (!isCurrent()) return;
        if (!(error instanceof ApiError && error.status === 404)) {
          setUploadError(requestError(error));
          return;
        }
        try {
          const credits = await resumeRequest<{ success: true; balance: number }>("/credits", { signal });
          if (isCurrent()) setCreditsBalance(credits.balance);
        } catch {
          // The upload form keeps the credit usage notice visible when the balance is unknown.
        }
      }
    }

    async function checkPayment() {
      try {
        const data = await resumeRequest<CheckoutStatus>(
          `/payments/mercadopago/checkouts/${checkoutId}`, { signal },
        );
        if (signal.aborted) return;
        if (isCurrent()) setCreditsBalance(data.credits.balance);

        if (data.status === "approved") {
          const generate = Boolean(data.analysisId && !data.unlocked && isCurrent());
          setPayment({
            title: "Pagamento confirmado",
            message: generate
              ? "Gerando as seções adicionais do seu relatório."
              : data.analysisId
                ? "O saldo de créditos foi atualizado."
                : "A análise expirou. Seus créditos continuam disponíveis neste navegador.",
            tone: generate ? "pending" : "success",
            waiting: generate,
            generating: generate,
          });
          if (generate && data.analysisId) {
            await loadAnalysis(data.analysisId, true);
            if (signal.aborted) return;
            try {
              const report = await unlockReport(data.analysisId, signal);
              if (isCurrent()) updateResult(report, true);
              if (!signal.aborted) setPayment({
                title: "Pagamento confirmado",
                message: "As seções adicionais estão disponíveis no relatório.",
                tone: "success",
                waiting: false,
              });
            } catch (error) {
              if (signal.aborted) return;
              if (isCurrent()) setPaymentError(requestError(error));
              setPayment({
                title: "Pagamento confirmado",
                message: "Gere as seções adicionais pelo botão do relatório. Seus créditos continuam no saldo.",
                tone: "warning",
                waiting: false,
              });
            }
          } else {
            await loadAnalysis(data.analysisId ?? "", Boolean(data.analysisId));
          }
          return;
        }

        if (data.status === "pending" || data.status === "creating") {
          const canRefresh = ++checks >= 20;
          const checkoutFailed = returnedFromCheckout === "failure";
          setPayment({
            title: checkoutFailed ? "Pagamento não concluído" : "Aguardando pagamento",
            message: checkoutFailed
              ? "Você pode retomar o mesmo checkout."
              : portfolioDemo
                ? "O relatório será atualizado após a confirmação da simulação."
                : "O relatório será atualizado assim que o Mercado Pago confirmar a compra.",
            tone: checkoutFailed ? "warning" : "pending",
            waiting: !checkoutFailed,
            canRefresh,
          });
          if (checks === 1) await loadAnalysis(data.analysisId ?? "");
          if (!canRefresh && !signal.aborted) timer = setTimeout(() => void checkPayment(), 3_000);
          return;
        }

        const statusCopy = {
          failed: ["Pagamento não confirmado", "Você pode iniciar outra tentativa."],
          expired: ["Checkout expirado", "Você pode iniciar um novo pagamento para desbloquear o relatório."],
          refunded: ["Pagamento estornado", "O saldo foi atualizado."],
        }[data.status];
        setPayment({ title: statusCopy[0], message: statusCopy[1], tone: "warning", waiting: false });
        await loadAnalysis(data.analysisId ?? "");
      } catch (error) {
        if (signal.aborted) return;
        const canRefresh = !(error instanceof ApiError && error.status === 404);
        setPayment({
          title: canRefresh ? "Confirmação indisponível" : "Pedido indisponível",
          message: canRefresh
            ? "Consulte o pagamento novamente para conferir o status da compra."
            : "Abra o link no navegador usado para iniciar a compra.",
          tone: "warning",
          waiting: canRefresh,
          canRefresh,
        });
        await loadAnalysis();
      }
    }

    if (CHECKOUT_ID.test(checkoutId)) void checkPayment();
    else void loadAnalysis();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [checkoutRefresh, portfolioDemo, updateResult]);

  function acceptFile(nextFile: File) {
    if (uploadRef.current || paymentAction.current) return;
    const invalid = fileError(nextFile);
    if (invalid) {
      setUploadError(invalid);
      return;
    }
    revision.current++;
    setFile(nextFile);
    setUploadError(null);
    setPaymentError(null);
    setResult(null);
  }

  function clearFile() {
    revision.current++;
    setFile(null);
    setResult(null);
    setUploadError(null);
  }

  async function selectDemoFile() {
    if (loadingExample || uploadRef.current || paymentAction.current) return;
    setLoadingExample(true);
    setUploadError(null);
    try {
      const response = await fetch("/api/resume/demo-file", { cache: "no-store" });
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) {
        throw new ApiError("O currículo fictício está indisponível. Tente novamente em instantes.", response.status);
      }
      acceptFile(new File([await response.blob()], "curriculo-exemplo.pdf", { type: "application/pdf" }));
    } catch (error) {
      setUploadError(requestError(error));
    } finally {
      setLoadingExample(false);
    }
  }

  async function onAnalyzeClick() {
    if (!file || uploadRef.current || paymentAction.current) return;
    const controller = new AbortController();
    uploadRef.current = controller;
    revision.current++;
    setUploadError(null);
    setPaymentError(null);
    setIsLoading(true);
    const body = new FormData();
    body.set("file", file, file.name);

    try {
      const data = await resumeRequest<AnalysisResult>("/resume/evaluate", { method: "POST", body, signal: controller.signal });
      if (!controller.signal.aborted) updateResult(data, true);
    } catch (error) {
      if (!controller.signal.aborted) setUploadError(requestError(error));
    } finally {
      uploadRef.current = null;
      setIsLoading(false);
    }
  }

  async function onUnlockClick() {
    if (!result || paymentAction.current || uploadRef.current || payment?.waiting) return;
    paymentAction.current = true;
    const useCredit = (creditsBalance ?? 0) > 0;
    setUnlockAction(useCredit ? "generate" : "checkout");
    setPaymentError(null);

    try {
      if (useCredit) {
        updateResult(await unlockReport(result.analysis.id), true);
      } else {
        const checkout = await resumeRequest<{ success: true; initPoint: string }>("/payments/mercadopago/create-checkout", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ analysisId: result.analysis.id }),
        });
        window.location.assign(checkout.initPoint);
        return;
      }
    } catch (error) {
      setPaymentError(requestError(error));
    }
    paymentAction.current = false;
    setUnlockAction(null);
  }

  const isGeneratingPremium = unlockAction === "generate" || payment?.generating === true;
  const NoticeIcon = payment?.generating
    ? Loader2
    : payment?.tone === "success" ? CircleCheck : payment?.tone === "pending" ? Clock3 : CircleAlert;

  return (
    <>
      <div className="hero">
        <div className="shell hero-grid">
          {intro}
          <ResumeUpload
            file={file}
            portfolioDemo={portfolioDemo}
            loadingExample={loadingExample}
            onSelectExample={() => void selectDemoFile()}
            error={uploadError}
            loading={isLoading}
            paymentInProgress={Boolean(unlockAction) || isGeneratingPremium}
            creditsBalance={creditsBalance}
            hasReport={Boolean(result)}
            onSelect={acceptFile}
            onRemove={clearFile}
            onAnalyze={() => void onAnalyzeClick()}
          />
        </div>
      </div>
      <div className="shell payment-container">
        <div className={payment ? "payment-notice" : undefined} data-tone={payment?.tone}>
          <div role="status" className="payment-status" aria-atomic="true">
            {payment && (
              <>
                <NoticeIcon className={payment.generating ? "spinner" : undefined} size={22} aria-hidden="true" />
                <div><p className="payment-title">{payment.title}</p><p>{payment.message}</p></div>
              </>
            )}
          </div>
          {payment?.canRefresh && (
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                setPayment(checkingPayment);
                setCheckoutRefresh((value) => value + 1);
              }}
            >
              <RefreshCw size={16} aria-hidden="true" /> Verificar pagamento
            </button>
          )}
        </div>
      </div>
      {result && (
        <ResumeReport
          result={result}
          creditsBalance={creditsBalance ?? result.credits.balance}
          headingRef={reportHeading}
          paymentPending={Boolean(payment?.waiting)}
          generating={isGeneratingPremium}
          busy={Boolean(unlockAction) || isLoading}
          paymentError={paymentError}
          onUnlock={() => void onUnlockClick()}
        />
      )}
    </>
  );
}
