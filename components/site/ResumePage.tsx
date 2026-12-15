'use client';

import { useState } from 'react';
import { EMAIL, EMAIL_ADDRESS, GITHUB, LINKEDIN } from './content';
import { Footer } from './Sections';
import {
  AVAILABILITY, AWARDS, CERTIFICATIONS, EDUCATION, EXPERIENCE, PHONE, RESEARCH,
  RESUME_PDF, RESUME_PROJECTS, SUMMARY, TOOLKIT,
} from './resume';

export default function ResumePage() {
  const [saved, setSaved] = useState(false);

  return (
    <div className="cv">
      <div className="cv__bar">
        <a href="/">← Back to the portfolio</a>
        <div>
          <button type="button" onClick={() => window.print()}>Print</button>
          <a
            href={RESUME_PDF}
            download="Sahl_Anser_Masool_Resume.pdf"
            onClick={() => { setSaved(true); window.setTimeout(() => setSaved(false), 2600); }}
          >
            {saved ? 'Resume downloaded' : 'Download resume (PDF)'}
          </a>
        </div>
      </div>

      <main className="wrap">
        <article className="cv__sheet">
          <header className="cv__head">
            <div>
              <p className="cv__kicker">Curriculum vitae · 2026</p>
              <h1>Sahl Anser Masool</h1>
              <p className="cv__role">AI engineer and full-stack developer · Bengaluru</p>
              <p className="cv__phone">Phone {PHONE}</p>
            </div>
            <ul className="cv__contacts">
              <li><a href={EMAIL}>{EMAIL_ADDRESS}</a></li>
              <li><a href="https://www.thesahl.com">www.thesahl.com</a></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a></li>
              <li><a href={GITHUB} target="_blank" rel="noopener">github.com/Gladiator2006-fz</a></li>
            </ul>
          </header>

          <section className="cv__block">
            <h2>01 · Professional summary</h2>
            <div>
              <p>{SUMMARY}</p>
              <p className="cv__now">{AVAILABILITY}.</p>
            </div>
          </section>

          <section className="cv__block">
            <h2>02 · Experience</h2>
            <div className="cv__stack">
              {EXPERIENCE.map((job) => (
                <article key={`${job.organization}-${job.period}`}>
                  <header>
                    <h3>{job.role}</h3>
                    <time>{job.period}</time>
                  </header>
                  <p className="cv__org" style={{ color: job.accent }}>
                    {job.organization}
                    {job.linkLabel && job.linkUrl ? <a href={job.linkUrl} target="_blank" rel="noopener"> ({job.linkLabel})</a> : null}
                  </p>
                  <ul>
                    {job.points.map((point) => <li key={point}><i style={{ background: job.accent }} />{point}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="cv__block">
            <h2>03 · Projects and research</h2>
            <div className="cv__stack">
              {RESUME_PROJECTS.map((project) => (
                <article key={project.slug} className="cv__card">
                  <header>
                    <div>
                      <h3>{project.title}</h3>
                      <p style={{ color: project.accent }}>{project.subtitle}</p>
                    </div>
                    <a className="cv__study" href={`/projects/${project.slug}`}>Case study</a>
                  </header>
                  <ul>
                    {project.points.map((point) => <li key={point}><i style={{ background: project.accent }} />{point}</li>)}
                  </ul>
                  <p className="cv__chips">{project.tech.map((item) => <span key={item}>{item}</span>)}</p>
                </article>
              ))}
              <article className="cv__card cv__card--research">
                <header>
                  <div>
                    <p className="cv__research">Research</p>
                    <h3>{RESEARCH.title}</h3>
                  </div>
                  <a className="cv__study" href={`/projects/${RESEARCH.slug}`}>Case study</a>
                </header>
                <ul>
                  {RESEARCH.points.map((point) => <li key={point}><i style={{ background: RESEARCH.accent }} />{point}</li>)}
                </ul>
                <p className="cv__chips">{RESEARCH.tech.map((item) => <span key={item}>{item}</span>)}</p>
              </article>
            </div>
          </section>

          <section className="cv__block">
            <h2>04 · Education</h2>
            <div className="cv__stack">
              {EDUCATION.map((school) => (
                <article key={school.institution}>
                  <header>
                    <h3>{school.degree}</h3>
                    <time>{school.period}</time>
                  </header>
                  <p>{school.institution}</p>
                  <p className="cv__detail">{school.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="cv__block">
            <h2>05 · Awards and certifications</h2>
            <div className="cv__split">
              <div>
                <p className="cv__sub">Awards</p>
                <ul>{AWARDS.map((item) => <li key={item}><i />{item}</li>)}</ul>
              </div>
              <div>
                <p className="cv__sub cv__sub--blue">Certifications</p>
                <ul>{CERTIFICATIONS.map((item) => <li key={item}><i />{item}</li>)}</ul>
              </div>
            </div>
          </section>

          <section className="cv__block">
            <h2>06 · Technical skills</h2>
            <div className="cv__skills">
              {TOOLKIT.map((group) => (
                <article key={group.category}>
                  <h3>{group.category}</h3>
                  <p className="cv__chips">{group.items.map((item) => <span key={item}>{item}</span>)}</p>
                </article>
              ))}
            </div>
          </section>
          <Footer />
        </article>
      </main>
    </div>
  );
}
