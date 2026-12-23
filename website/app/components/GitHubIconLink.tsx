import { component$ } from '@qwik.dev/core';
import { GitHubIcon } from '#app/icons/index.ts';
import { SystemIcon } from './SystemIcon';

/**
 * GitHub icon pointing to our repository.
 */
export const GitHubIconLink = component$(() => (
  <SystemIcon
    label="Open GitHub repository"
    type="link"
    href="https://github.com/open-circle/valibot"
    target="_blank"
  >
    <GitHubIcon class="h-full" />
  </SystemIcon>
));
