import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  EntriesInput: {
    type: {
      type: 'custom',
      name: 'Record',
      generics: [{ type: 'union', options: ['string', 'number'] }, 'unknown'],
    },
  },
};
