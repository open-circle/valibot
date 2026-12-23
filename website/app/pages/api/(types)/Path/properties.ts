import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  Path: {
    type: {
      type: 'array',
      modifier: 'readonly',
      item: {
        type: 'union',
        options: ['string', 'number'],
      },
    },
  },
};
