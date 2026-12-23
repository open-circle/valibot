import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  ValueInput: {
    type: {
      type: 'union',
      options: [
        'string',
        'number',
        'bigint',
        'boolean',
        {
          type: 'custom',
          name: 'Date',
        },
      ],
    },
  },
};
