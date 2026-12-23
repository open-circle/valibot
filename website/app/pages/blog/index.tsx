import { PostList } from '#app/components/index.ts';
import { listPosts } from '#server';
import { read, useData, useHead } from '@hamur/adapter-qwik';
import { component$ } from '@qwik.dev/core';
import type { PageMeta } from 'hamur/app';

const TITLE = 'Blog';
const DESCRIPTION =
  "Official announcements, project updates and insightful content directly from the Valibot core team. We're excited to share our journey with you! Let's validate together!";

export const meta = { rules: { prerender: true } } satisfies PageMeta;

export const reads = { sections: read(listPosts) };

export default component$(() => {
  useHead({
    title: TITLE,
    meta: [
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  });
  const data = useData(reads);
  return (
    <main class="flex w-full max-w-(--breakpoint-lg) flex-1 flex-col gap-12 self-center py-12 md:gap-14 md:py-14 lg:gap-16 lg:py-24 xl:py-32">
      <div class="mdx">
        <h1>Blog</h1>
        <p>
          Official announcements, project updates and insightful content
          directly from the Valibot core team. We're excited to share our
          journey with you! Let's validate together!
        </p>
      </div>
      {data.value.sections.map((section) => (
        <section key={section.heading}>
          <div class="mdx">
            <h2>{section.heading}</h2>
          </div>
          <PostList posts={section.posts} />
        </section>
      ))}
    </main>
  );
});
