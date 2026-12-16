import { publications } from './publications.mjs';
import { Contributors } from './contributors.jsx';
import { talks, italianCity } from './career.jsx';
import { land } from './europe.mjs';
import './library.css';

const topicsIt = {
  Pragmatics: 'Pragmatica',
  'Text simplification': 'Semplificazione del testo',
  'Corpus linguistics': 'Linguistica dei corpora',
};

function Facet({field, label, it}) {
  const values = [...new Set(publications.map(paper => paper[field]))];
  return <label>{label}
    <select name={field}>
      <option value="">{it ? (field === 'outlet' ? 'Tutte' : 'Tutti') : 'All'}</option>
      {values.map(value => <option key={value} value={value}>
        {it && field === 'topic' ? topicsIt[value] ?? value : value}
      </option>)}
    </select>
  </label>;
}

export function Library({it = false}) {
  return <div className="publications-page">
    <div className="publications-heading">
      <h1>{it ? 'Pubblicazioni' : 'Publications'}</h1>
      <form className="facets" hidden>
        <Facet field="year" label={it ? "Anno" : "Year"} it={it}/>
        <Facet field="topic" label={it ? "Ambito" : "Research area"} it={it}/>
        <Facet field="outlet" label={it ? "Sede" : "Venue"} it={it}/>
        <button type="reset">{it ? 'Azzera' : 'Reset'}</button>
      </form>
      <p className="result-count" role="status">{publications.length} {it ? 'pubblicazioni' : 'publications'}</p>
    </div>
    <ol className="papers">
      {publications.map(paper => <li key={paper.id} id={paper.id}
        data-year={paper.year} data-topic={paper.topic} data-outlet={paper.outlet}>
        <p className="paper-venue"><time>{paper.year}</time>{paper.venue}</p>
        <div>
          <h2><a href={paper.url}>{paper.title}</a></h2>
          <p className="authors"><Contributors names={paper.authors.split(', ')}/></p>
          <details>
            <summary>Abstract</summary>
            <p lang={paper.abstractLang}>{paper.abstract.split(/(https:\/\/\S+)/).map((part, i) =>
              part.startsWith('https://') ? <a key={i} href={part}>{part}</a> : part
            )}</p>
          </details>
          <div className="paper-links">
            <a href={paper.url}>{it ? 'Scheda della pubblicazione' : 'Publication record'}</a>
            {paper.pdf && <a href={paper.pdf}>PDF</a>}
            {paper.doi && <a href={'https://doi.org/' + paper.doi}>DOI</a>}
            {paper.dataset && <a href={paper.dataset}>Dataset</a>}
            {paper.code && <a href={paper.code}>{it ? 'Codice' : 'Code'}</a>}
          </div>
        </div>
      </li>)}
    </ol>
  </div>;
}

// City centers, followed by label offsets in SVG units. No remote map requests.
const locations = {
  Amsterdam: [4.90, 52.37, -12, 6],
  Munich: [11.58, 48.14, -12, 6],
  Vienna: [16.37, 48.21, 12, 4],
  Granada: [-3.60, 37.18, 12, 6],
  Madrid: [-3.70, 40.42, 12, 4],
  Florence: [11.25, 43.77, 12, -9],
  Dresden: [13.74, 51.05, 12, 4],
  Campobasso: [14.66, 41.56, -12, 8],
  'St Julian’s': [14.49, 35.92, 12, 4],
  Pisa: [10.40, 43.72, -12, 9],
};

export function TalkMap({it = false}) {
  const cities = [...new Set(talks.map(talk => talk.city))];
  return <div className="atlas">
    <svg viewBox="0 0 660 540" role="group" aria-label={it ? 'Luoghi degli interventi in Europa' : 'Presentation locations in Europe'}>
      <path className="coast" d={land}/>
      {cities.map(city => {
        const [lon,lat,dx,dy] = locations[city];
        const index = talks.findIndex(talk => talk.city === city);
        const label = it ? italianCity(city) : city;
        return <a key={city} data-city={city} href={'#talk-' + index} aria-label={(it ? 'Vai a ' : 'Go to ') + label}>
          <g transform={`translate(${(lon + 11) * 20},${(54 - lat) * 27})`}>
            <circle className="city-halo" r="13"/>
            <circle r="6"/>
            <text x={dx} y={dy} textAnchor={dx < 0 ? 'end' : 'start'}>{label}</text>
          </g>
        </a>;
      })}
    </svg>
    <small>{it ? 'Dati della mappa da ' : 'Map data from '}<a href="https://github.com/topojson/world-atlas">Natural Earth via World Atlas</a></small>
  </div>;
}
