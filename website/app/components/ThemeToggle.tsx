import { NightIcon, SunIcon } from '#app/icons/index.ts';
import { useTheme, useThemeToggle } from '#app/plugin@theme.ts';
import { disableTransitions, trackEvent } from '#app/utils/index.ts';
import { $, component$, useComputed$ } from '@qwik.dev/core';
import { SystemIcon } from './SystemIcon';

interface ThemeToggleProps {
  class?: string;
}

/**
 * Button for switching the color theme. Depending on the status, a sun or
 * night icon is displayed.
 */
export const ThemeToggle = component$<ThemeToggleProps>((props) => {
  // Use theme and theme toggle
  const theme = useTheme();
  const themeToggle = useThemeToggle();

  // Compute value of next theme
  const nextTheme = useComputed$(() =>
    theme.value === 'dark' ? 'light' : 'dark'
  );

  /**
   * Handles client-side theme change actions.
   */
  const onClick = $(() => {
    disableTransitions();
    trackEvent('change_theme', { theme: nextTheme.value });
    themeToggle();
  });

  return (
    <div class={props.class}>
      <SystemIcon
        type="button"
        label={`Change theme to ${nextTheme.value}`}
        onClick$={onClick}
      >
        <SunIcon class="hidden h-full dark:block" />
        <NightIcon class="h-full dark:hidden" />
      </SystemIcon>
    </div>
  );
});
