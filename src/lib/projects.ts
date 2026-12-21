export type Track = 'ai' | 'software';

interface Sortable {
  track: Track;
  featured: boolean;
  order?: number;
  year: number;
  title: string;
}

// A project belongs to exactly one section: secondaryTrack is only a note.
export function groupByTrack<P extends Sortable>(projects: P[], track: Track) {
  const own = projects.filter((p) => p.track === track);
  const featured = own
    .filter((p) => p.featured)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
  const rest = own
    .filter((p) => !p.featured)
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  return { featured, rest };
}
