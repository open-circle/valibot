import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  TIssue: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'BaseIssue',
      href: '../BaseIssue/',
      generics: ['unknown'],
    },
  },
  typed: {
    type: {
      type: 'boolean',
      value: false,
    },
  },
  value: {
    type: 'unknown',
  },
  issues: {
    type: {
      type: 'tuple',
      items: [
        {
          type: 'custom',
          name: 'TIssue',
        },
        {
          type: 'array',
          spread: true,
          item: {
            type: 'custom',
            name: 'TIssue',
          },
        },
      ],
    },
  },
};
