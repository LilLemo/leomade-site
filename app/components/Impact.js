"use client";
import BrandEye from "./BrandEye";

import { useEffect, useRef, useState } from "react";
import { areas, toolTypes, deliveries, reuseLines, reuseStations, impactNumbers, inUseStatuses } from "./impactData";
import { useProjectDetail } from "./ProjectDetail";
import { sfx } from "./sound";

const areaById = Object.fromEntries(areas.map(a => [a.id, a]));
const typeById = Object.fromEntries(toolTypes.map(t => [t.id, t]));

const icons = {
  rotina: <><rect x="3" y="3" width="14" height="14" rx="2.5" /><path d="M6.6 10.3l2.3 2.3 4.6-5" /></>,
  relatorio: <><rect x="3" y="3" width="14" height="14" rx="1.5" /><path d="M10 3v14M10 9h7M3 12h7" /></>,
  plataforma: <><ellipse cx="10" cy="5.5" rx="6" ry="2.4" /><path d="M4 5.5v9c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4v-9M4 10c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4" /></>,
  fluxo: <><circle cx="4.5" cy="10" r="1.8" /><circle cx="15.5" cy="4.5" r="1.8" /><circle cx="15.5" cy="15.5" r="1.8" /><path d="M6.3 10H10m0 0V5.6c0-.6.5-1.1 1.1-1.1h2.6M10 10v4.4c0 .6.5 1.1 1.1 1.1h2.6" /></>,
  dados: <><path d="M4 7h11.5M12.5 4l3 3-3 3M16 13H4.5M7.5 10l-3 3 3 3" /></>,
  analise: <><path d="M3 16.5h14M4.5 13l3.5-4 3 2.5 4.5-6" /><circle cx="15.5" cy="5.5" r="1.3" /></>,
  apoio: <><path d="M10 2.8l6 2.3v4.4c0 3.6-2.5 6.4-6 7.7-3.5-1.3-6-4.1-6-7.7V5.1z" /><path d="M7.4 10l1.8 1.8 3.5-3.6" /></>,
};
export function TypeIcon({ type }) {
  return <svg className="typeIcon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[type]}</svg>;
}

export function CountUp({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame;
    setShown(0);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = now => { const t = Math.min(1, (now - start) / 1100); setShown(Math.round(value * (1 - Math.pow(1 - t, 3)))); if (t < 1) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    }, { threshold: .5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <strong ref={ref} aria-label={String(value)}>{String(shown).padStart(2, "0")}</strong>;
}


function CvSummary() {
  const n = impactNumbers();
  return <p className="cvSummary"><strong>{n.deliveries} entregas</strong> em {n.areas} áreas, com {n.types} tipos de ferramenta. <strong>{n.inUse} estão em uso hoje.</strong></p>;
}

function NumbersRow({ className = "impactNumbers" }) {
  const n = impactNumbers();
  return <div className={className}>{[[n.deliveries, "entregas e projetos"], [n.areas, "áreas atendidas"], [n.types, "tipos de ferramenta"], [n.inUse, "em uso hoje"]].map(([value, label]) => <div key={label}><CountUp value={value} /><span>{label}</span></div>)}</div>;
}

// Every line departs from the same terminal: listening before building.
const terminal = {
  id: "terminal", terminal: true, lines: reuseLines.map(l => l.id),
  label: "00 · TERMINAL · EM TODO PROJETO",
  name: "Ouvir e entender a necessidade",
  note: ["Todo projeto começa escutando e entendendo qual é a dor.", "Antes de reaproveitar qualquer peça, converso com quem vive a rotina para entender a regra, as exceções e o que significa pronto."],
};
const metroStations = [terminal, ...reuseStations];

// Which later stations each station "fed", line by line.
const feeds = metroStations.map((s, si) => {
  const byLine = {};
  s.lines.forEach(l => {
    const targets = metroStations.map((t, ti) => ti > si && t.lines.includes(l) ? ti : -1).filter(ti => ti >= 0);
    if (targets.length) byLine[l] = targets;
  });
  return { byLine, all: [...new Set(Object.values(byLine).flat())].sort((x, y) => x - y) };
});

export function ReuseMetro() {
  const { open } = useProjectDetail();
  const [active, setActive] = useState(null);
  const [source, setSource] = useState(null);
  const [geo, setGeo] = useState(null);
  const mapRef = useRef(null);
  const stops = useRef([]);
  const bounds = Object.fromEntries(reuseLines.map(l => {
    const idx = metroStations.map((s, i) => s.lines.includes(l.id) ? i : -1).filter(i => i >= 0);
    return [l.id, [Math.min(...idx), Math.max(...idx), idx.length]];
  }));

  // Scroll draws the lines downwards and opens one station at a time.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const reveal = () => stops.current.forEach(li => { if (!li) return; li.style.setProperty("--fill", "1"); li.classList.add("reached"); });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { reveal(); return; }
    map.classList.add("scrolly");
    let frame, locked = false;
    const fills = [], reached = [];
    // One way only: what has appeared stays; once the last station is reached, everything locks on.
    const update = () => {
      if (locked) return;
      // While the page is still behind the entrance, there is nothing to measure yet.
      if (!map.getBoundingClientRect().height) return;
      const head = window.innerHeight * .58;
      const last = stops.current.length - 1;
      stops.current.forEach((li, i) => {
        if (!li) return;
        const r = li.getBoundingClientRect();
        const stopY = parseFloat(getComputedStyle(li).getPropertyValue("--stop-y")) || 46;
        fills[i] = Math.max(fills[i] || 0, Math.min(1, (head - r.top) / r.height));
        reached[i] = reached[i] || i === 0 || head >= r.top + stopY;
        li.style.setProperty("--fill", fills[i].toFixed(3));
        li.classList.toggle("reached", reached[i]);
      });
      if (reached[last]) { locked = true; reveal(); map.classList.add("complete"); }
    };
    const request = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", request); window.removeEventListener("resize", request); };
  }, []);

  // Where each line runs and where each station sits, for the trains.
  useEffect(() => {
    if (source === null) return;
    const measure = () => {
      const map = mapRef.current, first = stops.current[0];
      if (!map || !first) return;
      const mr = map.getBoundingClientRect();
      const x = {};
      first.querySelectorAll(".metroTrack").forEach((t, i) => { const r = t.getBoundingClientRect(); x[reuseLines[i].id] = r.left + r.width / 2 - mr.left; });
      const y = stops.current.map(li => { const r = li.getBoundingClientRect(); return r.top - mr.top + (parseFloat(getComputedStyle(li).getPropertyValue("--stop-y")) || 46); });
      setGeo({ x, y });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [source]);

  const choose = si => {
    const next = source === si ? null : si;
    setSource(next);
    setActive(null);
    if (next !== null) sfx.metro();
  };
  const fed = source === null ? [] : feeds[source].all;
  const nameOf = i => deliveries.find(x => x.id === metroStations[i].id).name;
  return <section className="reuseMetro" id="reaproveitamento" aria-labelledby="metro-title">
    <div className="metroIntro">
      <BrandEye form="aberto" className="sectionEye" /><h2 id="metro-title">Uma ferramenta puxa a outra</h2>
      <p>Todo projeto começa do mesmo jeito: ouvindo e entendendo a dor de quem pede. Depois, cada ferramenta deixa peças prontas para a próxima.</p>
      <div className="metroLegend" role="group" aria-label="Destacar uma peça reaproveitada">{reuseLines.map(l => <button key={l.id} style={{ "--line": l.color }} aria-pressed={active === l.id} onClick={() => { setActive(active === l.id ? null : l.id); setSource(null); }}><i />{l.label}<small>{bounds[l.id][2] - 1}×</small></button>)}</div>
      <p className="metroHint"><i />Toque numa estação para ver o que ela alimentou.</p>
      <blockquote><span className="noteLine">Quando alguém de outra frente viu uma ferramenta pronta, pediu uma igual.</span><span className="noteLine">É o indicador de que eu mais gosto.</span></blockquote>
    </div>
    <ol ref={mapRef} className={`metroMap ${active ? "focused" : ""} ${active || source !== null ? "showAll" : ""} ${source !== null ? "routing" : ""}`} aria-label="Ferramentas em ordem aproximada de criação">
      {metroStations.map((s, si) => {
        const d = s.terminal ? null : deliveries.find(x => x.id === s.id);
        const role = source === null ? "" : si === source ? "source" : fed.includes(si) ? "fed" : "idle";
        const on = active ? s.lines.includes(active) : role !== "idle";
        return <li key={s.id} ref={el => { stops.current[si] = el; }} className={`metroStop ${on ? "" : "dim"} ${role} ${s.terminal ? "terminal" : ""}`}>
          <div className="metroTracks" aria-hidden="true" onClick={() => choose(si)} title={s.terminal ? s.name : d.name}>{reuseLines.map(l => {
            const [first, last] = bounds[l.id];
            const passes = si >= first && si <= last;
            const carries = source !== null && feeds[source].byLine[l.id] && si >= source && si <= Math.max(...feeds[source].byLine[l.id]);
            const faded = (active && active !== l.id) || (source !== null && !carries);
            const cls = ["metroTrack", passes && "passes", s.lines.includes(l.id) && "stops", si === first && "start", si === last && "end", faded && "faded"].filter(Boolean).join(" ");
            return <span key={l.id} className={cls} style={{ "--line": l.color }}><i /></span>;
          })}</div>
          <div className="metroInfo">
            <span>{s.terminal ? s.label : `${String(si).padStart(2, "0")} · ${areaById[d.area].label} · ${d.status}`}</span>
            <h3><button className="metroStation" aria-pressed={source === si} onClick={() => choose(si)}>{s.terminal ? s.name : d.name}</button></h3>
            <p>{Array.isArray(s.note) ? s.note.map((line, k) => <span className="noteLine" key={k}>{line}</span>) : s.note}</p>
            {d?.result && <p className="resultLine"><span><b>Antes</b>{" "}{d.result.before}</span><span><b>Depois</b>{" "}{d.result.after}</span></p>}
            <div className="metroPieces">{s.lines.map(id => <i key={id} style={{ "--line": reuseLines.find(l => l.id === id).color }} title={reuseLines.find(l => l.id === id).label} />)}</div>
            {source === si && <p className="metroFed" aria-live="polite">{s.terminal ? <><b>Todo projeto começa aqui.</b> As {fed.length} ferramentas nasceram de alguém me contando onde doía.</> : fed.length ? <><b>Alimentou {fed.length} {fed.length > 1 ? "ferramentas" : "ferramenta"}:</b> {fed.map(nameOf).join(", ")}.</> : <b>Ponta da linha, por enquanto. A próxima ferramenta sai daqui.</b>}</p>}
            {d?.caseId && <button className="metroCase" onClick={() => open(d.caseId)}>Ver o case ↗</button>}
          </div>
        </li>;
      })}
      {source !== null && geo && <li className="metroTrains" aria-hidden="true">{Object.entries(feeds[source].byLine).map(([lineId, targets], k) => {
        const y0 = geo.y[source], y1 = geo.y[Math.max(...targets)];
        const color = reuseLines.find(l => l.id === lineId).color;
        return [0, 1].map(car => <span key={`${lineId}${car}`} className="metroTrain" style={{ left: geo.x[lineId], top: y0, "--run": `${y1 - y0}px`, "--line": color, animationDuration: `${Math.max(1.6, (y1 - y0) / 260)}s`, animationDelay: `${k * .18 + car * Math.max(.8, (y1 - y0) / 520)}s` }} />);
      })}</li>}
    </ol>
  </section>;
}

// A transparent résumé of projects: what runs today first, then what was delivered, then what is still being built.
const cvGroups = [
  { id: "live", label: "Em uso", text: "Tem gente usando no dia a dia.", match: s => inUseStatuses.includes(s) },
  { id: "done", label: "Concluídos", text: "Entregues e fechados. Alguns viraram base para outros.", match: s => !inUseStatuses.includes(s) && !s.startsWith("Em ") },
  { id: "building", label: "Em construção e pesquisa", text: "Andando agora. O status é o real, sem enfeite.", match: s => !inUseStatuses.includes(s) && s.startsWith("Em ") },
];
export function ProjectCurriculum() {
  const { open } = useProjectDetail();
  const [area, setArea] = useState(null);
  const [openId, setOpenId] = useState(null);
  const used = areas.filter(a => deliveries.some(d => d.area === a.id));
  const list = deliveries.filter(d => !area || d.area === area);
  const counts = cvGroups.map(g => deliveries.filter(d => g.match(d.status)).length);
  return <section className="curriculum" id="projetos" aria-labelledby="cv-title">
    <div className="cvIntro">
      <div><BrandEye form="piscada" className="sectionEye" /><h2 id="cv-title">Onde meu trabalho já está rodando</h2></div>
      <p>Trabalho com transformação de processos e atendo equipes bem diferentes. Aqui está tudo o que já construí, contado sem nomes nem números internos: primeiro o que está em uso, depois o que foi entregue e, por fim, o que ainda está em construção.</p>
    </div>
    <CvSummary />
    <div className="cvStatus">
      <div className="cvBar" aria-hidden="true">{cvGroups.map((g, i) => <i key={g.id} className={g.id} style={{ flexGrow: counts[i] }} />)}</div>
      <div className="cvBarLegend">{cvGroups.map((g, i) => <span key={g.id} className={g.id}><i />{counts[i]} {g.label.toLowerCase()}</span>)}</div>
    </div>
    <div className="cvAreas" role="group" aria-label="Filtrar por área">
      <button aria-pressed={!area} onClick={() => setArea(null)}>Todas as áreas <b>{deliveries.length}</b></button>
      {used.map(a => { const items = deliveries.filter(d => d.area === a.id), live = items.filter(d => inUseStatuses.includes(d.status)).length; return <button key={a.id} aria-pressed={area === a.id} onClick={() => setArea(area === a.id ? null : a.id)}>{a.label} <b>{items.length}</b>{live > 0 && <small><i />{live} em uso</small>}</button>; })}
    </div>
    <div className="cvGroups">{cvGroups.map(g => { const items = list.filter(d => g.match(d.status)); if (!items.length) return null; return <div key={g.id} className={`cvGroup ${g.id}`}>
      <div className="cvGroupHead"><span className="cvDot" /><h3>{g.label}</h3><b>{String(items.length).padStart(2, "0")}</b><p>{g.text}</p></div>
      <ol>{items.map(d => { const isOpen = openId === d.id; return <li key={d.id} className={isOpen ? "open" : ""}>
        <button className="cvRow" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : d.id)}>
          <span className="cvName">{d.name}</span>
          <span className="cvArea">{areaById[d.area].label}</span>
          <span className="cvType"><TypeIcon type={d.type} />{typeById[d.type].short}</span>
          <span className="cvState">{d.status}</span>
          <i aria-hidden="true">{isOpen ? "−" : "+"}</i>
        </button>
        {isOpen && d.result && <div className="cvResult"><div><span>Antes</span><p>{d.result.before}</p></div><i aria-hidden="true">→</i><div><span>Depois</span><p>{d.result.after}</p></div></div>}
        {isOpen && <div className="cvDetail">
          <div><span>A pergunta</span><p>{d.question}</p></div>
          <div><span>O que construí</span><p>{d.built}</p></div>
          <div><span>Serve também para</span><p className="cvReuse">{d.reuse}</p>{d.caseId && <button className="cvCase" onClick={() => open(d.caseId)}>Ver o case ↗</button>}</div>
        </div>}
      </li>; })}</ol>
    </div>; })}</div>
  </section>;
}
