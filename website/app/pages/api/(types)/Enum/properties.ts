import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  Enum: {
    type: {
      type: 'object',
      entries: [
        {
          key: { name: 'key', type: 'string' },
          value: {
            type: 'union',
            options: ['string', 'number'],
          },
        },
      ],
    },
  },
};
