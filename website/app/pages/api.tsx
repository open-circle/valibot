import { component$ } from '@qwik.dev/core';
import { DocsLayout } from '#app/components/index.ts';
import { Outlet } from '@hamur/adapter-qwik';

export default component$(() => (
  <DocsLayout>
    <Outlet />
  </DocsLayout>
));
