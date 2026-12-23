import { component$, Slot } from '@qwik.dev/core';
import { Link as RouterLink, type LinkProps } from '@hamur/adapter-qwik';

/**
 * Thin wrapper around Qwik's Link component with prefetch disabled by default.
 */
export const Link = component$<Omit<LinkProps, 'to' | 'href'> & { href: string }>(({ href, ...props }) => {
  return (
    <RouterLink {...props} to={href} prefetch={props.prefetch ?? false}>
      <Slot />
    </RouterLink>
  );
});
