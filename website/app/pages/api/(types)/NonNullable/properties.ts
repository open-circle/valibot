import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  TValue: {
    modifier: 'extends',
    type: 'any',
  },
  NonNullable: {
    type: {
      type: 'conditional',
      conditions: [
        {
          type: {
            type: 'custom',
            name: 'TValue',
          },
          extends: 'null',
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
