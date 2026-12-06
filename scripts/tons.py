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

F,D,E,N,P="#0b3b2e","#08251c","#061e17","#030d09","#f4ead9"
C,S,S2,G="#eee8d5","#dfe6cf","#d3dfc2","#486b52"
LIFT="#0f4535"   # floresta levemente acesa
rules=[]
def R(sel,css): rules.append(f"{sel} {{ {css} }}")
dk=lambda s: f"html:not(.lightOn) .leomadePage {s}"
lt=lambda s: f".lightOn .leomadePage {s}"

# ---------- ESCURO: alterna fundo, mais fundo e levemente aceso, sempre emendando a cor da borda ----------
R(dk(".studioWelcome"), f"background: {grad(F+' 0%', mix(F,LIFT,.7)+' 45%', F+' 100%')};")
CASE_F="var(--fade)"
R(dk(".caseReal"), "--fade: clamp(300px, 26vw, 360px); padding-top: calc(var(--fade) * .95); padding-bottom: calc(var(--fade) * .95); background: " +
  grad(*fade(F,P,"0px",CASE_F,9), *[s.replace("calc(", "calc(100% - ") for s in []], P+" calc(100% - var(--fade))", *[f"{mix(P,F,ease(i/8))} calc(100% - var(--fade) + var(--fade) * {i/8:.3f})" for i in range(1,9)]) + ";")
R(dk(".curiosityRibbon"), f"background: {F};")
J="340px"
R(dk(".leoProcessJourney"), "background: "+grad(*fade(F,N,"0px",J,7), *[f"{mix(N,D,ease(i/6))} calc(100% - {J} + {J} * {i/6:.3f})" for i in range(7)])+";")
R(dk(".projectLab"), f"background: {grad(D+' 0%', mix(D,F,.55)+' 40%', mix(D,F,.55)+' 60%', D+' 100%')};")
R(dk(".reuseMetro"), f"background: {ofade(D,'340px')}, {ofade(D,'340px',top=False)}, radial-gradient(ellipse at 20% 15%, #185442 0%, #0b3b2e 45%, #071f18 100%);")
R(dk(".curriculum"), f"background: {grad(D+' 0%', E+' 45%', E+' 65%', D+' 100%')};")
R(dk(".leoTrajectory"), f"background: {grad(D+' 0%', mix(D,LIFT,.75)+' 50%', D+' 100%')};")
R(dk(".leoMethod"), f"background: {grad(D+' 0%', mix(D,N,.55)+' 100%')};")
R(dk(".vibeSection"), f"background: {grad(mix(D,N,.55)+' 0%', mix(E,LIFT,.6)+' 50%', '#071e17 100%')};")

# ---------- CLARO: creme e sálvia se revezam; as duas ilhas escuras entram e saem devagar ----------
R(lt(".studioWelcome"), f"background: {grad(C+' 0%', S+' 100%')};")
R(lt(".caseReal"), "--fade: clamp(200px, 22vw, 300px); background: "+grad(*fade(S,P,"0px","var(--fade)",7), P+" calc(100% - var(--fade))", *[f"{mix(P,S,ease(i/6))} calc(100% - var(--fade) + var(--fade) * {i/6:.3f})" for i in range(1,7)])+";")
R(lt(".curiosityRibbon"), f"background: {S};")
R(lt(".leoProcessJourney"), "background: "+grad(*fade(S,G,"0px",J,9), *[f"{mix(G,C,ease(i/8))} calc(100% - {J} + {J} * {i/8:.3f})" for i in range(9)])+";")
R(lt(".projectLab"), f"background: {grad(C+' 0%', '#e6e8d3 55%', S+' 100%')};")
R(lt(".reuseMetro"), f"padding-top: 340px; padding-bottom: 340px; background: {ofade(S,'360px')}, {ofade(C,'360px',top=False)}, radial-gradient(ellipse at 20% 30%, #185442 0%, #0b3b2e 45%, #071f18 100%);")
R(lt(".curriculum"), f"background: {grad(C+' 0%', '#e9e9d5 55%', S+' 100%')};")
R(lt(".leoTrajectory"), f"background: {grad(S+' 0%', S2+' 50%', S+' 100%')};")
R(lt(".leoMethod"), f"background: {grad(S+' 0%', C+' 100%')};")
R(lt(".vibeSection"), f"background: {grad(C+' 0%', '#e5e9d3 50%', C+' 100%')};")
R(lt(".studioFooter"), f"background: {grad(C+' 0%', '#e8e8d2 100%')};")

css = """
/* ===== Mapa de tons (dez/2026) =====
   Gerado por gen/tons.py. Regra: a cor do fim de uma seção é a cor do começo da próxima, e toda troca de tom
   grande acontece num degradê longo, misturado em OKLab com curva suave. No escuro as seções alternam entre
   floresta, mais fundo e levemente aceso; no claro, creme e sálvia. */
""" + "\n".join(rules) + """
@media (max-width: 720px) {
  .lightOn .leomadePage .reuseMetro { padding-top: 240px; padding-bottom: 240px; }
}
/* Com movimento reduzido o trajeto perde a altura extra: as faixas de degradê voltam a ser proporcionais. */
@media (prefers-reduced-motion: reduce) {
  html:not(.lightOn) .leomadePage .leoProcessJourney { background: linear-gradient(#0b3b2e, #030d09 30%, #030d09 70%, #08251c); }
  .lightOn .leomadePage .leoProcessJourney { background: linear-gradient(#dfe6cf, #486b52 30%, #486b52 72%, #eee8d5); }
}
/* ===== fim do mapa de tons ===== */
"""
print(css)
