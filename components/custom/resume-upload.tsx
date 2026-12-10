"use client";

import { useRef, useState, type DragEvent } from "react";
import { ArrowDown, ArrowRight, CircleAlert, FileText, Loader2, ShieldCheck, UploadCloud, X } from "lucide-react";

const sizeFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

type ResumeUploadProps = {
  file: File | null;
  portfolioDemo: boolean;
  loadingExample: boolean;
  onSelectExample: () => void;
  error: string | null;
  loading: boolean;
  paymentInProgress: boolean;
  creditsBalance: number | null;
  hasReport: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
  onAnalyze: () => void;
};

export function ResumeUpload({
  file, portfolioDemo, loadingExample, onSelectExample, error, loading, paymentInProgress, creditsBalance, hasReport, onSelect, onRemove, onAnalyze,
}: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const selectButton = useRef<HTMLButtonElement>(null);
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const busy = loading || paymentInProgress || loadingExample;
  const size = file && (file.size >= 1024 * 1024
    ? `${sizeFormat.format(file.size / (1024 * 1024))} MB`
    : `${sizeFormat.format(Math.max(1, Math.round(file.size / 1024)))} KB`);
  const creditNotice = (creditsBalance ?? 0) > 0;

  function resetDrag() {
    dragDepth.current = 0;
    setIsDragging(false);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    resetDrag();
    const candidate = event.dataTransfer.files[0];
    if (!busy && candidate) onSelect(candidate);
  }

  return (
    <section id="input-cv" className="upload-card section-anchor" aria-labelledby="upload-title" tabIndex={-1}>
      <header className="upload-header">
        <h2 id="upload-title">Analisar currículo</h2>
      </header>
      <form
        onSubmit={(event) => { event.preventDefault(); onAnalyze(); }}
        aria-labelledby="upload-title"
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={portfolioDemo ? ".pdf,application/pdf" : ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"}
          onChange={(event) => {
            const candidate = event.target.files?.[0];
            if (candidate) onSelect(candidate);
            event.target.value = "";
          }}
        />
        <div
          className="dropzone"
          data-dragging={isDragging || undefined}
          data-selected={Boolean(file) || undefined}
          onDragEnter={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            if (!busy) {
              dragDepth.current++;
              setIsDragging(true);
            }
          }}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = busy ? "none" : "copy";
          }}
          onDragLeave={() => {
            dragDepth.current = Math.max(0, dragDepth.current - 1);
            if (dragDepth.current === 0) setIsDragging(false);
          }}
          onDrop={onDrop}
        >
          {file ? (
            <div className="selected-file">
              <span className="file-icon"><FileText size={21} aria-hidden="true" /></span>
              <div className="file-text">
                <span className="file-name">{file.name}</span>
                <span>{size}</span>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Remover arquivo"
                disabled={busy}
                onClick={() => {
                  onRemove();
                  selectButton.current?.focus();
                }}
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <span className="upload-icon"><UploadCloud size={26} aria-hidden="true" /></span>
              <p className="drop-title">{portfolioDemo ? "Currículo fictício de exemplo" : "Arraste e solte seu currículo"}</p>
              <p id="file-requirements" className="drop-description">{portfolioDemo ? "Use somente o PDF fornecido nesta demonstração." : "PDF ou DOCX · até 5 MB"}</p>
            </>
          )}
          {portfolioDemo && !file && (
            <button type="button" className="button button-primary file-picker" onClick={onSelectExample} disabled={busy}>
              {loadingExample ? "Carregando exemplo…" : "Usar currículo fictício"}
              {loadingExample && <Loader2 className="spinner" size={16} aria-hidden="true" />}
            </button>
          )}
          <button
            ref={selectButton}
            type="button"
            className={`button file-picker ${file || portfolioDemo ? "button-outline" : "button-primary"}`}
            disabled={busy}
            aria-describedby={!file ? "file-requirements" : undefined}
            onClick={() => inputRef.current?.click()}
          >
            {file ? "Trocar arquivo" : portfolioDemo ? "Selecionar PDF baixado" : "Selecionar arquivo"}
          </button>
          {portfolioDemo && !file && <a className="text-link demo-file-link" href="/api/resume/demo-file" download="curriculo-exemplo.pdf">Baixar PDF fictício</a>}
        </div>
        <div role="status" aria-atomic="true">
          <span className="sr-only">
            {!loading && file ? `Arquivo selecionado: ${file.name}.` : ""}
          </span>
          {loadingExample && <p className="upload-progress">Se a API estiver inativa, ela pode levar cerca de um minuto para iniciar.</p>}
          {loading && <p className="upload-progress">Analisando seu currículo. Pode levar alguns instantes.</p>}
        </div>
        {error && (
          <p role="alert" className="inline-error">
            <CircleAlert size={18} aria-hidden="true" /> <span>{error}</span>
          </p>
        )}
        {creditNotice && (
          <p className="upload-credit-note" id="upload-credit">
            {creditsBalance !== null && `Saldo: ${creditsBalance} ${creditsBalance === 1 ? "crédito" : "créditos"}. Você pode usar 1 crédito depois da prévia.`}
          </p>
        )}
        <button
          className="button button-primary upload-submit"
          type="submit"
          disabled={!file || busy}
          aria-describedby={creditNotice ? "upload-credit" : undefined}
        >
          {loading ? "Analisando…" : "Analisar currículo"}
          {loading ? <Loader2 className="spinner" size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </form>
      <p className="upload-privacy">
        <ShieldCheck size={17} aria-hidden="true" />
        <span>O relatório fica disponível neste navegador por até 24 horas.</span>
      </p>
      {hasReport && !file && (
        <a href="#resultado" className="text-link saved-report-link">
          Abrir último relatório <ArrowDown size={16} aria-hidden="true" />
        </a>
      )}
    </section>
  );
}
