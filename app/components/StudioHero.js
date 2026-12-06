"use client";
import { EyeMark, Lockup } from "./BrandMark";
import EyeEasterEgg from "./EyeEasterEgg";

// Mantido para outros componentes que importam o olho do botão.
export function CuriosityEye({ className = "" }) {
  return <EyeMark small stubs={false} className={className} />;
}

// Abertura: pouco texto, um horizonte que atravessa a tela e desenha o olho vivo.
export default function StudioHero({ onEnter, opening = false }) {
  return <section className={`curiosityHome horizonHome ${opening ? "opening" : ""}`} aria-labelledby="curiosity-title">
    <header className="curiosityHeader"><a className="studioBrand" href="/" aria-label="leomade, início"><Lockup /></a></header>
    <div className="horizonStage">
      <div className="curiosityCopy">
        <h1 id="curiosity-title">A curiosidade<br />é só o <em>começo.</em></h1>
        <p>Crio ferramentas de dados, automação e IA que resolvem gargalos reais de empresas.</p>
        <button className="curiosityEnter" onClick={e => { const rect = e.currentTarget.querySelector("svg").getBoundingClientRect(); onEnter({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }); }} disabled={opening}><span>Mergulhe na curiosidade</span><CuriosityEye className="entryEye" /></button>
      </div>
      <div className="horizonBand">
        <span className="horizonLine left" aria-hidden="true" /><span className="horizonLine mid" aria-hidden="true" /><span className="horizonLine right" aria-hidden="true" />
        <div className="horizonEgg"><EyeEasterEgg /></div>
      </div>
    </div>
  </section>;
}
