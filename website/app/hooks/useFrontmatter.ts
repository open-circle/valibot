import { useMarkdownPage, useRoute } from '@hamur/adapter-qwik';
import { type ReadonlySignal, useComputed$ } from '@qwik.dev/core';

export type PageFrontmatter = {
  title?: string;
  description?: string;
  source?: string;
  contributors?: string[];
  cover?: string;
  authors?: string[];
  published?: string;
};

/**
 * Returns the frontmatter of the page on screen: that of a Markdown or MDX
 * page, or the `frontmatter` meta key of a component page.
 */
export function useFrontmatter(): ReadonlySignal<PageFrontmatter> {
  const markdownPage = useMarkdownPage();
  const route = useRoute();
  return useComputed$(
    () =>
      (markdownPage.value?.frontmatter ??
        route.meta.frontmatter ??
        {}) as PageFrontmatter
  );
}
