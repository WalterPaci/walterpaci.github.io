import './career.css';
import { researchDatasets } from './publications.mjs';
import { Contributors } from './contributors.jsx';

const source = 'https://walterpaci.github.io/talks_and_conf/';

export const italianCity = city => ({Florence: 'Firenze', Munich: 'Monaco', Dresden: 'Dresda'}[city] ?? city);
const italianCountry = country => ({Italy: 'Italia', Germany: 'Germania', Spain: 'Spagna', Netherlands: 'Paesi Bassi'}[country] ?? country);
const italianTalkType = type => ({'Research seminar': 'Seminario di ricerca', Talk: 'Intervento', 'Invited talk': 'Intervento su invito'}[type] ?? type);

const lab = 'https://www.liu.unifi.it/vp-21-lableeting.html';
// Personal archive, LABLITA programme and the two visiting seminar slide decks.
export const talks = [
  {
    year: 2025, city: 'Florence', country: 'Italy', type: 'Research seminar',
    title: 'EVALITA2026 – IMPOLS',
    venue: 'LABLITA, University of Florence · 24 November', url: lab,
    venueIt: 'LABLITA, Università di Firenze · 24 novembre',
  },
  {
    year: 2025, city: 'Florence', country: 'Italy', type: 'Research seminar',
    title: 'Seminario su ironia',
    venue: 'LABLITA, University of Florence · 22 July', url: lab,
    venueIt: 'LABLITA, Università di Firenze · 22 luglio',
    collaborators: ['Greta Mazzaggio', 'Valentina Saccone'],
  },
  {
    year: 2025, city: 'Vienna', country: 'Austria', type: 'Poster',
    title: 'They want to pretend not to understand: The Limits of Current LLMs in Interpreting Implicit Content of Political Discourse',
    venue: 'Findings of the Association for Computational Linguistics: ACL 2025',
    url: 'https://aclanthology.org/2025.findings-acl.804/',
  },
  {
    year: 2025, city: 'Munich', country: 'Germany', type: 'Research seminar',
    cvTitle: 'From Grice to LLMs: Interpreting Implicatures and Presuppositions',
    title: 'They want to pretend not to understand: The Limits of Current LLMs in Interpreting Implicit Content of Political Discourse',
    venue: 'MaiNLP Lab, LMU Munich',
  },
  {
    year: 2025, city: 'Granada', country: 'Spain', type: 'Talk',
    title: '“In my political ingenuity...”: how LLMs detect and classify irony in Italian political discourse',
    venue: 'Humans, Machines, Language (HuMaLa 2025), University of Granada',
    venueIt: 'Humans, Machines, Language (HuMaLa 2025), Università di Granada',
    collaborators: ['Valentina Saccone'],
    url: 'https://sites.google.com/view/humans-machines-language/events/2025-conference',
  },
  {
    year: 2025, city: 'Madrid', country: 'Spain', type: 'Invited talk',
    title: 'Challenges for LLMs: Dealing with presuppositions and implicatures',
    venue: 'Master of Lenguaje e Inteligencia Artificial, Universidad Autónoma de Madrid',
    venueIt: 'Master in Lenguaje e Inteligencia Artificial, Universidad Autónoma de Madrid',
    url: source,
  },
  {
    year: 2025, city: 'Florence', country: 'Italy', type: 'Talk',
    title: '“Nella mia ingenuità politica...”: come i Large Language Models riconoscono e analizzano l’ironia nell’italiano parlato politico',
    venue: 'Advances in the Language into Act Theory and Applications, Lablita Workshop: le conversazioni del GSCP',
    collaborators: ['Valentina Saccone'],
    url: source,
  },
  {
    year: 2024, city: 'Florence', country: 'Italy', type: 'Research seminar',
    title: 'Riconoscimento automatico degli impliciti nel discorso politico',
    venue: 'LABLITA, University of Florence · 2 December', url: lab,
    venueIt: 'LABLITA, Università di Firenze · 2 dicembre',
  },
  {
    year: 2024, city: 'Amsterdam', country: 'Netherlands', type: 'Research seminar',
    title: '“It’s finally time to move from words to actions!” Implicit content explication through LLMs.',
    venue: 'Dialogue Modelling Group, ILLC, University of Amsterdam · 28 November',
    venueIt: 'Dialogue Modelling Group, ILLC, Università di Amsterdam · 28 novembre',
  },
  {
    year: 2024, city: 'Dresden', country: 'Germany', type: 'Talk',
    title: '“It’s a further exercise in futility”: implicit content detection and classification in Italian political discourse. A pilot study.',
    venue: '2nd International Conference on Automated Texts in the Romance Languages (AI-ROM), Technische Universität Dresden',
    url: 'https://ai-ling.publia.org/ai_ling/article/view/24',
  },
  {
    year: 2024, city: 'Campobasso', country: 'Italy', type: 'Invited talk',
    title: 'Valutazione di tecniche di prompt engineering per la semplificazione dell’italiano burocratico e professionale',
    venue: 'Amministrazione attiva: semplicità e chiarezza per la comunicazione amministrativa, University of Molise',
    venueIt: 'Amministrazione attiva: semplicità e chiarezza per la comunicazione amministrativa, Università degli Studi del Molise',
    // The conference programme credits a different group from the later paper.
    collaborators: ['Giovanni Acerboni', 'Claudia Gigliotti', 'Lorenzo Gregori', 'Alessandro Panunzi', 'Maria Roberta Perugini'],
    url: 'https://accademiadellacrusca.it/it/contenuti/convegno-amministrazione-attiva-semplicit-e-chiarezza-per-la-comunicazione-amministrativa/36501',
  },
  {
    year: 2024, city: 'St Julian’s', country: 'Malta', type: 'Poster',
    title: 'Exploiting Large Language Models and Prompt Engineering Techniques to detect and classify implicit content in Italian political discourse',
    venue: 'UnImplicit Workshop, EACL 2024',
    url: 'https://unimplicit2024.github.io/',
  },
  {
    year: 2024, city: 'Pisa', country: 'Italy', type: 'Invited talk',
    title: 'Large Language Models and Prompt Engineering techniques',
    venue: 'Master of Digital Humanities, University of Pisa',
    venueIt: 'Laurea magistrale in Informatica umanistica, Università di Pisa',
    url: source,
  },
  {
    year: 2023, city: 'Dresden', country: 'Germany', type: 'Talk',
    title: 'Exploiting Large Language Models based on GPTs to solve readability issues on Italian bureaucratic texts',
    venue: '1st International Conference on Automated Texts in the Romance Languages (AI-ROM), Technische Universität Dresden',
    url: source,
  },
];

const positions = [
  {
    period: 'February 2026–present', periodIt: "Febbraio 2026–oggi",
    role: 'Prompt Engineer and AI Expert',
    organisation: 'FairyMinds Technologies',
    detail: 'I build Python pipelines for personalized children’s books, keeping the story and illustrations consistent from page to page. I use readability metrics and LLM judges to assess the text, then compare models and prompting strategies on quality, latency and cost.',
    detailIt: 'Sviluppo pipeline Python per libri personalizzati per bambini, curando la coerenza di storie e illustrazioni. Valuto i testi con metriche di leggibilità e modelli linguistici e confronto modelli e strategie di prompting per qualità, latenza e costi.',
  },
  {
    period: 'Current', periodIt: "In corso",
    role: 'Research Group Member', roleIt: "Membro del gruppo di ricerca",
    organisation: 'LABLITA, University of Florence', organisationIt: "LABLITA, Università di Firenze",
    detail: 'I study how language models interpret presuppositions, implicatures and irony.',
    detailIt: 'Studio come i modelli linguistici interpretano presupposizioni, implicature e ironia.',
  },
  {
    period: 'April 2026–present', periodIt: "Aprile 2026–oggi",
    role: 'Research Fellow · Unveiling', roleIt: "Borsista di ricerca · Unveiling",
    organisation: 'University of Florence', organisationIt: "Università di Firenze",
    detail: 'I use statistical models to study visual preferences for butterfly photographs.',
    detailIt: 'Uso modelli statistici per studiare le preferenze visive relative a fotografie di farfalle.',
  },
  {
    period: 'January–November 2025',
    periodIt: 'Gennaio–novembre 2025',
    role: 'University Tutor',
    roleIt: 'Tutor universitario',
    organisation: 'University of Florence',
    organisationIt: 'Università di Firenze',
  },
];

const education = [
  {
    period: '2026',
    role: 'PhD in Digital Humanities',
    roleIt: 'Dottorato in Digital Humanities',
    organisation: 'University of Florence',
    organisationIt: 'Università di Firenze',
    detail: 'Defended with honors on 30 November 2026. “Linguistic Corpora and Digital Lexicographic Tools: Reasoning about Implicit Meaning in Large Language Models”.',
    detailIt: 'Tesi discussa con lode il 30 novembre 2026. “Linguistic Corpora and Digital Lexicographic Tools: Reasoning about Implicit Meaning in Large Language Models”.',
  },
  {
    period: '2022',
    role: 'MA in Logic, Philosophy and History of Science',
    roleIt: 'Laurea magistrale in Logica, filosofia e storia della scienza',
    organisation: 'University of Florence',
    organisationIt: 'Università di Firenze',
    detail: 'Graduated with honors.',
    detailIt: 'Conseguita con lode.',
  },
  {
    period: '2019',
    role: 'BA in Philosophy',
    roleIt: 'Laurea in Filosofia',
    organisation: 'University of Florence',
    organisationIt: 'Università di Firenze',
  },
];

const visits = [
  {
    period: 'May–September 2025',
    periodIt: 'Maggio–settembre 2025',
    role: 'MaiNLP Lab',
    organisation: 'Munich',
    organisationIt: 'Monaco',
    detail: 'Research visit on automatic evaluation of implicit content explanations.',
    detailIt: 'Visita di ricerca sulla valutazione automatica delle spiegazioni di contenuti impliciti.',
  },
  {
    period: 'February–April 2025',
    periodIt: 'Febbraio–aprile 2025',
    role: 'Universidad Autónoma de Madrid',
    organisation: 'Madrid',
    detail: 'Guest PhD student.',
    detailIt: 'Dottorando ospite.',
  },
  {
    period: 'September 2024–January 2025',
    periodIt: 'Settembre 2024–gennaio 2025',
    role: 'Dialogue Modelling Group, ILLC',
    organisation: 'Amsterdam',
    detail: 'I developed IMPAQTS-PID to evaluate pragmatic inference in language models, using Italian political speeches as a testbed.',
    detailIt: 'Ho sviluppato IMPAQTS-PID per valutare l’inferenza pragmatica nei modelli linguistici, usando discorsi politici italiani come banco di prova.',
  },
];


function Timeline({items, it = false}) {
  return <ul className="career-timeline">
    {items.map(item => <li key={item.role + item.organisation}>
      <div className="career-period">{it ? (item.periodIt ?? item.period ?? '') : item.period || ''}</div>
      <div>
        <h3>{it ? (item.roleIt ?? item.role) : item.role}</h3>
        <p className="career-organisation">{it ? (item.organisationIt ?? item.organisation) : item.organisation}</p>
        {item.detail && <p className="career-detail">{it ? (item.detailIt ?? item.detail) : item.detail}</p>}
      </div>
    </li>)}
  </ul>;
}

export function Career({it = false}) {
  return <>
    <h1>Curriculum <i>vitae</i></h1>
    <p className="career-intro">{it ? "Mi occupo di linguistica computazionale, in particolare di pragmatica computazionale. Studio come le persone e i modelli linguistici interpretano ciò che resta implicito. Per FairyMinds sviluppo e valuto sistemi che generano storie e illustrazioni per bambini." : 'I’m a computational linguist specializing in computational pragmatics. I study how people and language models interpret implicit meaning. At FairyMinds, I develop and evaluate systems that generate stories and illustrations for children.'}</p>
    <div className="career-downloads" aria-label={it ? 'Scarica un curriculum vitae' : 'Download a curriculum vitae'}>
      <div>
        <a href={it ? "../Walter-Paci-Academic-CV.pdf" : "./Walter-Paci-Academic-CV.pdf"} download>Academic CV {it ? "(PDF in inglese)" : "(PDF)"}</a>
        <p>{it ? "Incarichi di ricerca, periodi di ricerca all’estero, pubblicazioni e interventi su invito." : "Research appointments, visiting positions, publications and invited talks."}</p>
      </div>
      <div>
        <a href={it ? "../Walter-Paci-Industry-Resume.pdf" : "./Walter-Paci-Industry-Resume.pdf"} download>Industry CV {it ? "(PDF in inglese)" : "(PDF)"}</a>
        <p>{it ? "Valutazione degli LLM, inferenza pragmatica e benchmark multimodali." : "LLM evaluation, pragmatic inference and multimodal benchmarks."}</p>
      </div>
    </div>
    <section className="career-section" aria-labelledby="datasets-heading">
      <h2 id="datasets-heading">{it ? "Dataset di ricerca" : "Research datasets"}</h2>
      <p className="career-intro">{it ? "Uso discorsi politici italiani del corpus IMPAQTS per valutare come i modelli interpretano il linguaggio nel contesto." : "I use Italian political speeches from the IMPAQTS corpus to test how models interpret language in context."}</p>
      <ul className="career-timeline career-datasets">
        {researchDatasets.map(dataset => <li key={dataset.name}>
          <a className="career-period" href={dataset.url}>{dataset.name}</a>
          <p>{it ? dataset.summaryIt : dataset.summary + (dataset.detail ? ' ' + dataset.detail : '')}
            {dataset.dataUrl && <> <a href={dataset.dataUrl}>{it ? 'Testi e annotazioni' : 'Transcripts and annotations'}</a></>}
          </p>
        </li>)}
      </ul>
    </section>
    <section className="career-section" aria-labelledby="positions-heading">
      <h2 id="positions-heading">{it ? "Incarichi" : "Positions"}</h2>
      <Timeline items={positions} it={it}/>
    </section>
    <section className="career-section" aria-labelledby="education-heading">
      <h2 id="education-heading">{it ? "Formazione" : "Education"}</h2>
      <Timeline items={education} it={it}/>
    </section>
    <section className="career-section" aria-labelledby="visits-heading">
      <h2 id="visits-heading">{it ? "Periodi di ricerca all’estero" : "Visiting research"}</h2>
      <Timeline items={visits} it={it}/>
    </section>
    <p className="career-source"><a href="https://www.dottoratofilletlin.unifi.it/cmpro-v-p-319.html">{it ? "Profilo sul sito dell’Università di Firenze" : "University of Florence profile"}</a></p>
  </>;
}

export function Talks({children, it = false}) {
  return <section className="talks-page" aria-labelledby="talks-title">
    <div className="talks-heading">
      <h1 id="talks-title">{it ? 'Interventi e ' : 'Talks & ' }<i>{it ? 'conferenze' : 'conferences'}</i></h1>
      <p className="career-intro">{it ? "Una selezione di interventi, poster e presentazioni su invito sulla linguistica computazionale e l’intelligenza artificiale." : "Selected talks, posters and invited presentations on computational linguistics and artificial intelligence."}</p>
    </div>
    <div className="talks-layout">
      {children}
      <div className="talks-stream">
        <ol className="talks-list">
          {talks.map((talk, index) => <li id={'talk-' + index} data-city={talk.city} key={talk.year + talk.city + index}>
            <div className="talks-meta"><span>{talk.year}</span><span>{it ? italianCity(talk.city) : talk.city}{talk.country && ', ' + (it ? italianCountry(talk.country) : talk.country)}</span></div>
            <div>
              <p className="talks-type">{it ? italianTalkType(talk.type) : talk.type}</p>
              <h2>{talk.url && talk.url !== source ? <a href={talk.url}>{talk.title}</a> : talk.title}</h2>
              <p className="talks-venue">{it ? talk.venueIt ?? talk.venue : talk.venue}</p>
              {talk.collaborators && <p className="talks-collaborators">
                {it ? 'In collaborazione con ' : 'In collaboration with '}
                <Contributors names={talk.collaborators} talk it={it}/>
              </p>}
            </div>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}
