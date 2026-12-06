"use client";
import { useState } from "react";

// Exemplo hipotético com dados simulados (brand book v3, seção 10). Não representa cliente nem resultado real.
const rows = [
  ["Fornecedor", "Hotel Simulado Ltda", "Hotel Simulado Ltda", true],
  ["Valor", "R$ 487,00", "R$ 487,00", true],
  ["Data", "12/03/2026", "13/03/2026", false],
  ["Nota fiscal", "000123", "000124", false],
  ["Centro de custo", "Comercial SP", "Comercial SP", true],
  ["Solicitante", "Pessoa A", "Pessoa A", true],
];
const receipts = [
  ["Registro A", "NF 000123 · Hospedagem 12/03 a 13/03 · 1 diária"],
  ["Registro B", "NF 000124 · Hospedagem 13/03 a 14/03 · 1 diária"],
];
const steps = [
  ["A pergunta", "Como apontar despesas possivelmente duplicadas sem acusar ninguém por engano?"],
  ["O que observei", "Mesmo valor e mesmo fornecedor no mesmo mês nem sempre é erro. Duas diárias de hotel, parcelas iguais ou uma assinatura produzem exatamente esse padrão. Marcar tudo como duplicado gera desconfiança, e o sistema acaba ignorado."],
  ["A decisão de projeto", "A ferramenta não decide sozinha. Ela diz por que achou parecido, mostra o que pesa a favor de ser legítimo e coloca os dois registros lado a lado, com os comprovantes a um clique. Quem decide é a pessoa."],
  ["Como eu mediria em uso real", "Precisão dos alertas, tempo para decidir cada um, alertas marcados como legítimos pelo mesmo padrão e conversa com quem usa. Nenhum desses números existe ainda."],
];

function Record({ title, col }) {
  return <div className="v3Record">
    <h4>{title}</h4>
    <dl>{rows.map(([label, a, b, same]) => <div key={label} className={same ? "same" : ""}><dt>{label}</dt><dd>{col === 0 ? a : b}</dd></div>)}</dl>
  </div>;
}

export default function CaseAuditoria() {
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState(null);
  return <section className="v3Case" id="caso-auditoria" tabIndex={-1} aria-labelledby="caso-auditoria-title">
    <div className="v3Badges"><span className="v3Badge lime">Exemplo hipotético</span><span className="v3Badge">Dados simulados</span></div>
    <h2 id="caso-auditoria-title">Auditoria de despesas: suspeita não é acusação.</h2>
    <div className="v3Steps">{steps.map(([t, d]) => <article key={t}><h3>{t}</h3><p>{d}</p></article>)}</div>
    <div className="v3Screen" role="group" aria-label="Tela de produto de exemplo">
      <div className="v3ScreenTop"><span className="v3ScreenTitle">Alertas de despesas</span><span className="v3Badge lime">Possível duplicidade</span></div>
      <p className="v3Reason">Mesmo valor e mesmo fornecedor, com 1 dia de diferença.</p>
      <p className="v3Counter">A favor de ser legítimo: notas fiscais com números diferentes.</p>
      <div className="v3Records"><Record title="Registro A" col={0} /><Record title="Registro B" col={1} /></div>
      {open && <div className="v3Receipts" aria-live="polite">{receipts.map(([t, d]) => <p key={t}><strong>{t}:</strong> <span className="v3Mono">{d}</span></p>)}<p className="v3Hint">As diárias são de noites seguidas: provavelmente legítimo.</p></div>}
      <div className="v3Actions">
        <button type="button" className="v3Button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Fechar comprovantes" : "Abrir comprovantes"}</button>
        <button type="button" className="v3Outline" onClick={() => setDecision("legítimo")}>Marcar como legítimo</button>
        <button type="button" className="v3Link" onClick={() => setDecision("enviado para revisão")}>Enviar para revisão</button>
      </div>
      {decision && <p className="v3Decision" role="status">Feito. Alerta {decision}.</p>}
      <p className="v3Note">Exemplo hipotético com dados simulados.</p>
    </div>
  </section>;
}
