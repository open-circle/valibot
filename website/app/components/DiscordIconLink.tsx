import { component$ } from '@qwik.dev/core';
import { DiscordIcon } from '#app/icons/index.ts';
import { SystemIcon } from './SystemIcon';

/**
 * Discord icon pointing to our community server.
 */
export const DiscordIconLink = component$(() => (
  <SystemIcon
    label="Join our Discord server"
    type="link"
    href="https://discord.gg/w5mRTETqzv"
    target="_blank"
  >
    <DiscordIcon class="h-full" />
  </SystemIcon>
));
