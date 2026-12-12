import { listPosts } from '#server';
import type { Load } from 'hamur/app';

export const load = (async () => ({
  sections: await listPosts(),
})) satisfies Load;

export type BlogData = Awaited<ReturnType<typeof load>>;
