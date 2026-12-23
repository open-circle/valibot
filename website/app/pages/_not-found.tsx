import { ActionButton, ButtonGroup } from '#app/components/index.ts';
import { useHead } from '@hamur/adapter-qwik';
import { component$ } from '@qwik.dev/core';

const TITLE = 'Page not found';
const DESCRIPTION =
  "Sorry, the page you are looking for could not be found. You can write us a message if you can't find what you are looking for or return to the home page.";

export default component$(() => {
  useHead({
    title: TITLE,
    link: [{ rel: 'canonical', href: 'https://valibot.dev/404.html' }],
    meta: [
      { name: 'description', content: DESCRIPTION },
      { property: 'og:url', content: 'https://valibot.dev/404.html' },
      { property: 'og:image', content: '/og/404.html.png' },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  });
  return (
    <main class="flex w-full max-w-(--breakpoint-lg) flex-1 flex-col self-center py-12 md:py-20 lg:py-32">
      <div class="mdx">
        <h1>Page not found</h1>
        <p>
          Sorry, the page you are looking for could not be found. You can create
          an issue if you can't find what you are looking for or return to the
          home page.
        </p>
      </div>

      <ButtonGroup class="mt-10 px-8 md:mt-12 lg:mt-14 lg:px-10">
        <ActionButton
          variant="primary"
          label="Create issue"
          type="link"
          href="https://github.com/open-circle/valibot/issues/new"
          target="_blank"
        />
        <ActionButton
          variant="secondary"
          label="Home page"
          type="link"
          href="/"
        />
      </ButtonGroup>
    </main>
  );
});
