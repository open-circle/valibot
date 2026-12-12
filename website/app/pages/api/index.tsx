import { ApiList } from '#app/components/index.ts';
import { menuOf } from '#app/utils/menu.ts';
import { useHead, useRoute } from '@hamur/adapter-qwik';
import { component$, Fragment } from '@qwik.dev/core';
import type { PageMeta } from 'hamur/app';

const TITLE = 'API reference';
const DESCRIPTION =
  'This section of our website contains detailed reference documentation for working with Valibot.';

export const meta = {
  frontmatter: {
    contributors: ['fabian-hiller'],
  },
} satisfies PageMeta;

export default component$(() => {
  useHead({
    title: TITLE,
    meta: [
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
    ],
  });

  // Use menu of the route
  const route = useRoute();
  const menu = menuOf(route.path);

  return (
    <>
      <h1>API reference</h1>
      <p>
        This section of our website contains detailed reference documentation
        for working with Valibot. Please create an{' '}
        <a
          href="https://github.com/open-circle/valibot/issues/new"
          target="_blank"
          rel="noreferrer"
        >
          issue
        </a>{' '}
        if you are missing any information.
      </p>

      {menu?.items?.map(
        (item) =>
          item.items && (
            <Fragment key={item.text}>
              <h2 id={item.text.toLowerCase()}>{item.text}</h2>
              <ApiList items={item.items.map((i) => i.text)} />
            </Fragment>
          )
      )}
    </>
  );
});
