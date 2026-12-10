import {
  ArrowDownRight, ArrowRight, ArrowUp, ChevronDown, FileCheck2, FileText, ListChecks, ScanText,
} from "lucide-react";
import { ResumeEvaluator } from "@/components/custom/resume-evaluator";
import { ScoreGauge } from "@/components/custom/score-gauge";

const navigation = [
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#exemplo", label: "Exemplo de relatório" },
  { href: "#duvidas", label: "Dúvidas" },
];

const steps = [
  {
    icon: FileText,
    title: "Envie seu currículo",
    description: "Selecione um PDF com texto selecionável ou um DOCX de até 5 MB.",
  },
  {
    icon: ScanText,
    title: "Veja o diagnóstico",
    description: "A IA avalia a clareza do texto, a organização das seções e como você descreve suas experiências.",
  },
  {
    icon: ListChecks,
    title: "Saiba o que ajustar primeiro",
    description: "Use as sugestões por seção para revisar o que mais faz diferença no seu currículo.",
  },
];

const questions = [
  {
    title: "O que é ATS?",
    answer: "ATS é a sigla em inglês para sistema de acompanhamento de candidaturas. Equipes de recrutamento usam esse software para organizar currículos e buscar informações relevantes durante a seleção.",
  },
  {
    title: "O que significa a nota?",
    answer: "É uma estimativa da IA baseada na clareza e na organização do texto extraído do currículo. Use a nota para orientar a revisão. Cada empresa pode usar critérios próprios na seleção.",
  },
  {
    title: "Quais arquivos posso enviar?",
    demoAnswer: "A demonstração aceita o PDF fictício disponibilizado na página. Ele permite testar a extração, o diagnóstico e o desbloqueio sem enviar informações pessoais.",
    answer: "Você pode enviar um PDF com texto selecionável ou um arquivo DOCX de até 5 MB. Se o PDF veio de uma digitalização ou foto, exporte outra versão com texto selecionável ou use o DOCX original.",
  },
  {
    title: "Por quanto tempo o relatório fica disponível?",
    answer: "O texto extraído é processado pela nossa IA para gerar o relatório. Você pode consultar o resultado neste navegador por até 24 horas.",
  },
  {
    title: "Como funcionam os créditos?",
    demoAnswer: "O checkout desta demonstração libera créditos fictícios. Você pode gerar o relatório completo sem informar um cartão e sem pagar.",
    answer: "A prévia é gratuita. Quando houver seções adicionais, o relatório mostra o preço e a quantidade de créditos do pacote disponível. A geração das seções adicionais usa um crédito após a confirmação da compra ou quando você escolhe usar um crédito do saldo. O saldo fica associado ao navegador usado na compra.",
  },
];

function Brand() {
  return (
    <a href="#inicio" className="brand" aria-label="Currículo ATS, início">
      <span className="brand-mark"><FileCheck2 size={20} aria-hidden="true" /></span>
      <span>Currículo<span className="brand-accent"> ATS</span></span>
    </a>
  );
}

export default function Page() {
  const portfolioDemo = process.env.PORTFOLIO_DEMO === "true";
  return (
    <>
      <a className="skip-link" href="#input-cv">Pular para o envio do currículo</a>
      <div id="inicio" aria-hidden="true" />
      <header className="site-header">
        <div className="shell header-inner">
          <Brand />
          <nav className="header-navigation" aria-label="Navegação principal">
            {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <a className="button button-outline header-action" href="#input-cv">
            <span className="header-action-full">Analisar currículo</span>
            <span className="header-action-short">Analisar</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main>
        <ResumeEvaluator portfolioDemo={portfolioDemo} intro={
          <div className="hero-intro">
            <p className="hero-kicker"><span /> {portfolioDemo ? "Demonstração de portfólio" : "Análise gratuita, sem cadastro"}</p>
            <h1>Prepare seu currículo <em>para sistemas ATS</em></h1>
            <p className="hero-description">
              {portfolioDemo
                ? "Teste a avaliação com um currículo fictício. As sugestões são geradas pelo Gemini e o desbloqueio usa um checkout simulado."
                : "Receba uma nota estimada e descubra como deixar suas experiências e habilidades mais claras para processos seletivos."}
            </p>
            <a className="text-link hero-link" href="#exemplo">
              Ver exemplo de relatório <ArrowDownRight size={18} aria-hidden="true" />
            </a>
          </div>
        } />

        <section id="como-funciona" className="how-section section-anchor" aria-labelledby="how-title">
          <div className="shell">
            <header className="section-heading">
              <h2 id="how-title">Como funciona</h2>
            </header>
            <div className="steps-grid">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <article key={title} className="step-card">
                  <div className="step-icon"><Icon size={22} aria-hidden="true" /></div>
                  <h3>{title}</h3>
                  <p>{portfolioDemo && index === 0 ? "Use o PDF fictício disponibilizado na demonstração para começar." : description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="exemplo" className="example-section section-anchor" aria-labelledby="example-title">
          <div className="shell example-grid">
            <div className="example-intro">
              <h2 id="example-title">Veja como é o relatório</h2>
              <p>Além da nota, você encontra sugestões específicas para melhorar cada parte do currículo.</p>
              <a className="button button-light" href="#input-cv">
                Analisar meu currículo <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
            <article className="example-card" aria-label="Relatório de um currículo fictício">
              <div className="example-card-header">
                <span className="document-label"><FileText size={17} aria-hidden="true" /> Currículo de analista de operações</span>
                <span className="label label-muted">Exemplo fictício</span>
              </div>
              <div className="example-overview">
                <ScoreGauge score={78} />
                <div>
                  <p className="report-label">Nota estimada</p>
                  <p>O currículo tem seções claras. Detalhar o impacto das experiências deixa o perfil mais fácil de avaliar.</p>
                </div>
              </div>
              <div className="example-tip">
                <h3><ListChecks size={17} aria-hidden="true" /> Uma ação sugerida</h3>
                <p>Inclua um resultado mensurável ao descrever uma atividade.</p>
                <p><strong>Exemplo</strong> · Se for verdadeiro, escreva “Reduzi o tempo de conferência de pedidos em 20%”.</p>
              </div>
            </article>
          </div>
        </section>

        <section id="duvidas" className="faq-section section-anchor" aria-labelledby="faq-title">
          <div className="shell faq-grid">
            <h2 id="faq-title">Dúvidas frequentes</h2>
            <div className="faq-list">
              {questions.map(({ title, answer, demoAnswer }) => (
                <details key={title} className="disclosure faq-item">
                  <summary>{title} <ChevronDown size={18} aria-hidden="true" /></summary>
                  <p>{portfolioDemo && demoAnswer ? demoAnswer : answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <Brand />
          <nav aria-label="Navegação do rodapé">
            {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <a className="text-link" href="#input-cv">Enviar currículo <ArrowUp size={16} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
