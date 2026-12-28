'use client'

import { useLandingContent } from '../LandingContentProvider'

export default function AboutSection() {
  const { about } = useLandingContent()
  return (
    <section className="home-section wrap split" id="about">
      <div>
        <h2>커뮤니티 소개</h2>
        <p className="sub">{about.body}</p>
      </div>
      <div>
        <h3>{about.heading.join(' ')}</h3>
        <dl className="values">
          {about.values.map((value, i) => (
            <div key={i}>
              <dt>{value.title}</dt>
              <dd>{value.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
