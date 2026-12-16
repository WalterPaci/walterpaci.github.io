import './career.css';
import { researchDatasets } from './publications.mjs';

const source = 'https://walterpaci.github.io/talks_and_conf/';

const lab = 'https://www.liu.unifi.it/vp-21-lableeting.html';
// Personal archive, LABLITA programme and the two visiting seminar slide decks.
export const talks = [
  {
    year: 2025, city: 'Florence', country: 'Italy', type: 'Research seminar',
    title: 'EVALITA2026 – IMPOLS',
    venue: 'LABLITA, University of Florence · 24 November', url: lab,
  },
  {
    year: 2025, city: 'Florence', country: 'Italy', type: 'Research seminar',
    title: 'Seminario su ironia',
    venue: 'LABLITA, University of Florence · 22 July, with Greta Mazzaggio and Valentina Saccone', url: lab,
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
    url: 'https://sites.google.com/view/humans-machines-language/events/2025-conference',
  },
  {
    year: 2025, city: 'Madrid', country: 'Spain', type: 'Invited talk',
    title: 'Challenges for LLMs: Dealing with presuppositions and implicatures',
    venue: 'Master of Lenguaje e Inteligencia Artificial, Universidad Autónoma de Madrid',
    url: source,
  },
  {
    year: 2025, city: 'Florence', country: 'Italy', type: 'Talk',
    title: '“Nella mia ingenuità politica...”: come i Large Language Models riconoscono e analizzano l’ironia nell’italiano parlato politico',
    venue: 'Advances in the Language into Act Theory and Applications, Lablita Workshop: le conversazioni del GSCP',
    url: source,
  },
  {
    year: 2024, city: 'Florence', country: 'Italy', type: 'Research seminar',
    title: 'Riconoscimento automatico degli impliciti nel discorso politico',
    venue: 'LABLITA, University of Florence · 2 December', url: lab,
  },
  {
    year: 2024, city: 'Amsterdam', country: 'Netherlands', type: 'Research seminar',
    title: '“It’s finally time to move from words to actions!” Implicit content explication through LLMs.',
    venue: 'Dialogue Modelling Group, ILLC, University of Amsterdam · 28 November',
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
    period: 'February 2026–present',
    role: 'Prompt Engineer and AI Expert',
    organisation: 'FairyMinds Technologies',
    detail: 'I build Python pipelines for personalized children’s books, keeping the story and illustrations consistent from page to page. I use readability metrics and LLM judges to assess the text, then compare models and prompting strategies on quality, latency and cost.',
  },
  {
    period: 'Current',
    role: 'Research Group Member',
    organisation: 'LABLITA, University of Florence',
    detail: 'I study how language models interpret presuppositions, implicatures and irony.',
  },
  {
    period: 'April 2026–present',
    role: 'Research Fellow · Unveiling',
    organisation: 'University of Florence',
    detail: 'I use statistical models to study visual preferences for butterfly photographs.',
  },
  {period: 'January–November 2025', role: 'University Tutor', organisation: 'University of Florence'},
];

const education = [
  {period: '2026', role: 'PhD in Digital Humanities', organisation: 'University of Florence', detail: 'Defended with honors on 30 November 2026. “Linguistic Corpora and Digital Lexicographic Tools: Reasoning about Implicit Meaning in Large Language Models”.'},
  {period: '2022', role: 'MA in Logic, Philosophy and History of Science', organisation: 'University of Florence', detail: 'Graduated with honors.'},
  {period: '2019', role: 'BA in Philosophy', organisation: 'University of Florence'},
];

const visits = [
  {period: 'May–September 2025', role: 'MaiNLP Lab', organisation: 'Munich', detail: 'Research visit on automatic evaluation of implicit content explanations.'},
  {period: 'February–April 2025', role: 'Universidad Autónoma de Madrid', organisation: 'Madrid', detail: 'Guest PhD student.'},
  {period: 'September 2024–January 2025', role: 'Dialogue Modelling Group, ILLC', organisation: 'Amsterdam', detail: 'I developed IMPAQTS-PID to evaluate pragmatic inference in language models, using Italian political speeches as a testbed.'},
];

function Timeline({items}) {
  return <ul className="career-timeline">
    {items.map(item => <li key={item.role + item.organisation}>
      <div className="career-period">{item.period || ''}</div>
      <div>
        <h3>{item.role}</h3>
        <p className="career-organisation">{item.organisation}</p>
        {item.detail && <p className="career-detail">{item.detail}</p>}
      </div>
    </li>)}
  </ul>;
}

export function Career() {
  return <>
    <h1>Curriculum <i>vitae</i></h1>
    <p className="career-intro">I’m a computational linguist specializing in computational pragmatics. I study how people and language models interpret implicit meaning. At FairyMinds, I develop and evaluate systems that generate stories and illustrations for children.</p>
    <div className="career-downloads" aria-label="Download a curriculum vitae">
      <div>
        <a href="./Walter-Paci-Academic-CV.pdf" download>Academic CV (PDF)</a>
        <p>Research appointments, visiting positions, publications and invited talks.</p>
      </div>
      <div>
        <a href="./Walter-Paci-Industry-Resume.pdf" download>Industry résumé (PDF)</a>
        <p>LLM evaluation, pragmatic inference and multimodal benchmarks.</p>
      </div>
    </div>
    <section className="career-section" aria-labelledby="datasets-heading">
      <h2 id="datasets-heading">Research datasets</h2>
      <p className="career-intro">I use Italian political speeches from the IMPAQTS corpus to test how models interpret language in context.</p>
      <ul className="career-timeline career-datasets">
        {researchDatasets.map(dataset => <li key={dataset.name}>
          <a className="career-period" href={dataset.url}>{dataset.name}</a>
          <p>{dataset.summary}{dataset.detail && ' ' + dataset.detail}</p>
        </li>)}
      </ul>
    </section>
    <section className="career-section" aria-labelledby="positions-heading">
      <h2 id="positions-heading">Positions</h2>
      <Timeline items={positions}/>
    </section>
    <section className="career-section" aria-labelledby="education-heading">
      <h2 id="education-heading">Education</h2>
      <Timeline items={education}/>
    </section>
    <section className="career-section" aria-labelledby="visits-heading">
      <h2 id="visits-heading">Visiting research</h2>
      <Timeline items={visits}/>
    </section>
    <p className="career-source"><a href="https://www.dottoratofilletlin.unifi.it/cmpro-v-p-319.html">University of Florence profile</a></p>
  </>;
}

export function Talks({children}) {
  return <section className="talks-page" aria-labelledby="talks-title">
    <div className="talks-heading">
      <h1 id="talks-title">Talks &amp; <i>conferences</i></h1>
      <p className="career-intro">Selected talks, posters and invited presentations on computational linguistics and artificial intelligence.</p>
    </div>
    <div className="talks-layout">
      {children}
      <div className="talks-stream">
        <ol className="talks-list">
          {talks.map((talk, index) => <li id={'talk-' + index} data-city={talk.city} key={talk.year + talk.city + index}>
            <div className="talks-meta"><span>{talk.year}</span><span>{talk.city}{talk.country && ', ' + talk.country}</span></div>
            <div>
              <p className="talks-type">{talk.type}</p>
              <h2>{talk.url && talk.url !== source ? <a href={talk.url}>{talk.title}</a> : talk.title}</h2>
              <p className="talks-venue">{talk.venue}</p>
            </div>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}
