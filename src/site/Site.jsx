import { createContext, Fragment, useContext, useEffect, useRef } from 'react';
import { contentByLang } from '../data/content.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import Diagram, { hasDiagram } from './Diagrams.jsx';
import Sea from './Sea.jsx';
import useDiagramBuild from './useDiagramBuild.js';
import useRepoStats from './useRepoStats.js';
import { relativeTime } from './repo.js';
import { STRINGS } from './strings.js';
import { useLang } from './prefs.js';
import './site.css';

const LINKEDIN = 'https://www.linkedin.com/in/gabryel-paiva-17a21g';

// Prints dos projetos: src/assets/projetos/<id>.(webp|png|jpg). Só entram os
// que existem no build, então projeto sem print não gera requisição perdida.
const SHOTS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../assets/projetos/*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }),
  ).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]),
);

const StringsContext = createContext(STRINGS.pt);

// "Jul de 2026 — atual · Toledo, Paraná" → data sem o lugar, e o lugar à parte
function splitDate(text) {
  const parts = text.split(' · ');
  const place = parts.find((part) => part.includes(','));
  return { date: parts.filter((part) => part !== place).join(' · '), place };
}

// Título que sai da névoa letra por letra; as letras ficam agrupadas por palavra
// pra a quebra de linha nunca cortar uma palavra no meio.
function Mist({ as: Tag = 'h2', text, className, id }) {
  let i = 0;
  const words = text.split(' ');
  return (
    <Tag className={`${className} mist-text reveal`} id={id} aria-label={text}>
      {words.map((word, w) => (
        <Fragment key={`${word}-${w}`}>
          <span className="word" aria-hidden="true">
            {[...word].map((ch) => {
              const index = i++;
              return (
                <span key={index} style={{ '--i': index }}>
                  {ch}
                </span>
              );
            })}
          </span>
          {w < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}

// Linha em onda entre blocos; se desenha quando aparece.
const WAVE_PATH = Array.from({ length: 121 }, (_, n) => {
  const x = n * 10;
  return `${n ? 'L' : 'M'}${x} ${(11 + 6 * Math.sin(x / 70)).toFixed(1)}`;
}).join(' ');

function WaveRule() {
  return (
    <svg className="wave-rule reveal" viewBox="0 0 1200 22" preserveAspectRatio="none" aria-hidden="true">
      <path d={WAVE_PATH} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function ExternalLink({ href, children, className = 'u' }) {
  const t = useContext(StringsContext);
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> {t.newTab}</span>
    </a>
  );
}

// Último push e estrelas, direto da API pública do GitHub (some se falhar).
function RepoPulse({ href, lang }) {
  const t = useContext(StringsContext);
  const stats = useRepoStats(href);
  if (!stats) return null;
  const stars = stats.stars > 0 ? ` ${stats.stars} ${stats.stars === 1 ? t.star : t.stars}.` : '';
  return (
    <p className="pulse">
      {t.lastPush} {relativeTime(stats.pushedAt, lang)}.{stars}
    </p>
  );
}

function ProjectMedia({ project, lang }) {
  const shot = SHOTS[project.id];
  if (shot) return <img className="shot" src={shot} alt="" loading="lazy" decoding="async" />;
  if (hasDiagram(project.id)) return <Diagram id={project.id} lang={lang} />;
  return null;
}

// Ao rolar, o que ainda está abaixo da tela entra subindo. Só esconde o que o
// script marcou, então sem script (ou com menos movimento) tudo aparece normal.
function useReveal(rootRef, lang) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    root.querySelectorAll('.reveal:not(.is-in)').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add('will-reveal');
        io.observe(el);
      } else if (el.classList.contains('will-reveal')) {
        el.classList.add('is-in'); // trocou de idioma com ele já na tela: só mostra
      }
    });
    return () => io.disconnect();
  }, [rootRef, lang]);
}

export default function Site() {
  const [lang, toggleLang] = useLang();
  const t = STRINGS[lang];
  const { education, certifications, commits, projects, contact } = contentByLang[lang];
  const rootRef = useRef(null);
  useReveal(rootRef, lang);
  useDiagramBuild(rootRef, lang);

  useEffect(() => {
    document.title = t.title;
  }, [t.title]);

  const featured = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);
  const github = `https://github.com/${contact.github}`;

  return (
    <StringsContext.Provider value={t}>
      <div className="site" ref={rootRef}>
        <Sea />
        <a className="skip" href="#projetos">
          {t.skip}
        </a>

        <header className="hero">
          <div className="topbar">
            <button type="button" onClick={toggleLang} lang={lang === 'pt' ? 'en' : 'pt-BR'}>
              {t.switchLang}
            </button>
          </div>
          <div className="wrap">
            <Mist as="h1" className="name" text={contact.name} />
            <p className="intro">{t.lede}</p>
            <ul className="links hero-links">
              <li>
                <ExternalLink href={github}>{t.links.github}</ExternalLink>
              </li>
              <li>
                <a className="u" href="/#cv">
                  {t.links.cv}
                </a>
              </li>
              <li>
                <ExternalLink href={contact.whatsapp}>{t.links.whatsapp}</ExternalLink>
              </li>
            </ul>
          </div>
          <span className="next" aria-hidden="true">
            {t.hint}
          </span>
        </header>

        <main>
          <ErrorBoundary>
            <section id="projetos" className="block wrap" aria-labelledby="h-proj">
              <Mist className="block-title" text={t.featured} id="h-proj" />
              <p className="block-lede reveal" style={{ '--d': '150ms' }}>
                {t.featuredLede}
              </p>
              {featured.map((project, i) => (
                <Fragment key={project.id}>
                  {i > 0 ? <WaveRule /> : null}
                  <article className="case">
                    <div className="case-media reveal">
                      <ProjectMedia project={project} lang={lang} />
                    </div>
                    <div>
                      <p className="case-meta reveal" style={{ '--d': '100ms' }}>
                        <span>{t.drives[project.drive]}</span>
                        <span>{project.year}</span>
                        <span>{project.status}</span>
                      </p>
                      <h3 className="big-name reveal" style={{ '--d': '180ms' }}>
                        {project.name}
                      </h3>
                      <p className="case-desc reveal" style={{ '--d': '260ms' }}>
                        {project.description}
                      </p>
                      <div className="reveal" style={{ '--d': '340ms' }}>
                        {project.highlights.length > 0 ? (
                          <>
                            <h4 className="label">{t.whatIDid}</h4>
                            <ul className="points">
                              {project.highlights.map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ul>
                          </>
                        ) : null}
                        <p className="stack">{project.stack.join(', ')}</p>
                        <RepoPulse href={project.href} lang={lang} />
                        <p className="case-links">
                          <ExternalLink href={project.href}>{t.code}</ExternalLink>
                          {project.demo ? <ExternalLink href={project.demo}>{t.demo}</ExternalLink> : null}
                        </p>
                      </div>
                    </div>
                  </article>
                </Fragment>
              ))}

              {others.length > 0 ? (
                <>
                  <Mist as="h3" className="sub-title" text={t.more} />
                  <ul className="more">
                    {others.map((project, i) => (
                      <li className="reveal" style={{ '--d': `${i * 70}ms` }} key={project.id}>
                        <span className="more-name">
                          <ExternalLink href={project.href}>{project.name}</ExternalLink>
                        </span>
                        <span className="more-desc">{project.description}</span>
                        <span className="more-stack">{project.stack.join(', ')}</span>
                        <span className="more-year">{project.year}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>

            <section className="block wrap" aria-labelledby="h-exp">
              <Mist className="block-title" text={t.experience} id="h-exp" />
              {commits.map((job, i) => {
                const roles = job.roles.map((role) => ({ ...role, ...splitDate(role.date) }));
                return (
                  <Fragment key={job.id}>
                    {i > 0 ? <WaveRule /> : null}
                    <article className="job">
                      <div className="reveal">
                        <h3 className="big-name">{job.company}</h3>
                        {roles[0]?.place ? <p className="job-place">{roles[0].place}</p> : null}
                        {job.tag ? <span className="job-now">{job.tag.toLowerCase()}</span> : null}
                      </div>
                      <ol className="roles reveal" style={{ '--d': '150ms' }}>
                        {roles.map((role) => (
                          <li key={role.role + role.date}>
                            <p className="role-date">{role.date}</p>
                            <h4 className="role-name">{role.role}</h4>
                            {role.additions.length > 0 ? (
                              <ul className="points">
                                {role.additions.map((line) => (
                                  <li key={line}>{line}</li>
                                ))}
                              </ul>
                            ) : null}
                            {role.stack.length > 0 ? <p className="stack">{role.stack.join(', ')}</p> : null}
                          </li>
                        ))}
                      </ol>
                    </article>
                  </Fragment>
                );
              })}
            </section>

            <section className="block wrap" aria-labelledby="h-edu">
              <Mist className="block-title" text={t.education} id="h-edu" />
              <div className="edu">
                <div>
                  {education.map((item, i) => (
                    <div className="edu-item reveal" style={{ '--d': `${i * 120}ms` }} key={item.id}>
                      <h3 className="edu-degree">{item.degree}</h3>
                      <p className="edu-meta">
                        {item.institution} · {item.period}
                      </p>
                      <p className="edu-desc">{item.description}</p>
                    </div>
                  ))}
                </div>
                <div className="reveal" style={{ '--d': '200ms' }}>
                  <h3 className="label">{t.certifications}</h3>
                  <ul className="certs">
                    {certifications.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="contact wrap" aria-labelledby="h-contact">
              <Mist className="contact-title" text={t.contact} id="h-contact" />
              <p className="contact-lede reveal" style={{ '--d': '200ms' }}>
                {t.contactText}
              </p>
              <a className="contact-mail u reveal" style={{ '--d': '300ms' }} href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              <ul className="links reveal" style={{ '--d': '400ms' }}>
                <li>
                  <ExternalLink href={contact.whatsapp}>{t.links.whatsapp}</ExternalLink>
                </li>
                <li>
                  <ExternalLink href={LINKEDIN}>{t.links.linkedin}</ExternalLink>
                </li>
                <li>
                  <ExternalLink href={github}>{t.links.github}</ExternalLink>
                </li>
                <li>
                  <a className="u" href="/#cv">
                    {t.links.cv}
                  </a>
                </li>
              </ul>
              <footer className="foot">
                <span>
                  © {new Date().getFullYear()} {contact.name}
                </span>
                <a
                  href="#top"
                  onClick={(event) => {
                    event.preventDefault();
                    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
                  }}
                >
                  {t.top}
                </a>
              </footer>
            </section>
          </ErrorBoundary>
        </main>
      </div>
    </StringsContext.Provider>
  );
}
