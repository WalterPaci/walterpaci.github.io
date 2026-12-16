import {Fragment} from 'react';

const profiles = {
  'Alessandro Panunzi': 'https://flore.unifi.it/cris/rp/rp17623',
  'Claudia Gigliotti': 'https://www.dottoratofilletlin.unifi.it/vp-337-claudia-gigliotti.html',
  'Giovanni Acerboni': 'https://flore.unifi.it/cris/rp/rp41520',
  'Greta Mazzaggio': 'https://sites.google.com/view/greta-mazzaggio',
  'Lorenzo Gregori': 'https://cercachi.unifi.it/p-doc2-0-0-A-2c303c2b3930-0.html',
  'Maria Roberta Perugini': 'https://www.mrperugini.it/it/chi-sono/',
  'Massimo Moneglia': 'https://cercachi.unifi.it/p-doc2-0-0-A-3f2a3c30322c2c-0.html',
  'Sandro Pezzelle': 'https://sandropezzelle.github.io/',
  'Valentina Saccone': 'https://cercachi.unifi.it/p-doc2-0-0-A-3f2c342c352f2b.html',
};

// Keep citation order and separators intact. Only talks use a localized conjunction.
export function Contributors({names, talk = false, it = false}) {
  return names.map((name, index) => {
    const last = talk && index === names.length - 1;
    const separator = last ? (it ? ' e ' : ' and ') : ', ';
    return <Fragment key={name}>
      {index > 0 && separator}
      {name === 'Walter Paci' ? <strong>{name}</strong> : profiles[name]
        ? <a className="person-link" href={profiles[name]}>{name}</a>
        : name}
    </Fragment>;
  });
}
