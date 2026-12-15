import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  BaseIssue: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'BaseIssue',
      href: '../BaseIssue/',
      generics: ['unknown'],
    },
  },
  kind: {
    type: {
      type: 'string',
      value: 'schema',
    },
  },
  type: {
    type: {
      type: 'string',
      value: 'strict_object',
    },
  },
  expected: {
    type: {
      type: 'union',
      options: [
        {
          type: 'string',
          value: 'Object',
        },
        {
          type: 'template',
          parts: [
            {
              type: 'string',
              value: '"',
            },
            'string',
            {
              type: 'string',
              value: '"',
            },
          ],
        },
        {
          type: 'string',
          value: 'never',
        },
      ],
    },
  },
};
