// The LEOMADE character: an eye resting on a horizon line that runs past its corners.
// Each form is one expression of the same character (see the brand board "o personagem").
const STROKE = { stroke: "currentColor", strokeWidth: 5.5, strokeLinecap: "round", fill: "none" };
const UPPER = "M22 40 Q70 -2 118 40";
const LOWER = "M22 40 Q70 82 118 40";
const ALMOND = "M22 40 Q70 -2 118 40 Q70 82 22 40 Z";

function Horizon({ full = false }) {
  return full
    ? <line x1="5" y1="40" x2="135" y2="40" {...STROKE} />
    : <><line x1="5" y1="40" x2="22" y2="40" {...STROKE} /><line x1="118" y1="40" x2="135" y2="40" {...STROKE} /></>;
}

function Iris({ x = 70, y = 40, clip }) {
  return <g clipPath={clip ? `url(#${clip})` : undefined} className="brandIris">
    <circle cx={x} cy={y} r="17" className="irisFill" />
    <circle cx={x + 5.5} cy={y - 5.5} r="4.6" className="irisShine" />
  </g>;
}

const forms = {
  aberto: () => <><Horizon /><path d={UPPER} {...STROKE} /><path d={LOWER} {...STROKE} /><Iris /></>,
  nascer: () => <><Horizon full /><path d={UPPER} {...STROKE} /><path d="M51 40 A19 19 0 0 1 89 40 Z" className="irisFill" /></>,
  curioso: id => <><defs><clipPath id={id}><path d={ALMOND} /></clipPath></defs><Iris x={85} y={33} clip={id} /><Horizon /><path d={UPPER} {...STROKE} /><path d={LOWER} {...STROKE} /><circle cx="131" cy="10" r="4.5" fill="currentColor" /></>,
  pensando: id => <><defs><clipPath id={id}><path d={ALMOND} /></clipPath></defs><Iris x={70} y={27} clip={id} /><Horizon /><path d={UPPER} {...STROKE} /><path d={LOWER} {...STROKE} /></>,
  piscada: () => <><Horizon /><path d="M22 40 Q70 70 118 40" {...STROKE} /></>,
  fechado: () => <><Horizon /><path d="M22 40 Q70 54 118 40" {...STROKE} /><line x1="44" y1="47" x2="41" y2="56" {...STROKE} /><line x1="70" y1="51" x2="70" y2="60" {...STROKE} /><line x1="96" y1="47" x2="99" y2="56" {...STROKE} /></>,
};

export default function BrandEye({ form = "aberto", className = "", label }) {
  const draw = forms[form] || forms.aberto;
  return <svg className={`brandEye eye-${form} ${className}`} viewBox="0 0 140 80" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : "true"}>
    {draw(`eyeClip-${form}`)}
  </svg>;
}

// The opening moment: the iris rises from the horizon (Nascer) and the eye opens (Aberto).
export function RisingEye({ className = "" }) {
  return <svg className={`brandEye risingEye ${className}`} viewBox="0 0 140 80" role="img" aria-label="LEOMADE: um olho que nasce no horizonte e se abre">
    <defs><clipPath id="risingAlmond"><path d={ALMOND} /></clipPath><clipPath id="risingSky"><rect className="riseSkyRect" x="0" y="0" width="140" height="80" /></clipPath></defs>
    <line className="riseHorizonMid" x1="22" y1="40" x2="118" y2="40" {...STROKE} />
    <Horizon />
    <path d={UPPER} {...STROKE} />
    <path className="riseLower" d={LOWER} {...STROKE} pathLength="1" />
    <g className="riseSun" clipPath="url(#risingAlmond)"><g clipPath="url(#risingSky)"><g className="riseSunInner"><circle cx="70" cy="40" r="17" className="irisFill" /><circle className="riseShine irisShine" cx="75.5" cy="34.5" r="4.6" /></g></g></g>
  </svg>;
}
