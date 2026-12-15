import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  typed: {
    type: {
      type: 'boolean',
      value: false,
    },
  },
  value: {
    type: 'unknown',
  },
  issues: {
    type: 'undefined',
  },
};
