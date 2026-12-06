"use client";
import { useState } from "react";

// Caso real (white label): ferramenta de conferência de pagamentos feita para uma área financeira.
// A tabela é ilustrativa: fornecedores, bancos e valores são inventados.
const rows = [
  { id: "A", who: "Fornecedor A", how: "Boleto", bank: "Bradesco", value: "18.420,00" },
  { id: "B", who: "Fornecedor B", how: "TED", bank: "Santander", value: "7.310,55" },
  { id: "C", who: "Fornecedor C", how: "Boleto", bank: "Caixa", value: "42.900,00", issue: "Boleto sem código de barras" },
  { id: "D", who: "Fornecedor D", how: "Crédito em conta", bank: "Itaú", value: "3.275,80" },
  { id: "E", who: "Fornecedor E", how: "TED", bank: "Itaú", value: "11.060,00", issue: "Conta Itaú marcada como TED: deveria ser crédito em conta" },
  { id: "F", who: "Fornecedor F", how: "Boleto", bank: "Banco do Brasil", value: "960,40" },
];
const beats = [
  ["Antes", "A conferência era no olho, rolando a tela do SAP. Se um erro passava, a área tinha que desfazer a remessa inteira e começar o dia de novo."],
  ["O que eu fiz", "Uma ferramenta que confere a remessa antes de ela sair, com cinco regras escritas na língua de quem paga, não na do sistema."],
  ["Hoje", "Abre com dois cliques, sem instalar nada, e já está em uso pela área."],
];

export default function CasePagamentos() {
  const [checked, setChecked] = useState(false);
  const issues = rows.filter(r => r.issue).length;
  return <section className="caseReal" id="caso-real" tabIndex={-1} aria-labelledby="caso-real-title">
    <div className="caseStory">
      <span className="v3Badge lime">Caso real · em uso</span>
      <h2 id="caso-real-title">Um erro na remessa fazia a área refazer o dia inteiro.</h2>
      <ol className="caseBeats">{beats.map(([t, d]) => <li key={t}><strong>{t}</strong><p>{d}</p></li>)}</ol>
    </div>

    <div className={`caseDemo ${checked ? "isChecked" : ""}`} role="group" aria-label="Demonstração da conferência, com dados ilustrativos">
      <div className="caseDemoTop"><span>Remessa do dia</span><small>dados ilustrativos</small></div>
      <ul className="caseRows">{rows.map((r, i) => <li key={r.id} className={checked ? (r.issue ? "bad" : "ok") : ""} style={{ "--i": i }}>
        <span className="caseMark" aria-hidden="true" />
        <span className="caseWho">{r.who}<small>{r.how} · {r.bank}</small></span>
        <span className="caseValue">R$ {r.value}</span>
        {checked && r.issue && <span className="caseIssue">{r.issue}</span>}
      </li>)}</ul>
      <div className="caseDemoFoot">
        <p role="status" aria-live="polite">{checked ? `${issues} títulos travariam a remessa. Agora dá pra corrigir antes de enviar.` : "Seis títulos prontos para ir ao banco. Está tudo certo?"}</p>
        <button type="button" className="v3Button" onClick={() => setChecked(c => !c)}>{checked ? "Ver de novo" : "Conferir antes de enviar"}</button>
      </div>
    </div>

    <aside className="caseLeftOut">
      <h3>O que ficou de fora de propósito</h3>
      <p>Um alerta de pagamento duplicado. Testei com dados reais e ele disparou nove vezes num único dia, quase sempre em notas legítimas. Alerta que erra demais faz a pessoa parar de ler.</p>
    </aside>
    <p className="caseNote">Projeto feito para a área financeira de uma multinacional. Nomes e valores desta página foram trocados.</p>
  </section>;
}
