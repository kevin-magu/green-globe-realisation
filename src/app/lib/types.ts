import type { Doc } from './content';

export interface Photo { src: string; alt: string }
export interface Stat { value: string; label: string }

export interface Programme {
  slug: string; legacyId: number | null; name: string; tagline: string; body: string; objectives: string[];
  image: string | null; imageAlt: string;
}

export type ProjectStatus = 'planned' | 'ongoing' | 'complete';
export const PROJECT_STATUS: Record<ProjectStatus, string> = { planned: 'Planned', ongoing: 'Under way', complete: 'Complete' };

export interface Project {
  slug: string; legacyId: number | null; programme: string; title: string; status: ProjectStatus; location: string;
  summary: string; body: string; stats: Stat[]; images: Photo[]; featured: boolean;
}

export type PostKind = 'story' | 'news';
export interface Post {
  kind: PostKind; slug: string; legacyId: number | null; programme: string | null; title: string; dek: string;
  location: string; body: Doc; cover: Photo | null; gallery: Photo[]; publishedAt: string;
}

export interface Person {
  slug: string; name: string; role: string; bio: string; photo: string | null; linkedin: string; twitter: string;
}
