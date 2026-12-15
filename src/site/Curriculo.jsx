import { useEffect } from 'react';
import { contentByLang } from '../data/content.js';
import Seal from './Seal.jsx';
import { STRINGS } from './strings.js';
import { useLang } from './prefs.js';
import './cv.css';

const CV_TEXT = {
  pt: {
    docTitle: 'Currículo de Gabryel Paiva Neves',
    role: 'Desenvolvedor de software',
    place: 'Toledo, Paraná, Brasil',
    print: 'Imprimir ou salvar PDF',
    back: 'Voltar ao site',
    about: 'Perfil',
    experience: 'Experiência',
    projects: 'Projetos selecionados',
    education: 'Formação',
    stack: 'Stack',
    skills: 'Competências',
    certifications: 'Certificações',
    portfolio: 'Portfólio',
  },
  en: {
    docTitle: 'Résumé of Gabryel Paiva Neves',
    role: 'Software developer',
    place: 'Toledo, Paraná, Brazil',
    print: 'Print or save as PDF',
    back: 'Back to the site',
    about: 'Profile',
    experience: 'Experience',
    projects: 'Selected projects',
    education: 'Education',
    stack: 'Stack',
    skills: 'Skills',
    certifications: 'Certifications',
    portfolio: 'Portfolio',
  },
};

const SITE_URL = 'portifolio-orcin-mu.vercel.app';

function formatPhone(url) {
  const digits = (url ?? '').replace(/\D/g, '');
  const match = /^55(\d{2})(\d{5})(\d{4})$/.exec(digits);
  return match ? `+55 ${match[1]} ${match[2]}-${match[3]}` : null;
}

export default function Curriculo() {
  const [lang, toggleLang] = useLang();
  const c = CV_TEXT[lang];
  const site = STRINGS[lang];
  const { bio, education, certifications, commits, projects, contact } = contentByLang[lang];
  const phone = formatPhone(contact.whatsapp);

  useEffect(() => {
    document.title = c.docTitle;
  }, [c.docTitle]);

  return (
    <div className="cv">
      <nav className="cv-bar" aria-label={c.docTitle}>
        <a href="/">{c.back}</a>
        <span className="cv-bar-gap" />
        <button type="button" onClick={toggleLang} lang={lang === 'pt' ? 'en' : 'pt'}>
          {site.switchLang}
        </button>
        <button type="button" className="cv-print" onClick={() => window.print()}>
          {c.print}
        </button>
      </nav>

      <main className="cv-sheet">
        <header className="cv-head">
          <Seal label={site.seal} className="cv-seal" />
          <div>
            <h1>Gabryel Paiva Neves</h1>
            <p className="cv-role">
              {c.role}, {c.place}
            </p>
            <ul className="cv-contact">
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              {phone ? (
                <li>
                  <a href={contact.whatsapp}>{phone}</a>
                </li>
              ) : null}
              <li>
                <a href={`https://github.com/${contact.github}`}>github.com/{contact.github}</a>
              </li>
              <li>
                <a href={`https://${SITE_URL}`}>{SITE_URL}</a>
              </li>
            </ul>
          </div>
        </header>

        <div className="cv-cols">
          <div className="cv-main">
            <section>
              <h2>{c.about}</h2>
              <p>{bio.text}</p>
            </section>

            <section>
              <h2>{c.experience}</h2>
              {commits.flatMap((job) =>
                job.roles.map((role) => (
                  <article className="cv-item" key={job.id + role.role}>
                    <h3>
                      {role.role} <span className="cv-at">{job.company}</span>
                    </h3>
                    <p className="cv-when">{role.date}</p>
                    <ul>
                      {role.additions.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </article>
                )),
              )}
            </section>

            <section>
              <h2>{c.projects}</h2>
              {projects
                .filter((project) => project.showInCv)
                .map((project) => (
                  <article className="cv-item" key={project.id}>
                    <h3>
                      {project.name} <span className="cv-at">{project.year}</span>
                    </h3>
                    <p>{project.description}</p>
                    <p className="cv-when">
                      {project.stack.join(', ')}. <a href={project.href}>{project.href.replace('https://', '')}</a>
                    </p>
                  </article>
                ))}
            </section>
          </div>

          <aside className="cv-side">
            <section>
              <h2>{c.education}</h2>
              {education.map((item) => (
                <article className="cv-item" key={item.id}>
                  <h3>{item.degree}</h3>
                  <p className="cv-when">
                    {item.institution}, {item.period}
                  </p>
                </article>
              ))}
            </section>

            <section>
              <h2>{c.stack}</h2>
              <p>{bio.stack.join(', ')}</p>
            </section>

            <section>
              <h2>{c.certifications}</h2>
              <ul className="cv-plain">
                {certifications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>{c.skills}</h2>
              <ul className="cv-plain">
                {bio.softSkills.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
