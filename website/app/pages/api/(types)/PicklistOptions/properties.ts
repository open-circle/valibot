import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  PicklistOptions: {
    type: {
      type: 'custom',
      name: 'MaybeReadonly',
      href: '../MaybeReadonly/',
      generics: [
        {
          type: 'array',
          item: {
            type: 'union',
            options: ['string', 'number', 'bigint'],
          },
        },
      ],
    },
  },
};
