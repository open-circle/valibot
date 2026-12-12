import { component$ } from '@qwik.dev/core';
import { Outlet } from '@hamur/adapter-qwik';

export default component$(() => (
  <main class="mdx flex w-full max-w-(--breakpoint-lg) flex-1 flex-col self-center py-12 md:py-20 lg:py-32">
    <Outlet />
  </main>
));
