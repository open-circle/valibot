import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  ContentInput: {
    type: {
      type: 'union',
      options: [
        'string',
        {
          type: 'custom',
          name: 'MaybeReadonly',
          href: '../MaybeReadonly/',
          generics: [
            {
              type: 'array',
              item: 'unknown',
            },
          ],
        },
      ],
    },
  },
};
