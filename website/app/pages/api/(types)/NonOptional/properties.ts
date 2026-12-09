import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  TValue: {
    modifier: 'extends',
    type: 'any',
  },
  NonOptional: {
    type: {
      type: 'conditional',
      conditions: [
        {
          type: {
            type: 'custom',
            name: 'TValue',
          },
          extends: 'undefined',
          true: 'never',
        },
      ],
      false: {
        type: 'custom',
        name: 'TValue',
      },
    },
  },
};
