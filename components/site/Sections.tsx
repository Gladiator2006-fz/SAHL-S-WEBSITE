import CopyEmail from './CopyEmail';
import Journey from './Journey';
import Proof from './Proof';
import SolarApproach from './SolarApproach';
import BuildRows from './BuildRows';
import Globe from './Globe';
import ToolGlow from './ToolGlow';
import { ShimmeringText } from '@/components/unlumen-ui/shimmering-text';
import Reveal from './Reveal';
import HeroVideo from './HeroVideo';
import { Glow, Magnetic, SplitWords, Tilt } from './fx';
import {
  CLIENT_SITES, EMAIL, EMAIL_ADDRESS, GITHUB, LINKEDIN, 
} from './content';

// the one arrow on the page: a link that opens another site
const Out = () => (
  <svg className="out" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-h">
      <HeroVideo />
      <div className="wrap hero__in">
        <p className="tag tag--glass">Final-year B.Tech in AI and ML, Bengaluru</p>
        <SplitWords as="h1" id="hero-h" trigger="door" delay={0.15} stagger={0.09}
          parts={[{ text: 'Hype fades fast.' }, { text: 'I ship what lasts.', className: 'hl hl--sun' }]} />
        <p className="hero__lead">I’m Sahl, an AI and full-stack builder. I train models that learn and wire them into real products. I turn raw ideas into fast, tactile tools people actually love to use.</p>
        <div className="actions">
          <Magnetic><a className="btn btn--dark" href={EMAIL}>Email me</a></Magnetic>
          <Magnetic><a className="btn btn--white" href="#work">See the work</a></Magnetic>
        </div>
        <Proof />
      </div>
    </section>
  );
}

function Head({ id, leg, title, hl, lede, lines }: { id: string; leg: string; title: string; hl: string; lede?: string; lines?: boolean }) {
  return (
    <div className={`head${lines ? ' head--lines' : ''}`}>
      <Reveal><p className="tag"><ShimmeringText text={leg} duration={2.4} repeatDelay={3} color="rgb(255 217 160 / 0.8)" shimmerColor="#ffffff" /></p></Reveal>
      <SplitWords as="h2" id={id} parts={[{ text: title }, { text: hl, className: 'hl' }]} />
      {lede && <Reveal delay={0.25}><p className="head__lede">{lede}</p></Reveal>}
    </div>
  );
}

export function Work() {
  return (
    <section className="leg" id="work" aria-labelledby="work-h">
      <div className="wrap panel">
        <Head id="work-h" leg="Client work" title="Two health sites," hl="still live." lede="Designed and built end to end for a polyclinic in Bengaluru and a health-tech startup." />
        <div className="sites">
          {CLIENT_SITES.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.14}><article className="site">
              <Glow className={`site__media tint-${i ? 'mint' : 'sky'}`}>
                <a className="site__link" href={s.href} target="_blank" rel="noopener" aria-label={`Open ${s.host}`}>
                  <span className="browser">
                    <span className="browser__bar" aria-hidden="true"><i /><i /><i /><span>{s.host}</span></span>
                    <img src={s.img} alt={s.alt} width={1100} height={688} loading="lazy" decoding="async" />
                  </span>
                </a>
              </Glow>
              <p className="site__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
              <h3>{s.name}</h3>
              <p>{s.what}</p>
              <ul className="chips">{s.stack.split(', ').map((t) => <li key={t}>{t}</li>)}</ul>
              <a className="more" href={s.href} target="_blank" rel="noopener">Visit {s.host}<Out /></a>
            </article></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section className="leg" id="projects" aria-labelledby="projects-h">
      <div className="wrap panel">
        <Head lines id="projects-h" leg="Selected Builds" title="What I’ve shipped." hl="Proof, not promises." lede="Custom-trained intelligence wrapped in clean interfaces. Just real models solving hard problems." />
        <BuildRows />
      </div>
    </section>
  );
}

export function JourneySection() {
  return (
    <section className="leg" id="journey" aria-labelledby="journey-h">
      <div className="wrap panel panel--code panel--journey">
        <Journey />
      </div>
    </section>
  );
}

export function Approach() {
  return (
    <section className="leg" id="approach" aria-labelledby="approach-h">
      <div className="wrap panel panel--code panel--approach">
        <SolarApproach />
      </div>
    </section>
  );
}

export function Tools() {
  return (
    <section className="leg" id="tools" aria-labelledby="tools-h">
      <div className="wrap panel">
        <Head id="tools-h" leg="Toolbox" title="What I" hl="build with." />
        <ToolGlow />
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="leg leg--last" id="contact" aria-labelledby="contact-h">
      <Reveal className="wrap">
        <Tilt className="pass" max={4}>
          <div className="pass__main">
            <p className="tag">Boarding pass, next stop</p>
            <SplitWords as="h2" id="contact-h" parts={[{ text: 'Bring the hard part.' }, { text: 'I’ll build it.', className: 'hl' }]} />
            <p className="pass__lede">Web apps, AI features, internships. I read every email.</p>
            <a className="pass__email" href={EMAIL}>{EMAIL_ADDRESS}</a>
            <div className="actions">
              <Magnetic><a className="btn btn--dark" href={EMAIL}>Email me</a></Magnetic>
              <CopyEmail className="btn btn--white" />
            </div>
            <p className="pass__links"><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn<Out /></a><a href={GITHUB} target="_blank" rel="noopener">GitHub<Out /></a></p>
          </div>
          <div className="pass__stub">
            <dl>
              <div><dt>From</dt><dd>Biology, 2021</dd></div>
              <div><dt>To</dt><dd>Your team</dd></div>
              <div><dt>Gate</dt><dd>Email</dd></div>
              <div><dt>Seat</dt><dd className="pass__where"><Globe /><span>Anywhere in the world<small>Internship or project</small></span></dd></div>
              <div><dt>LinkedIn</dt><dd><a href={LINKEDIN} target="_blank" rel="noopener">Sahl Anser<Out /></a></dd></div>
              <div><dt>GitHub</dt><dd><a href={GITHUB} target="_blank" rel="noopener">Gladiator2006-fz<Out /></a></dd></div>
            </dl>
            <span className="pass__code" aria-hidden="true" />
          </div>
        </Tilt>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__body">
        <div className="foot__cta">
          <p className="tag">Open to AI engineering roles, founding engineer positions and 0 to 1 builds</p>
          <h2>Working on something hard worth building? Let’s talk.</h2>
          <div className="actions">
            <a className="btn btn--dark" href={EMAIL}>{EMAIL_ADDRESS}</a>
            <CopyEmail className="btn btn--white" />
          </div>
        </div>
        <div className="foot__grid">
          <div>
            <p className="foot__name">Sahl Anser Masool</p>
            <p>AI engineer and full-stack developer. I build production ML systems, fast APIs, and calm interfaces from Bengaluru.</p>
            <p className="foot__meta">Bengaluru, India · www.thesahl.com</p>
          </div>
          <div>
            <p className="foot__label">Index</p>
            <ul>
              <li><a href="/#projects">Selected builds</a></li>
              <li><a href="/resume">Resume and dossier</a></li>
              <li><a href="/projects/log-anomaly-detection">Flagship case study</a></li>
            </ul>
          </div>
          <div>
            <p className="foot__label">Profiles and code</p>
            <ul>
              <li><a href={GITHUB} target="_blank" rel="noopener">GitHub, Gladiator2006-fz</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn, Sahl Anser</a></li>
            </ul>
          </div>
        </div>
        <div className="foot__in">
          <p>© 2026 Sahl Anser Masool</p>
          <p>www.thesahl.com · Bengaluru</p>
        </div>
      </div>
    </footer>
  );
}
