// Shared between the React islands and the plain links on the page.
import { atom, map } from 'nanostores';
import type { Idea } from './pricing';

export const $idea = map<Idea>({ style: 'bg', width: 4, height: 6, placement: 'Forearm' });
export const $estimate = atom('');
export const $artist = atom('');
export const $topic = atom('');

/** Islands start from the values in the page's HTML, then catch up if a link changed them before React loaded. */
export const fromServer = { ssr: 'initial' } as const;
