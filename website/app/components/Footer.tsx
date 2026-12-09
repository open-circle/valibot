import { useRoute } from '@hamur/adapter-qwik';
import { component$ } from '@qwik.dev/core';
import { TextLink } from './TextLink';

/**
 * Footer with copyright notice and links to legal text.
 */
export const Footer = component$(() => {
  const route = useRoute();
  return (
    <footer class="flex flex-col gap-3 p-4 text-sm md:text-base lg:px-8 lg:py-6 lg:text-[17px]">
      <div class="flex justify-between">
        <div>&copy; {new Date().getFullYear()} Fabian Hiller</div>
        <nav class="flex gap-5 lg:gap-12">
          {[
            { label: 'Contact', href: '/contact/' },
            { label: 'Privacy', href: '/privacy/' },
          ].map(({ label, href }) => (
            <TextLink key={href} href={href}>
              {label}
            </TextLink>
          ))}
        </nav>
      </div>
      <p>
        This is an unofficial copy of the Valibot website, built with Hamur to
        test it. The original is{' '}
        <TextLink
          href={`https://valibot.dev${route.path}`}
          target="_blank"
          colored
          underlined
        >
          valibot.dev
        </TextLink>
        .
      </p>
    </footer>
  );
});
