# Gera o "mapa de tons" das seções: degradês suaves, misturados em OKLab com curva suave (sem meio barrento).
import math
def hx(h): h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]
def lin(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def delin(c): return 12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055
def to_ok(rgb):
    r,g,b=[lin(x) for x in rgb]
    l=0.4122214708*r+0.5363325363*g+0.0514459929*b; m=0.2119034982*r+0.6806995451*g+0.1073969566*b; s=0.0883024619*r+0.2817188376*g+0.6299787005*b
    l,m,s=[x**(1/3) for x in (l,m,s)]
    return (0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s)
def from_ok(L,a,b):
    l=(L+0.3963377774*a+0.2158037573*b)**3; m=(L-0.1055613458*a-0.0638541728*b)**3; s=(L-0.0894841775*a-1.2914855480*b)**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s
    return '#'+''.join(f'{round(max(0,min(1,delin(x)))*255):02x}' for x in (r,g,bb))
def mix(A,B,t):
    a,b=to_ok(hx(A)),to_ok(hx(B)); return from_ok(*[x+(y-x)*t for x,y in zip(a,b)])
ease=lambda t: t*t*(3-2*t)
def fade(A,B,start,length,n=7):
    """paradas de A para B começando em `start` (expressão CSS) por `length` (expressão CSS)"""
    out=[]
    for i in range(n):
        t=i/(n-1); pos=f"calc({start} + {length} * {t:.3f})" if start!="0px" else f"calc({length} * {t:.3f})"
        out.append(f"{mix(A,B,ease(t))} {pos}")
    return out
def grad(*stops): return "linear-gradient(" + ", ".join(stops) + ")"
def ofade(color_rgb, length, top=True, n=7):
    """camada de cobertura: cor cheia na borda sumindo suave (para seções com fundo próprio, como o metrô)"""
    r,g,b=[round(x*255) for x in hx(color_rgb)]
    st=[f"rgba({r},{g},{b},{1-ease(i/(n-1)):.3f}) calc({length} * {i/(n-1):.3f})" for i in range(n)]
    return ("linear-gradient(" if top else "linear-gradient(to top, ")+", ".join(st)+")"


# Poucos tons por modo, bem próximos entre si: dá para sentir a troca de seção sem nenhum tom "fugir".
# Cada emenda é UMA curva suave que atravessa as duas seções: a de cima acelera até a metade do caminho
# e a de baixo continua dali, desacelerando. Assim não sobra faixa parada nem degrau na linha da emenda.
F, FD, PI = "#0b3b2e", "#082a21", "#0b3d37"      # escuro: floresta, floresta funda, pinho suave
C, S, PA = "#eee8d5", "#dfe6cf", "#f4ead9"       # claro: creme, sálvia, papel
DARK = [
  (".studioWelcome", F), (".caseReal", PI), (".curiosityRibbon", None), (".leoProcessJourney", FD),
  (".projectLab", F), (".reuseMetro", F), (".curriculum", FD), (".leoTrajectory", PI),
  (".leoMethod", FD), (".vibeSection", F), (".studioFooter", F),
]
LIGHT = [
  (".studioWelcome", C), (".caseReal", PA), (".curiosityRibbon", None), (".leoProcessJourney", S),
  (".projectLab", C), (".reuseMetro", S), (".curriculum", C), (".leoTrajectory", S),
  (".leoMethod", PA), (".vibeSection", S), (".studioFooter", C),
]
FADE="min(300px, 40%)"
N=7
rules=[]
def chain(prefix, seq):
    tones=[c for _,c in seq]
    for i,(sel,c) in enumerate(seq):
        prev=next((tones[j] for j in range(i-1,-1,-1) if tones[j]), None)
        nxt=next((tones[j] for j in range(i+1,len(tones)) if tones[j]), None)
        if c is None:
            rules.append(f"{prefix} {sel} {{ background: {mix(prev,nxt,ease(.5))}; }}"); continue
        stops=[]
        for k in range(N):  # topo: segunda metade da curva que vem da seção de cima
            t=k/(N-1); col = mix(prev,c,ease(.5+t/2)) if prev else c
            stops.append(f"{col} calc({FADE} * {t:.3f})")
        for k in range(N):  # base: primeira metade da curva que vai para a seção de baixo
            t=k/(N-1); col = mix(c,nxt,ease(t/2)) if nxt else c
            stops.append(f"{col} calc(100% - {FADE} + {FADE} * {t:.3f})")
        layers=f"linear-gradient({', '.join(stops)})"
        if sel == ".reuseMetro":  # luz suave no canto, como antes
            glow = "rgba(24,84,66,.45)" if "not" in prefix else "rgba(255,252,240,.6)"
            layers=f"radial-gradient(ellipse 55% 22% at 22% 32%, {glow}, transparent), "+layers
        rules.append(f"{prefix} {sel} {{ background: {layers}; }}")
chain("html:not(.lightOn) .leomadePage", DARK)
chain(".lightOn .leomadePage", LIGHT)
rules.append(".lightOn .leomadePage .reuseMetro { padding-top: 130px; padding-bottom: 120px; }")
rules.append("@media (max-width: 720px) { .lightOn .leomadePage .reuseMetro { padding-top: 70px; padding-bottom: 70px; } }")
print("""
/* ===== Mapa de tons (dez/2026) =====
   Gerado por scripts/tons.py. Poucos tons por modo (escuro: floresta, floresta funda e pinho
   suave; claro: creme, sálvia e papel). Cada emenda é uma única curva suave que atravessa as duas seções,
   misturada em OKLab, sem faixa parada nem degrau na linha da emenda. */
""" + "\n".join(rules) + "\n/* ===== fim do mapa de tons ===== */")
