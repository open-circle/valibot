import {
  Credits,
  IconButton,
  PostCover,
  PostMeta,
} from '#app/components/index.ts';
import { useFrontmatter } from '#app/hooks/index.ts';
import { PenIcon } from '#app/icons/index.ts';
import { Outlet, useRoute } from '@hamur/adapter-qwik';
import { component$ } from '@qwik.dev/core';

export default component$(() => {
  // Use frontmatter and route
  const frontmatter = useFrontmatter();
  const route = useRoute();

  return (
    <main class="flex flex-1 flex-col items-center py-12 md:py-20 lg:py-28 xl:py-32">
      {/* Article */}
      <article class="flex w-full max-w-(--breakpoint-xl) flex-col gap-12 md:gap-20 lg:gap-24">
        <div class="mx-8 flex max-w-(--breakpoint-md) flex-col gap-5 md:items-center md:gap-7 md:self-center lg:mx-10 lg:gap-9">
          {/* Title */}
          <h1 class="text-2xl leading-normal font-medium text-slate-900 md:text-center md:text-3xl lg:text-4xl dark:text-slate-200">
            {frontmatter.value.title}
          </h1>

          {/* Meta */}
          <PostMeta
            variant="post"
            authors={frontmatter.value.authors!}
            published={frontmatter.value.published!}
          />
        </div>

        {/* Cover */}
        <PostCover variant="post" label={frontmatter.value.cover!} />

        {/* Content */}
        <div class="mdx flex w-full max-w-(--breakpoint-lg) flex-col lg:self-center">
          <Outlet />

          {/* Edit page buttton */}
          <IconButton
            class="mx-8 lg:mx-10"
            variant="secondary"
            type="link"
            href={`https://github.com/open-circle/valibot/blob/main/website/src/routes/blog/(posts)${route.path.slice(5)}index.mdx`}
            target="_blank"
            label="Edit page"
          >
            <PenIcon class="h-[18px]" />
          </IconButton>
        </div>
      </article>

      {/* Credits */}
      <div class="w-full max-w-(--breakpoint-lg)">
        <Credits />
      </div>
    </main>
  );
});
