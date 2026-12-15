import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  BrandName: {
    type: {
      type: 'union',
      options: ['string', 'number', 'symbol'],
    },
  },
};
