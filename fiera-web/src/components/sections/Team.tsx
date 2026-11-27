import Image from 'next/image';
import { story, team, teamPhoto } from '@/content/team';
import styles from './Team.module.css';

export default function Team() {
  return (
    <section id="equipo" className={`section ${styles.team}`} aria-labelledby="equipo-title" data-grid-intensity="0.55">
      <div className="wrap">
        <div className={styles.overview}>
          <figure className={styles.photo} data-reveal="clip">
            <div className={styles.photoInner} data-parallax-img>
              <Image
                src={teamPhoto.image}
                alt={teamPhoto.alt}
                fill
                placeholder="blur"
                sizes="(max-width: 820px) 100vw, 50vw"
                className={styles.photoImg}
              />
            </div>
            <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />
            <figcaption className={styles.caption}>
              <span>Joaco + Fede</span>
              <span>Fiera desde mayo 2026</span>
            </figcaption>
          </figure>

          <div className={styles.story}>
            <h2 id="equipo-title" className="h2" data-reveal="lines">
              Dos personas.
              <br />
              Un mismo <span className="accent">equipo.</span>
            </h2>
            <p className={styles.statement} data-reveal>
              {story.statement}
            </p>
            {story.paragraphs.map((p) => (
              <p key={p.slice(0, 20)} className={styles.paragraph} data-reveal>
                {p}
              </p>
            ))}
            <ul className={styles.values} data-reveal aria-label="Cómo trabajamos">
              {story.values.map((v) => (
                <li key={v} className="tag">
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.people}>
          {team.map((member) => (
            <article key={member.name} className={styles.person} data-reveal>
              <div className={styles.portrait}>
                <Image
                  src={member.photo}
                  alt={member.photoAlt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 640px) 100vw, (max-width: 1100px) 22vw, 260px"
                  className={styles.portraitImg}
                />
              </div>
              <div className={styles.personContent}>
                <p className={styles.role}>{member.role}</p>
                <h3 className={styles.name}>{member.name}</h3>
                <p className={styles.bio}>{member.bio}</p>
                <ul className={styles.skills} aria-label={`Lo que hace ${member.name}`}>
                  {member.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
