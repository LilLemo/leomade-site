import { preload } from "react-dom";
import StudioEntrance from "./components/StudioEntrance";
import ProjectExperience from "./components/ProjectExperience";
import ProcessJourney from "./components/ProcessJourney";
import { StudioHeader, StudioFooter, linkedIn } from "./components/StudioChrome";
import { ProjectDetailProvider } from "./components/ProjectDetail";
import { ReuseMetro, ProjectCurriculum } from "./components/Impact";
import CoinFlip from "./components/CoinFlip";
import Ribbon from "./components/Ribbon";
import CasePagamentos from "./components/CasePagamentos";

export default function Home() {
  return <StudioEntrance><ProjectDetailProvider><StudioHeader />
    <section className="studioWelcome" id="inicio"><h1 id="studio-start" tabIndex={-1}>Transformo perguntas{" "}em<br /><em>possibilidades.</em></h1><div className="welcomeBottom"><p><span className="noteLine">Sou bacharel em Ciência da Computação, estudo Inteligência Artificial e trabalho com transformação de processos.</span><span className="noteLine">Conecto processos, dados e tecnologia e, dirigindo IA, construo ferramentas para finanças, marketing, comunicação e comercial.</span></p><div className="welcomeLinks"><a className="textLink" href="#laboratorio">Experimente meus projetos <span>↓</span></a><a className="textLink" href={linkedIn} target="_blank" rel="noreferrer">Meu LinkedIn <span>↗</span></a></div></div></section>
    <CasePagamentos />
    <Ribbon />
    <ProcessJourney />
    <ProjectExperience personal />
    <ReuseMetro />
    <ProjectCurriculum />
    <section className="leoTrajectory" id="trajetoria"><div data-reveal><h2>Antes da ideia,<br /><em>o mundo real.</em></h2><p>Passei por operação, suporte e transformação. Trabalhar perto de quem usa as ferramentas mudou meu jeito de pensar tecnologia.</p></div><div className="trajectoryRows"><article><span>AGORA</span><div><h3>ICL Group</h3><strong>Business Process Transformation</strong><p>Hoje trabalho com processos, dados, automação e migração corporativa. Entendo a rotina, traduzo regras e valido soluções junto com o negócio.</p></div></article><article><span>ANTES</span><div><h3>1TeamCloud</h3><strong>Telecom & suporte técnico</strong><p>Atuei com VoIP, cloud e suporte técnico para clientes, incluindo instituições financeiras. Lidei com prioridades, continuidade da operação e comunicação sob pressão.</p></div></article><article><span>ANTES</span><div><h3>DHL Express</h3><strong>Operação & financeiro</strong><p>Trabalhei com processos de operação e demandas financeiras. Aprendi a acompanhar fluxos e resolver pendências antes de começar a criar ferramentas para isso.</p></div></article><article><span>ESTUDANDO</span><div><h3>Inteligência Artificial</h3><strong>Tecnólogo · Universidade Anhembi Morumbi · previsão de conclusão em junho de 2028</strong><p>Estou cursando Inteligência Artificial na Anhembi Morumbi. Quero aprofundar minha formação e conectar o que estudo aos problemas de processos, dados e software que encontro na prática.</p></div></article><article><span>FORMAÇÃO</span><div><h3>Ciência da Computação</h3><strong>Bacharelado concluído · FAM · 2022 a 2026</strong><p>Concluí meu bacharelado em Ciência da Computação. No TCC, explorei a análise de dados econômicos que deu origem ao Embate dos Governos.</p></div></article></div></section>
    <section className="leoMethod" id="como-trabalho"><h2>Prompt é o começo.<br /><em>Critério é o trabalho.</em></h2><div className="methodColumns" data-reveal><article><span>01</span><h3>Entender</h3><p>Começo pelas pessoas, pela regra real e pelas exceções. As áreas abrem a demanda por um formulário que criei, com casos reais, o que fica fora e a definição de pronto.</p></article><article><span>02</span><h3>Dirigir com IA</h3><p>Uso agentes de código para transformar especificações e prompts em software. Dou direção, reviso a lógica e ajusto o que precisa melhorar.</p></article><article><span>03</span><h3>Validar</h3><p>Comparo saídas com os relatórios de origem, questiono o resultado e testo com quem vai usar. Dados reais não vão para a IA: anonimizo antes.</p></article></div><div className="leoTools"><span>Python</span><span>SQL</span><span>JavaScript</span><span>ETL & data mapping</span><span>Power BI</span><span>Power Automate</span><span>SharePoint</span><span>Process design</span><span>Data analysis</span><span>Generative AI</span><span>Vibe coding</span></div></section>
    <section className="vibeSection"><CoinFlip /><div><h2>Sim, é<br /><em>vibe coding.</em></h2><p>Criei este site por prompts, sem escrever o código à mão. Defini a ideia, trouxe referências, pedi mudanças e revisei o resultado. A IA escreveu o código.</p><p className="vibeSecond">Uso a IA para acelerar a execução. Eu cuido da direção, questiono as respostas e decido o que precisa mudar. A responsabilidade pelas escolhas continua comigo.</p><a href="#como-trabalho" className="textLink">Como eu trabalho <span>↑</span></a></div></section>
    <StudioFooter />
  </ProjectDetailProvider></StudioEntrance>;
}
