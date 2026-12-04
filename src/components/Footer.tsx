import type { ReactNode } from 'react';
import { links } from '../lib/content/load';
import { isRepoConfigured, repoUrl, siteConfig } from '../site.config';
import styles from './Footer.module.css';
import { InstagramIcon } from './InstagramIcon';

/** Icons for known sites, matched on the link's host name. They take the link color. */
const ICONS_BY_HOST: Record<string, ReactNode> = {
  'instagram.com': <InstagramIcon className={styles.icon} />,
};

function iconFor(url: string): ReactNode {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return ICONS_BY_HOST[host] ?? null;
}

export function Footer() {
  // The links in content/links.json, then the repository.
  const row: { name: string; url: string; description?: string }[] = links.map((l) => ({
    name: l.name,
    url: l.url,
    description: l.description,
  }));
  if (isRepoConfigured()) row.push({ name: 'Source and content on GitHub', url: repoUrl() });

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p>{siteConfig.clubName}</p>
        {row.length > 0 && (
          <ul className={styles.links} aria-label="Club links">
            {row.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className={styles.link} title={l.description}>
                  {iconFor(l.url)}
                  {l.name}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  );
}
