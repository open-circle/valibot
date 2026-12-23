import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  BaseTransformation: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'BaseTransformation',
      href: '../BaseTransformation/',
      generics: ['string', 'string', 'never'],
    },
  },
  type: {
    type: {
      type: 'string',
      value: 'to_upper_case',
    },
  },
  reference: {
    type: {
      type: 'custom',
      modifier: 'typeof',
      name: 'toUpperCase',
      href: '../toUpperCase/',
    },
  },
};
