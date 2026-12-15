import { component$, useSignal } from '@qwik.dev/core';
import { DocSearch, Footer, Header, RoutingIndicator } from '#app/components/index.ts';
import { Outlet } from '@hamur/adapter-qwik';

export default component$(() => {
  // Use search open signal
  const searchOpen = useSignal(false);

  return (
    <>
      <RoutingIndicator />
      <Header searchOpen={searchOpen} />
      <Outlet />
      <Footer />
      <DocSearch open={searchOpen} />
    </>
  );
});
