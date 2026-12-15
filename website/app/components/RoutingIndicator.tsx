import { useNavigation } from '@hamur/adapter-qwik';
import { component$, useSignal, useTask$ } from '@qwik.dev/core';
import clsx from 'clsx';

type State = 'start' | 'loading' | 'end';

/**
 * Loading animation that gives visual feedback that the route is being changed.
 */
export const RoutingIndicator = component$(() => {
  // Use navigation and create state signal
  const navigation = useNavigation();
  const state = useSignal<State>('start');

  // Update state when location changes
  useTask$(({ track, cleanup }) => {
    if (track(() => navigation.state !== 'idle')) {
      state.value = 'loading';
    } else if (state.value === 'loading') {
      state.value = 'end';
      const timeout = setTimeout(() => (state.value = 'start'), 750);
      cleanup(() => {
        void (() => clearTimeout(timeout))();
      });
    }
  });

  return (
    <div
      class={clsx(
        'fixed z-50 h-0.5 w-screen origin-left bg-sky-600 md:h-[3px]',
        state.value === 'start' && 'scale-x-0',
        state.value === 'loading' && 'scale-x-75 duration-[3s] ease-linear',
        state.value === 'end' &&
          'opacity-0 [transition:scale_.5s_ease-in,opacity_.5s_linear_.25s]'
      )}
      role="status"
      aria-label={`App is ${navigation.state !== 'idle' ? '' : 'not'} navigating`}
    />
  );
});
