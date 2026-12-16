import { Fragment } from 'react';
import { publications, researchDatasets, resumePublications } from './publications.mjs';
import { talks } from './career.jsx';
import resume from './industry-resume.md';

const university = 'University of Florence';
const selectedCities = ['Munich', 'Granada', 'Madrid', 'Amsterdam', 'Campobasso', 'Pisa'];

function Entry({institution = university, place = 'Florence, Italy', sameInstitution, role, period, context, children}) {
  return <div className="cv-entry">
    {!sameInstitution && <div><h3>{institution}</h3><em>{place}</em></div>}
    <div><strong>{role}</strong><time>{period}</time></div>
    {context && <p>{context}</p>}
    {children && <ul>{children}</ul>}
  </div>;
}

function Sheet({page, total = 2, children}) {
  return <article className="cv-sheet">
    {children}
    <div className="cv-page-number">
      <span>December 2026</span><span>Walter Paci · Curriculum vitae</span><span>{page} / {total}</span>
    </div>
  </article>;
}

function Heading({title, email}) {
  return <div className="cv-heading">
    <h1>Walter <b>Paci</b></h1>
    <p>{title}</p>
    <div className="cv-contact">
      <span>Florence, Italy</span>
      <a href={'mailto:' + email}>{email}</a>
      <a href="https://walterpaci.github.io/">walterpaci.github.io</a>
      <a href="https://scholar.google.com/citations?user=LG4dTRAAAAAJ">Google Scholar</a>
      <a href="https://github.com/walterpaci">GitHub</a>
      <a href="https://www.linkedin.com/in/walter-paci">LinkedIn</a>
    </div>
  </div>;
}

function Authors({paper}) {
  return paper.authors.split(', ').map((name, index) => <Fragment key={name}>
    {index > 0 && ', '}{name === 'Walter Paci' ? <b>{name}</b> : name}{paper.equalContribution && '†'}
  </Fragment>);
}

// The editable Word version and the print view share the tech-resume Markdown source.
function ResumeSection({title, text}) {
  if (title === 'Summary') return <p>{text.split(/([\w-]+)/).map((token, index) => {
    const dataset = researchDatasets.find(item => item.name === token);
    return dataset ? <a key={index} href={dataset.url}><b>{token}</b></a> : token;
  })}</p>;
  if (title === 'Experience' || title === 'Education') {
    return text.split(/^### /m).filter(Boolean).map(block => {
      const [header, ...lines] = block.trim().split('\n');
      const fields = header.split(' | ');
      if (fields.length !== 4) throw new Error('Invalid résumé entry: ' + header);
      const [role, institution, place, period] = fields;
      if (title === 'Education') return <div key={header} className="cv-line">
        <p><b>{role}</b> · {institution}</p><time>{period}</time>
      </div>;
      const context = lines.filter(line => !line.startsWith('- ')).join(' ');
      const bullets = lines.filter(line => line.startsWith('- '));
      return <Entry key={header} role={role} institution={institution} place={place} period={period} context={context}>
        {bullets.length > 0 && bullets.map(line => <li key={line}>{line.slice(2)}</li>)}
      </Entry>;
    });
  }
  const items = text.split(/^- /m).filter(Boolean).map(item => item.trim());
  if (title === 'Skills') return <dl>{items.map(item => {
    const split = item.indexOf(': ');
    if (split < 1) throw new Error('Invalid résumé skill: ' + item);
    return <Fragment key={item}><dt>{item.slice(0, split)}</dt><dd>{item.slice(split + 2)}</dd></Fragment>;
  })}</dl>;
  if (title === 'Selected Publications') return <ol className="cv-records">
    {items.map(item => {
      const [label, finding] = item.split(/: (.*)/);
      const paper = resumePublications[label];
      if (!paper || !finding) throw new Error('Invalid résumé citation: ' + item);
      return <li key={label}>
        <h3><a href={paper.url}>{paper.title}</a></h3>
        <p><Authors paper={paper}/> · <em>{label}</em></p>
        <p>{finding}</p>
      </li>;
    })}
  </ol>;
  throw new Error('Unknown résumé section: ' + title);
}

export function PrintIndustry() {
  const [contact, ...sections] = resume.replaceAll('\r\n', '\n').trim().split(/^## /m);
  return <Sheet page={1} total={1}>
    <Heading title="AI Researcher · NLP &amp; LLM Evaluation" email={contact.split(' | ')[1]}/>
    {sections.map(section => {
      const [title, ...lines] = section.trim().split('\n');
      return <Fragment key={title}>
        <h2>{title}</h2>
        <ResumeSection title={title} text={lines.join('\n').trim()}/>
      </Fragment>;
    })}
  </Sheet>;
}

export function PrintCV() {
  return <>
    <Sheet page={1}>
      <Heading title="Computational linguist · Computational pragmatics and language model evaluation" email="walter.paci@unifi.it"/>
      <h2>Research profile</h2>
      <p>I study how people and language models interpret implicit meaning. I combine corpus annotation and human evaluation to test pragmatic inference using four datasets derived from the Italian IMPAQTS corpus.</p>
      <dl className="cv-datasets">
        {researchDatasets.map(dataset => <Fragment key={dataset.name}>
          <dt><a href={dataset.url}>{dataset.name}</a></dt><dd>{dataset.summary}</dd>
        </Fragment>)}
      </dl>

      <h2>Academic appointments</h2>
      <div className="cv-line"><p><b>LABLITA</b> · Laboratorio di Linguistica Italiana, University of Florence</p><em>Research group member</em></div>
      <Entry role="Research Fellow · Unveiling" period="Apr 2026 - present">
        <li>Study how visual preferences for European butterflies may influence conservation priorities.</li>
        <li>Fine-tune BiRefNet to separate butterflies from their backgrounds and assess segmentation quality.</li>
        <li>Fit mixed-effects models in R to estimate how species and image backgrounds influence visual preferences.</li>
      </Entry>

      <h2>Education</h2>
      <Entry role="PhD in Digital Humanities" period="Doctoral program · Nov 2022 - Oct 2025">
        <li>Defended with honors on 30 November 2026. <i>Linguistic Corpora and Digital Lexicographic Tools: Reasoning about Implicit Meaning in Large Language Models.</i></li>
      </Entry>
      <Entry sameInstitution role="MA in Logic, Philosophy and History of Science" period="2022">
        <li>Graduated with honors. <i>L’annotazione delle parti del discorso nei corpora di italiano parlato. Sviluppo di sistemi automatici con algoritmi di intelligenza artificiale.</i></li>
      </Entry>
      <Entry sameInstitution role="BA in Philosophy" period="2019">
        <li><i>Non-essere e Falsità nel Sofista di Platone.</i> A linguistic and philosophical study of non-being and falsehood in Plato’s <i>Sophist</i>.</li>
      </Entry>

      <h2>Visiting research</h2>
      <Entry institution="MaiNLP Lab, LMU Munich" place="Munich, Germany" role="Visiting PhD Researcher" period="May 2025 - Sep 2025">
        <li>Automatic evaluation of language model explanations of implicit meaning.</li>
      </Entry>
      <Entry institution="Universidad Autónoma de Madrid" place="Madrid, Spain" role="Visiting PhD Researcher" period="Feb 2025 - Apr 2025">
        <li>Comparative evaluation of how humans and language models interpret presuppositions and implicatures.</li>
      </Entry>
      <Entry institution="Dialogue Modelling Group, ILLC, University of Amsterdam" place="Amsterdam, Netherlands" role="Visiting PhD Researcher" period="Sep 2024 - Jan 2025">
        <li>Design of multiple-choice and open-ended tasks for IMPAQTS-PID using a corpus of Italian political speeches.</li>
      </Entry>

      <h2>Industry experience</h2>
      <Entry institution="FairyMinds Technologies" role="Prompt Engineer and AI Expert" period="Feb 2026 - present">
        <li>Develop Python pipelines for personalized children’s books, keeping characters consistent across illustrations.</li>
        <li>Assess text quality with readability metrics and LLM judges. Compare models on quality, latency and cost.</li>
      </Entry>

      <h2>Methods &amp; skills</h2>
      <dl>
        <dt>Computational linguistics</dt><dd>Corpus annotation, discourse analysis, formal semantics, computational pragmatics</dd>
        <dt>NLP methods</dt><dd>Benchmark design, instruction tuning, human evaluation, automatic scoring of explanations</dd>
        <dt>Programming and tools</dt><dd>Python, R, Git, Jupyter, LaTeX, Overleaf</dd>
        <dt>Libraries</dt><dd>PyTorch, Transformers, scikit-learn, spaCy, NLTK, pandas</dd>
        <dt>Languages</dt><dd>Italian (native), English (fluent)</dd>
      </dl>
    </Sheet>
    <Sheet page={2}>
      <h2>Publications</h2>
      <ol className="cv-records">
        {publications.map(paper => <li key={paper.id}>
          <div><h3><a href={paper.url}>{paper.title}</a></h3><time>{paper.year}</time></div>
          <p><Authors paper={paper}/>{paper.doi && <> · <a className="cv-doi" href={'https://doi.org/' + paper.doi}>doi:{paper.doi}</a></>}</p>
          <em>{paper.kind && paper.kind + ' · '}{paper.venue}</em>
        </li>)}
      </ol>
      <p className="cv-note">† Equal contribution.</p>
      <h2>Selected talks &amp; lectures</h2>
      <ol className="cv-records">
        {selectedCities.map(city => {
          const talk = talks.find(item => item.city === city);
          const title = talk.cvTitle ?? talk.title;
          return <li key={city}>
            <div><h3>{talk.url ? <a href={talk.url}>{title}</a> : title}</h3><time>{talk.year}</time></div>
            <p>{talk.type} · <em>{talk.venue}</em></p>
          </li>;
        })}
      </ol>
      <h2>Teaching &amp; academic service</h2>
      <div className="cv-line"><p><b>University Tutor</b> · University of Florence</p><time>Jan 2025 - Nov 2025</time></div>
      <p>Taught NLP, corpus analysis and formal semantics. Advised undergraduate and master’s students on thesis research.</p>
      <p className="cv-service"><b><a href="https://liu-dilef.github.io/IMPOLS-task/">IMPOLS · EVALITA 2026</a></b> · Co-organized the shared task on detecting and classifying implicit content in Italian political speech.</p>
      <p className="cv-service"><b><a href="https://sites.google.com/unifi.it/flui/home-page">FLUI PhD conference</a></b> · Organizing committee member for the first two editions and chair team member for the first.</p>
      <h2>Earlier experience</h2>
      <div className="cv-line"><p><b>MMAB · Montelupo Museo, Archivio e Biblioteca</b> · Librarian and Museum Operator</p><time>May 2021 - May 2022</time></div>
      <div className="cv-line"><p><b>Enfap Toscana</b> · Teacher of logic and problem solving in vocational courses</p><time>Jan 2019 - Dec 2019</time></div>
    </Sheet>
  </>;
}
