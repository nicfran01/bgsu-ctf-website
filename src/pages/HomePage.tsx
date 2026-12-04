import { Link } from 'react-router';
import logo from '../assets/logo-352.png';
import { ChallengeCard } from '../components/ChallengeCard';
import cardStyles from '../components/Card.module.css';
import { EventRow } from '../components/EventRow';
import { InstagramIcon } from '../components/InstagramIcon';
import { InterestQuiz } from '../components/InterestQuiz';
import { challenges, events, links, tools } from '../lib/content/load';
import { plural } from '../lib/format';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { siteConfig } from '../site.config';
import styles from './HomePage.module.css';

// The club's Instagram link from content/links.json, if there is one.
const instagram = links.find((l) => new URL(l.url).hostname.replace(/^www\./, '') === 'instagram.com');

export function HomePage() {
  useDocumentTitle();
  const recent = challenges.slice(0, siteConfig.recentWriteupCount);
  const recentEvents = events.slice(0, siteConfig.eventCount);

  return (
    <div className="container page">
      <section className={styles.hero} aria-labelledby="home-title">
        <img src={logo} alt="BGSU CTF Club logo: an orange eagle head inside a circle, holding a small shield" width={176} height={176} className={styles.logo} />
        <div className={styles.intro}>
          <h1 id="home-title" className={styles.title}>
            {siteConfig.clubName}
          </h1>
          <p className={styles.tagline}>{siteConfig.tagline}</p>
          <nav aria-label="Sections" className={styles.links}>
            <Link to="/challenges" className="button">
              Browse challenges
            </Link>
            <Link to="/tools" className="button button-secondary">
              Tool guides
            </Link>
            <Link to="/platforms" className="button button-secondary">
              Practice platforms
            </Link>
            <Link to="/about" className="button button-secondary">
              About the club
            </Link>
          </nav>
          <p className={styles.counts}>
            {plural(challenges.length, 'write-up')} and {plural(tools.length, 'tool guide')} so far.
          </p>
        </div>
      </section>

      <section aria-labelledby="events-heading" className={styles.events}>
        <div className={`${styles.recentHeader} ${styles.eventsHeader}`}>
          <h2 id="events-heading" className={styles.sectionTitle}>
            Events
          </h2>
          {instagram && (
            <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="button button-secondary">
              <InstagramIcon size={18} />
              Follow on Instagram
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          )}
        </div>
        {recentEvents.length ? (
          <EventRow events={recentEvents} label="Recent club events" />
        ) : (
          <p className={styles.counts}>No events posted yet.</p>
        )}
      </section>

      <section aria-labelledby="quiz-heading" className={styles.quiz}>
        <h2 id="quiz-heading" className={`${styles.sectionTitle} ${styles.quizTitle}`}>
          Not sure where to start?
        </h2>
        <InterestQuiz />
      </section>

      <section aria-labelledby="recent-heading" className={styles.recent}>
        <div className={styles.recentHeader}>
          <h2 id="recent-heading" className={styles.sectionTitle}>
            Recent write-ups
          </h2>
          <Link to="/challenges">All challenges</Link>
        </div>
        {recent.length ? (
          <ul className={cardStyles.grid}>
            {recent.map((c) => (
              <li key={c.slug}>
                <ChallengeCard challenge={c} headingLevel={3} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.counts}>No write-ups yet.</p>
        )}
      </section>
    </div>
  );
}
