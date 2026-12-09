import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  TInput: {
    modifier: 'extends',
    type: 'any',
  },
  TName: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'BrandName',
      href: '../BrandName/',
    },
  },
  name: {
    type: {
      type: 'custom',
      name: 'TName',
    },
  },
  Action: {
    type: {
      type: 'custom',
      name: 'BrandAction',
      href: '../BrandAction/',
      generics: [
        {
          type: 'custom',
          name: 'TInput',
        },
        {
          type: 'custom',
          name: 'TName',
        },
      ],
    },
  },
};
