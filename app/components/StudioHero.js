"use client";
import { Lockup, WakingEye } from "./BrandMark";
import { mailto } from "./StudioChrome";

// Mantido para outros componentes que importam o olho antigo.
export { EyeMark as CuriosityEye } from "./BrandMark";

const situations = [
  "O fechamento exige juntar planilhas de três sistemas, e só uma pessoa sabe fazer.",
  "A aprovação de um pagamento se perde entre e-mail, Teams e WhatsApp.",
  "Toda manhã alguém monta o mesmo relatório na mão e manda um print.",
  "Existe um dado que todo mundo usa e ninguém confia.",
];

export default function StudioHero({ onEnter, opening = false }) {
  const go = (e, dest) => { const r = e.currentTarget.getBoundingClientRect(); onEnter({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, dest); };
  return <section className={`curiosityHome v3Hero ${opening ? "opening" : ""}`} aria-labelledby="curiosity-title">
    <header className="curiosityHeader"><a className="studioBrand" href="/" aria-label="leomade, início"><Lockup /></a></header>
    <div className="v3HeroCopy">
      <h1 id="curiosity-title">Quando o fechamento do mês depende de juntar planilhas na mão.</h1>
      <p>Eu entro nessa hora. Olho como o processo acontece de verdade, acho onde ele trava e construo a ferramenta que tira esse trabalho do caminho.</p>
      <div className="v3HeroActions">
        <a className="v3Button" href={mailto}>Me conta onde trava</a>
        <button type="button" className="v3Link" onClick={e => go(e, "caso-auditoria")} disabled={opening}>Ver um caso</button>
        <button type="button" className="v3Quiet" onClick={e => go(e, "studio-start")} disabled={opening}>Entrar no estúdio</button>
      </div>
    </div>
    <div className="v3Horizon" aria-hidden="true"><span className="v3HorizonLine" /><WakingEye className="v3HeroEye" /></div>
    <div className="v3Situations">
      <h2>Talvez você esteja aqui</h2>
      <ul>{situations.map(s => <li key={s}>{s}</li>)}</ul>
    </div>
    <p className="v3Signature">A curiosidade é só o começo.</p>
  </section>;
}
