import {Theme} from '@astryxdesign/core/theme';
import {Link as AstryxLink} from '@astryxdesign/core/Link';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {themes} from './astryx-themes.js';
import './style.css';
import './dark.css';
import './news.css';
import './chapters.css';
import './contact.css';
import {Library, TalkMap} from './library.jsx';
import {Career, Talks} from './career.jsx';
import {PrintCV, PrintIndustry} from './cv-print.jsx';
import {publications} from './publications.mjs';
import {news} from './news.mjs';
import archive from '../../../_includes/news-box.html';
import archiveIt from './news-it.html';

const site = 'https://walterpaci.github.io';
const mail = 'mailto:walter.paci@unifi.it';
const university = 'https://www.unifi.it/en';
const fairy = 'https://fairyminds.it/';
const work = [
  {
    title: 'They want to pretend not to understand: The Limits of Current LLMs in Interpreting Implicit Content of Political Discourse', type: 'Research', source: 'Findings of the Association for Computational Linguistics: ACL 2025',
    text: 'With Alessandro Panunzi and Sandro Pezzelle, I investigate how large language models interpret implicit content in real-life political discourse, highlighting limitations in their pragmatic understanding.',
    url: 'https://aclanthology.org/2025.findings-acl.804.pdf',
  },
  {
    title: 'AI-powered creative workflows', type: 'Industry', source: 'FairyMinds · 2026',
    text: 'As an AI Expert at FairyMinds, I work on creative workflows that combine generative models, prompt engineering and image processing.',
    url: fairy,
  },
  {
    title: 'Teaching LLMs to unveil tendentious implicit contents of Italian political communication', type: 'Research', source: 'Proceedings of the Workshop on Cognitive Modeling and Computational Linguistics (CMCL), LREC2026',
    text: 'With Lorenzo Gregori and Alessandro Panunzi, I evaluate instruction-tuned Llama 3.1 and Qwen 2.5 models on the IMPAQTS-PID benchmark for implicit content interpretation.',
    url: 'https://lrec-conf.org/proceedings/lrec2026/workshops/cmcl/2026.cmcl-1.0.pdf#page=236.06',
  },
  {
    title: 'IMPOLS at EVALITA 2026: Overview of the IMPOLS Task', type: 'Research', source: 'Proceedings of EVALITA 2026',
    text: 'With Lorenzo Gregori and Valentina Saccone, I present the IMPOLS shared task on detecting and classifying implicit, potentially manipulative content in Italian political speech.',
    url: site + '/assets/pdf/1_IMPOLS_at_EVALITA_2026_Overv.pdf',
  },
  {
    title: 'Exploiting ChatGPT to simplify Italian bureaucratic and professional texts', type: 'Research', source: 'AI-Linguistica. Linguistic Studies on AI-Generated Texts and Discourses · 2025',
    text: 'With Lorenzo Gregori, Giovanni Acerboni, Alessandro Panunzi and Maria Roberta Perugini, I examine the use of ChatGPT to simplify complex administrative and legal Italian texts.',
    url: 'https://ai-ling.publia.org/ai_ling/article/view/13/12',
  },
];

function Link({href, children}) {
  return <AstryxLink href={href} type="inherit" color="inherit">{children}</AstryxLink>;
}

function Arrow({down = false}) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
    strokeWidth="1.7" aria-hidden="true">
    <path d={down ? 'M12 3v18m-8-8 8 8 8-8' : 'M4 20 20 4M5 4h15v15'}/>
  </svg>;
}

const darkPages = {Eco: 'eco', Ombra: 'ombra', Indice: 'indice'};
const originalPages = {Rivista: 'index', Atlante: 'atlante', Studio: 'studio'};

function Mark({design}) {
  if (design === 'eco') {
    return <svg className="signal" viewBox="0 0 42 32" stroke="currentColor"
      strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M3 14v4 M9 9v14 M15 3v26 M21 12v8 M27 6v20 M33 10v12 M39 14v4"/>
    </svg>;
  }
  if (design === 'indice') return <svg className="press" aria-hidden="true" viewBox="0 0 40 40">
    {[0, 30, 60, 90, 120, 150].map(angle =>
      <rect x="17" y="0" width="6" height="40" transform={'rotate(' + angle + ' 20 20)'} fill="currentColor" key={angle}/>)}
  </svg>;
  if (design === 'ombra') return <>W<span className="initials">.P.</span>
    <span className="byline" aria-hidden="true">{'alter Paci'.split('').map((letter, index) =>
      <span key={index} style={{'--letter': index}}>{letter}</span>)}</span>
  </>;
  return design === 'rivista' ? <b>wp</b> : design === 'atlante' ? 'WP' : 'Walter Paci';
}

function Languages({page, it}) {
  const file = (page || 'ombra') + '.html';
  return <div className="languages" role="group" aria-label={it ? 'Lingua' : 'Language'}>
    {it ? <a href={'../' + file} hrefLang="en" lang="en" aria-label="English">EN</a> : <span aria-current="true">EN</span>}
    <span aria-hidden="true">/</span>
    {it ? <span aria-current="true">IT</span> : <a href={'./it/' + file} hrefLang="it" lang="it" aria-label="Italiano">IT</a>}
  </div>;
}

function Masthead({design, page, it}) {
  return <header className="wrap">
    <a className="mark" href={page ? 'ombra.html#profile' : '#profile'}
      aria-label="Walter Paci, home" title="Home">
      <Mark design={design}/>
    </a>
    <nav aria-label={it ? 'Navigazione principale' : 'Main'}>
      {design === 'ombra' ? <>
        <a href="news.html" aria-current={page === 'news' ? 'page' : undefined}>News</a>
        <a href="publications.html" aria-current={page === 'publications' ? 'page' : undefined}>{it ? 'Pubblicazioni' : 'Publications'}</a>
        <a href="talks.html" aria-current={page === 'talks' ? 'page' : undefined}>{it ? 'Interventi' : 'Talks'}</a>
        <a href="cv.html" aria-current={page === 'cv' ? 'page' : undefined}>CV</a>
        <Link href={page ? 'ombra.html#contact' : '#contact'}>{it ? 'Contatti' : 'Contact'}</Link>
      </> : <>
        <Link href="#work">Work</Link>
        <Link href={site + '/publications/'}>Publications</Link>
        <Link href={site + '/CV/'}>CV</Link>
        <Link href={mail}>Contact <Arrow/></Link>
      </>}
    </nav>
    {design === 'ombra' && <div className="preferences">
      <Languages page={page} it={it}/>
      <button id="mode-toggle" type="button" hidden aria-label={it ? 'Passa al tema chiaro' : 'Switch to light mode'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round" width="21" height="21" aria-hidden="true">
        <g className="sun">
          <circle cx="12" cy="12" r="4.25"/>
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
        </g>
        <path className="moon" d="M20.5 14.6A9 9 0 0 1 9.4 3.5a9 9 0 1 0 11.1 11.1Z"/>
      </svg>
      </button>
    </div>}
  </header>;
}

function Bio({it}) {
  if (it) return <p className="bio">Creo dataset per capire come i modelli linguistici interpretano i contenuti impliciti, soprattutto quelli usati per manipolare chi ascolta. Sono borsista di ricerca <Link href="https://www.unifi.it/">all’Università di Firenze</Link>. Per <Link href={fairy}>FairyMinds</Link> sviluppo e valuto sistemi di IA che scrivono e illustrano libri personalizzati per bambini.</p>;
  return <p className="bio">I build datasets to test how language models interpret implicit meaning, especially when speakers use it to manipulate their audience. I’m a research fellow at the <Link href={university}>University of Florence</Link>. At <Link href={fairy}>FairyMinds</Link>, I develop and evaluate AI tools for writing and illustrating personalized children’s books.</p>;
}

function News() {
  return <aside className="news">
    <time dateTime="2026-11-30">30 November 2026</time>
    <p>I defended my PhD thesis in Digital Humanities at the University of Florence and graduated with honors.</p>
  </aside>;
}

function NewsBoard({it}) {
  const monthYear = new Intl.DateTimeFormat(it ? 'it' : 'en', {month: 'long', year: 'numeric', timeZone: 'UTC'});
  return <section className="news-board" id="news" aria-labelledby="news-heading">
    <h2 id="news-heading">News</h2>
    <div className="news-board-track" id="news-updates" role="region" aria-roledescription={it ? 'carosello' : 'carousel'}
      aria-label={it ? 'Ultime notizie' : 'News updates'} aria-keyshortcuts="ArrowLeft ArrowRight" tabIndex="0">
      {news.map(item => <div className="news-board-entry" key={item.date}>
        <time dateTime={item.date}>{monthYear.format(new Date(item.date)).replace(/^./, c => c.toUpperCase())}</time>
        <p>{it ? item.summaryIt : item.summary}</p>
      </div>)}
      <div className="news-board-entry news-invitation">
        <p>{it ? 'Trovi tutti gli aggiornamenti nell’' : 'Explore the full updates and earlier stories in the '}<a href="news.html" draggable="false">{it ? 'archivio delle news' : 'news archive'}</a>.</p>
      </div>
    </div>
    <span className="news-announcement" role="status" aria-atomic="true"/>
  </section>;
}

// Trusted, repository-owned HTML. The static preview runs without Jekyll's emoji plugin.
function NewsArchive({it}) {
  const emoji = {
    austria: '🇦🇹', de: '🇩🇪', es: '🇪🇸', it: '🇮🇹', malta: '🇲🇹', netherlands: '🇳🇱',
    dragon: '🐉', microphone: '🎤', rocket: '🚀', seedling: '🌱', smile: '😄', tada: '🎉', tropical_drink: '🍹',
  };
  const html = (it ? archiveIt : archive).replace('<h2>News</h2>', it ? '<h1>Archivio <i>news</i></h1>' : '<h1>News <i>archive</i></h1>')
    .replace(/:([a-z_]+):/g, (original, name) => emoji[name] ?? original);
  return <div className="news-archive" dangerouslySetInnerHTML={{__html: html}}/>;
}

function Rivista() {
  return <><Masthead design="rivista"/>
    <main className="wrap">
      <section className="editorial">
        <div>
          <h1>Walter <i>Paci</i></h1>
          <p className="role">Computational linguist</p>
          <Bio/>
          <Link href="#work">Selected work <Arrow down/></Link>
        </div>
        <figure>
          <img width="970" height="1212" src="portrait.webp" alt="Walter Paci"/>
          <figcaption>Florence, Italy</figcaption>
        </figure>
      </section>
      <News/>
      <Work design="rivista"/>
    </main>
  </>;
}

function Atlante() {
  return <><Masthead design="atlante"/>
    <main className="wrap">
      <section className="index-intro">
        <h1>Walter Paci</h1>
        <img src="original.webp" width="970" height="1455" alt="Walter Paci"/>
        <p className="role">Computational linguist<br/>Florence, Italy</p>
        <Bio/>
      </section>
      <Work design="atlante"/>
      <News/>
    </main>
  </>;
}

function Studio() {
  return <>
    <div className="cover">
      <Masthead design="studio"/>
      <section className="wrap">
        <h1>Walter<br/><i>Paci</i></h1>
        <p className="role">Computational linguist<br/>in Florence, Italy</p>
        <Link href="#work">Explore my work <Arrow down/></Link>
      </section>
    </div>
    <main className="wrap">
      <section className="about">
        <img src="portrait.webp" alt="Walter Paci" width="970" height="1212"/>
        <div><Bio/></div>
      </section>
      <Work design="studio"/>
      <News/>
    </main>
  </>;
}

function Eco() {
  return <><Masthead design="eco"/>
    <main>
      <section className="resonance">
        <h1>Walter Paci</h1>
        <p>Computational linguist</p>
        <img src="eco.svg" alt="" width="1600" height="300"/>
      </section>
      <div className="wrap">
        <div className="research-note">
          <Bio/>
          <Link href="#work">Selected work <Arrow down/></Link>
        </div>
        <Work design="eco"/>
        <News/>
      </div>
    </main>
  </>;
}

function Ombra({it}) {
  const assets = it ? '../' : '';
  return <><Masthead design="ombra" it={it}/>
    <main className="wrap">
      <div className="story">
        <section className="intro">
          <div className="chiaroscuro">
            <h1>Walter <i>Paci</i></h1>
            <img src={assets + 'ombra.webp'} className="night-photo" width="1122" height="1402" alt="Walter Paci"/>
            <img src={assets + 'ombra-light.webp'} className="day-photo" width="1122" height="1402" alt="Walter Paci"/>
            <div>
              <p className="role">{it ? 'Linguista computazionale a Firenze' : 'Computational linguist in Florence'}</p>
              <div className="bio-opening">
                {it ? <>
                  <p>— <em>Quando</em> l’IA scriverà meglio di noi?</p>
                  <p>— Hai saltato il <em>«se»</em>.</p>
                </> : <>
                  <p>— <em>When</em> will AI write better than us?</p>
                  <p>— You skipped the <em>“if”</em>.</p>
                </>}
              </div>
              <Bio it={it}/>
              <Link href="#work">{it ? 'Pubblicazioni scelte' : 'Selected publications'} <Arrow down/></Link>
            </div>
          </div>
          <NewsBoard it={it}/>
        </section>
        <div id="work"></div>
        <Work design="ombra" it={it}/>
        <div id="contact"></div>
        <Contact it={it}/>
      </div>
    </main>
  </>;
}

function Indice() {
  return <><Masthead design="indice"/>
    <main className="wrap">
      <section className="print-intro">
        <div>
          <h1>Walter Paci</h1>
          <p className="role">Computational linguist, Florence</p>
        </div>
        <Bio/>
      </section>
      <Work design="indice"/>
      <News/>
    </main>
  </>;
}

function Work({design, it}) {
  const publicationsOnly = design === 'ombra';
  const items = publicationsOnly ? ['pretend-not-to-understand', 'teaching-llms', 'impols-evalita', 'exploiting-chatgpt'].map(id => {
    const paper = publications.find(item => item.id === id);
    return {...paper, type: 'Research', text: it ? paper.summaryIt : paper.summary, source: paper.venue.includes(paper.year) ? paper.venue : paper.venue + ' · ' + paper.year};
  }) : work;
  const title = design === 'atlante' ? 'Project index' : 'Selected work';
  const links = <div className="more">
    <Link href={publicationsOnly ? 'publications.html' : site + '/publications/'}>{it ? 'Tutte le pubblicazioni' : 'All publications'} <Arrow/></Link>
    <Link href={publicationsOnly ? 'talks.html' : site + '/talks_and_conf/'}>{it ? 'Interventi e conferenze' : 'Talks & conferences'} <Arrow/></Link>
  </div>;
  return <section id={publicationsOnly ? 'work-panel' : 'work'} aria-labelledby="heading">
    <div className="work-head">
      <h2 id="heading">{it ? <>Pubblicazioni <i>scelte</i></> : publicationsOnly ? <>Selected <i>publications</i></> : title}</h2>
      {publicationsOnly && links}
      {!publicationsOnly && <fieldset className="filters" aria-label="Filter work">
        {['All', 'Research', 'Industry'].map(name =>
          <label key={name}>
            <input type="radio" name="work-filter" value={name} defaultChecked={name === 'All'}/>
            <span>{name}</span>
          </label>)}
      </fieldset>}
    </div>
    <ul className="projects" aria-live={publicationsOnly ? undefined : 'polite'}>
      {items.map((item, index) => <li key={item.title} data-type={item.type}>
        {design === 'indice' && index < 3 &&
          <a className="print" href={item.url} aria-label={item.title}>
            <img src="indice.webp" width="2172" height="724" alt=""/>
          </a>}
        <p className="source">{item.source}</p>
        <div>
          <h3><Link href={item.url}>{item.title}&nbsp;<Arrow/></Link></h3>
          <p>{item.text}</p>
        </div>
      </li>)}
    </ul>
    {!publicationsOnly && links}
  </section>;
}

function Contact({it}) {
  return <section id="contact-panel" aria-labelledby="contact-title">
    <h2 id="contact-title">{it ? 'Contatti' : 'Contact'}</h2>
    <div className="addresses">
      <div>
        <h3>{it ? 'Università' : 'Academia'}</h3>
        <p>{it ? 'Ricerca, didattica e collaborazioni accademiche' : 'Research, teaching and academic collaborations'}</p>
        <a href={mail}>walter.paci@unifi.it</a>
      </div>
      <div>
        <h3>{it ? 'Aziende' : 'Industry'}</h3>
        <p>{it ? 'Opportunità professionali e progetti di IA applicata' : 'Professional opportunities and applied AI projects'}</p>
        <a href="mailto:walter.paci@gmail.com">walter.paci@gmail.com</a>
      </div>
    </div>
    <div className="profiles">
      <a href="https://scholar.google.com/citations?user=LG4dTRAAAAAJ">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M0 9 12 0l12 9-4.1 3.2a8.6 8.6 0 0 0-15.8 0Z"/>
          <circle cx="12" cy="16" r="7"/>
        </svg>Google Scholar
      </a>
      <a href="https://github.com/walterpaci">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M12 .7a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.2.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .4.2.7.8.6A11.5 11.5 0 0 0 12 .7Z"/>
        </svg>GitHub
      </a>
      <a href="https://www.linkedin.com/in/walter-paci">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path fillRule="evenodd" d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2ZM4.4 9.2v10.5h3.3V9.2ZM6 4a1.9 1.9 0 1 0 .01 0Zm4 5.2v10.5h3.3v-5.3c0-3.3 3.9-3.6 3.9 0v5.3h3.2v-6.2c0-5.2-5-5.6-7.2-2.9V9.2Z"/>
        </svg>LinkedIn
      </a>
    </div>
  </section>;
}

function Footer({design, dark}) {
  return <footer className="wrap" id="contact">
    <div className="contacts">
      <Link href={mail}>walter.paci@unifi.it</Link>
      <Link href="https://github.com/walterpaci">GitHub</Link>
      <Link href="https://scholar.google.com/citations?user=LG4dTRAAAAAJ">Scholar</Link>
      <Link href="https://www.linkedin.com/in/walter-paci">LinkedIn</Link>
    </div>
    <nav aria-label="Design previews">
      <a href={dark ? 'compare.html' : 'compare.html#precedenti'} target="_top">Compare</a>
      {Object.entries(dark ? darkPages : originalPages).map(([name, page]) =>
        <a key={page} target="_top" href={page + '.html'} aria-current={name.toLowerCase() === design ? 'page' : undefined}>{name}</a>)}
    </nav>
  </footer>;
}

export function App({design, dark, page, it = false}) {
  if (design === 'print') {
    return <div id="profile"><main className="cv-print">{page === 'industry-print' ? <PrintIndustry/> : <PrintCV/>}</main></div>;
  }
  const [Page, theme] = {
    rivista: [Rivista, themes.stone],
    atlante: [Atlante, themes.neutral],
    studio: [Studio, themes.matcha],
    eco: [Eco, themes.neutral],
    ombra: [Ombra, themes.stone],
    indice: [Indice, themes.neutral],
  }[design];

  return <Theme theme={theme} mode={dark ? 'dark' : 'light'}>
    <div id="profile">
      {page ? <>
        <Masthead design="ombra" page={page} it={it}/>
        <main className="wrap archive">
          {page === 'publications' && <Library it={it}/>}
          {page === 'news' && <NewsArchive it={it}/>}
          {page === 'talks' && <Talks it={it}><TalkMap it={it}/></Talks>}
          {page === 'cv' && <Career it={it}/>}
        </main>
      </> : <Page it={it}/>}
      {design !== 'ombra' && <Footer design={design} dark={dark}/>}
    </div>
  </Theme>;
}
