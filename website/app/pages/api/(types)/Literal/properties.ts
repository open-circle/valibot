import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  Literal: {
    type: {
      type: 'union',
      options: ['bigint', 'boolean', 'number', 'string', 'symbol'],
    },
  },
};
