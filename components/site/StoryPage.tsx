'use client';

import type { CSSProperties } from 'react';
import { Diagram, DIAGRAMS } from './ProjectDiagrams';
import { STORIES } from './stories';
import { SplitWords } from './fx';

const pad = (n: number) => String(n).padStart(2, '0');

// One build's behind-the-scenes page: the hook, the drawing of how it works, then the brief in four
// plain parts (what it is, why it matters, what was hard, where it landed), then the next build.
export default function StoryPage({ slug }: { slug: string }) {
  const i = STORIES.findIndex((s) => s.slug === slug);
  const story = STORIES[i];
  const prev = STORIES[i - 1];
  const next = STORIES[i + 1];
  const look = DIAGRAMS[story.kind];
  const tone = { '--dc': look.color, '--ds': look.soft } as CSSProperties;

  return (
    <div className="bts" style={tone}>
      <header className="bts__bar">
        <a className="bts__back" href="/#projects"><span aria-hidden="true">←</span> All projects</a>
        <p className="bts__where">Behind the scenes</p>
        <p className="bts__count"><b>{pad(i + 1)}</b> / {pad(STORIES.length)}</p>
      </header>

      <main>
        <section className="bts__hero">
          <div className="bts__intro">
            <p className="bts__status"><i />{story.status}</p>
            <SplitWords as="h1" parts={[{ text: story.name }]} stagger={0.07} delay={0.1} />
            <p className="bts__hook">{story.hook}</p>
            <ul className="bts__stack" aria-label="Built with">{story.stack.map((t) => <li key={t}>{t}</li>)}</ul>
            {story.href && <a className="bts__code" href={story.href} target="_blank" rel="noopener">Read the code on GitHub <span aria-hidden="true">↗</span></a>}
          </div>
          <figure className="bts__figure">
            <div className="bts__art"><Diagram kind={story.kind} /></div>
            <figcaption>How it works</figcaption>
          </figure>
        </section>

        <section className="bts__brief" aria-label="The brief">
          <article className="bts__row">
            <h2><span>01</span>What it is</h2>
            <p className="bts__lead">{story.what}</p>
          </article>

          <article className="bts__row">
            <h2><span>02</span>Why it matters</h2>
            <p className="bts__lead">{story.helps}</p>
          </article>

          <article className="bts__row">
            <h2><span>03</span>What was hard</h2>
            <ol className="bts__hard">
              {story.hard.map((h, k) => (
                <li key={h.title}>
                  <span className="bts__k" aria-hidden="true">{pad(k + 1)}</span>
                  <h3>{h.title}</h3>
                  <p>{h.detail}</p>
                </li>
              ))}
            </ol>
          </article>

          <article className="bts__row">
            <h2><span>04</span>Where it landed</h2>
            <div className="bts__result">
              <p>{story.result}</p>
              <p className="bts__next"><b>Next</b>{story.next}</p>
            </div>
          </article>
        </section>
      </main>

      <nav className="bts__pager" aria-label="Other builds">
        {prev ? (
          <a href={`/projects/${prev.slug}`} style={{ '--dc': DIAGRAMS[prev.kind].color } as CSSProperties}>
            <span>← Previous build</span><b>{prev.name}</b>
          </a>
        ) : <a href="/#projects"><span>← Back</span><b>All projects</b></a>}
        {next ? (
          <a href={`/projects/${next.slug}`} className="bts__pager-next" style={{ '--dc': DIAGRAMS[next.kind].color } as CSSProperties}>
            <span>Next build →</span><b>{next.name}</b>
          </a>
        ) : <a href="/#projects" className="bts__pager-next"><span>Back →</span><b>All projects</b></a>}
      </nav>
    </div>
  );
}
