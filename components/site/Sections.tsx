import Photo, { findPhoto } from './Photo';
import JourneyMorph from './JourneyMorph';
import LivingPaint from './LivingPaint';
import Figure from './Figure';
import EmailCopy from './EmailCopy';
import { CommandButton } from './CommandHost';
import {
  BUILDS, CERTIFICATES, CHAPTERS, CLIENT_SITES, EMAIL, EMAIL_ADDRESS, GITHUB, LINKEDIN, STUDY, TOOLBOX, WINS,
} from './content';

export function Nav() {
  return (
    <header className="nav">
      <a className="skip" href="#main">Skip to content</a>
      <a className="nav__mark" href="#top" aria-label="Sahl Anser Masool, back to top">Sahl Anser</a>
      <nav aria-label="Sections" className="nav__links">
        <a href="#journey">Journey</a>
        <a href="#work">Work</a>
        <a href="#wins">Wins</a>
        <a href="#contact">Contact</a>
      </nav>
      <CommandButton />
    </header>
  );
}

// The dusk river, painted; a figure on the bank; thoughts rising out of his head as paint.
export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__scene">
        <img className="hero__art" src="/art/dusk.webp" srcSet="/art/dusk-m.webp 1200w, /art/dusk.webp 2400w" sizes="100vw" alt="" width={2400} height={1350} decoding="async" />
        <LivingPaint src="/art/dusk.webp" headSelector=".hero .figure__head" />
        <Figure />
        <div className="hero__veil" />
      </div>
      <div className="hero__copy">
        <h1 id="hero-title" className="hero__title">
          <span>From NEET</span>
          <span>to neural nets.</span>
        </h1>
        <p className="hero__lede">
          I&apos;m Sahl Anser Masool. I studied biology for NEET, then switched to AI. Now I build web apps with
          trained models inside, in the final year of a B.Tech in AI and ML.
        </p>
        <div className="hero__actions">
          <a className="btn btn--marigold" href="#work">See my work</a>
          <a className="btn btn--ghost" href={EMAIL}>Email me</a>
        </div>
      </div>
      <a className="hero__down" href="#journey">Dive into the story</a>
    </section>
  );
}

// The dive: under the surface, the molecular field changes shape as the chapters pass.
export function Journey() {
  return (
    <section className="journey" id="journey" aria-labelledby="journey-title">
      <div className="journey__stage" aria-hidden="true">
        <img className="journey__art" src="/art/deep.webp" srcSet="/art/deep-m.webp 1200w, /art/deep.webp 2400w" sizes="100vw" alt="" width={2400} height={1350} loading="lazy" decoding="async" />
        <JourneyMorph targetSelector=".chapter" />
        <div className="journey__veil" />
      </div>
      <div className="journey__inner">
        <div className="journey__head">
          <h2 id="journey-title" className="h2">How a NEET student ended up training models</h2>
          <p className="lede">Keep scrolling. The light in the water takes the shape of each chapter: a DNA helix, a cloud, a neural network, and a helix made of network nodes.</p>
        </div>
        <ol className="journey__chapters">
          {CHAPTERS.map((c) => {
            const hasPhoto = c.photo ? !!findPhoto(c.photo) : false;
            return (
              <li key={c.title} className="chapter" data-stage={c.stage}>
                <p className="chapter__when">{c.when}</p>
                <h3 className="chapter__title">{c.title}</h3>
                <p className="chapter__body">{c.body}</p>
                {hasPhoto && c.photo && <Photo name={c.photo} alt={c.photoAlt ?? ''} className="chapter__photo" />}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// The work as a small exhibition: client sites hang in frames with museum labels; the AI projects follow.
export function Work() {
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="h2">Things I&apos;ve built</h2>
      <p className="lede">Two live websites for clients in healthcare, and the AI projects I build to learn.</p>

      <div className="gallery">
        {CLIENT_SITES.map((s) => (
          <a key={s.name} className="exhibit" href={s.href} target="_blank" rel="noopener">
            <div className="exhibit__frame">
              <img src={s.img} alt={s.alt} width={1100} height={688} loading="lazy" decoding="async" />
            </div>
            <div className="exhibit__label">
              <p className="exhibit__name">{s.name}</p>
              <p className="exhibit__medium">{s.stack}</p>
              <p className="exhibit__what">{s.what}</p>
              <p className="exhibit__visit">Visit {s.host}</p>
            </div>
          </a>
        ))}
      </div>

      <h3 className="h3">AI projects</h3>
      <ul className="builds">
        {BUILDS.map((b) => (
          <li key={b.name} className="build">
            <p className="build__name">{b.name}</p>
            <div className="build__body">
              <p className="build__what">{b.what}</p>
              <p className="build__stack">{b.stack}</p>
            </div>
            <div className="build__meta">
              <span className={`build__status build__status--${b.status.toLowerCase().replace(/\s+/g, '-')}`}>{b.status}</span>
              {b.href && <a className="build__link" href={b.href} target="_blank" rel="noopener">Code on GitHub<span className="sr"> for {b.name}</span></a>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Wins() {
  const degree = STUDY[0];
  return (
    <section className="wins" id="wins" aria-labelledby="wins-title">
      <h2 id="wins-title" className="h2">Hackathons and learning</h2>
      <ul className="podium">
        {WINS.map((w) => (
          <li key={w.event} className="podium__row">
            <span className="podium__result">{w.result}</span>
            <span className="podium__event">{w.event}</span>
          </li>
        ))}
      </ul>
      <div className="study">
        <div>
          <h3 className="h3">Degree</h3>
          <p className="study__degree">{degree.what}</p>
          <p className="study__where">{degree.where}, {degree.when}</p>
        </div>
        <div>
          <h3 className="h3">Certificates</h3>
          <ul className="study__certs">
            {CERTIFICATES.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Toolbox() {
  return (
    <section className="tools" id="tools" aria-labelledby="tools-title">
      <h2 id="tools-title" className="h2">What I build with</h2>
      <div className="tools__groups">
        {TOOLBOX.map((g) => (
          <div key={g.group} className="tools__group">
            <h3 className="tools__name">{g.group}</h3>
            <ul>
              {g.tools.map((t) => (
                <li key={t.name}>
                  <span className="tools__tile"><img src={`/icons/${t.icon}.svg`} alt="" width={20} height={20} loading="lazy" /></span>
                  {t.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title" className="contact__title">Have something to build? Let&apos;s talk.</h2>
      <p className="lede">Web apps, AI features, internships. I read every email.</p>
      <div className="contact__email">
        <a href={EMAIL} className="contact__address">{EMAIL_ADDRESS}</a>
        <EmailCopy />
      </div>
      <ul className="contact__links">
        <li><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a href={GITHUB} target="_blank" rel="noopener">GitHub</a></li>
      </ul>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <p>© 2026 Sahl Anser Masool</p>
      <p>Painted in code: Next.js and hand-written WebGL</p>
      <a href="#top">Back to the surface</a>
    </footer>
  );
}
