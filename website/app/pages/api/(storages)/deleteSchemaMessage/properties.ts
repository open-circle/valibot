import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  lang: {
    type: {
      type: 'union',
      options: ['string', 'undefined'],
    },
  },
};
