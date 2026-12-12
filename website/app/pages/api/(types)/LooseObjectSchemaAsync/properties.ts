import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  TEntries: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'ObjectEntriesAsync',
      href: '../ObjectEntriesAsync/',
    },
  },
  TMessage: {
    modifier: 'extends',
    type: {
      type: 'union',
      options: [
        {
          type: 'custom',
          name: 'ErrorMessage',
          href: '../ErrorMessage/',
          generics: [
            {
              type: 'custom',
              name: 'LooseObjectIssue',
              href: '../LooseObjectIssue/',
            },
          ],
        },
        'undefined',
      ],
    },
  },
  BaseSchemaAsync: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'BaseSchemaAsync',
      href: '../BaseSchemaAsync/',
      generics: [
        {
          type: 'intersect',
          options: [
            {
              type: 'custom',
              name: 'InferObjectInput',
              href: '../InferObjectInput/',
              generics: [
                {
                  type: 'custom',
                  name: 'TEntries',
                },
              ],
            },
            {
              type: 'object',
              entries: [
                {
                  key: {
                    name: 'key',
                    type: 'string',
                  },
                  value: 'unknown',
                },
              ],
            },
          ],
        },
        {
          type: 'intersect',
          options: [
            {
              type: 'custom',
              name: 'InferObjectOutput',
              href: '../InferObjectOutput/',
              generics: [
                {
                  type: 'custom',
                  name: 'TEntries',
                },
              ],
            },
            {
              type: 'object',
              entries: [
                {
                  key: {
                    name: 'key',
                    type: 'string',
                  },
                  value: 'unknown',
                },
              ],
            },
          ],
        },
        {
          type: 'union',
          options: [
            {
              type: 'custom',
              name: 'LooseObjectIssue',
              href: '../LooseObjectIssue/',
            },
            {
              type: 'custom',
              name: 'InferObjectIssue',
              href: '../InferObjectIssue/',
              generics: [
                {
                  type: 'custom',
                  name: 'TEntries',
                },
              ],
            },
          ],
        },
      ],
    },
  },
  type: {
    type: {
      type: 'string',
      value: 'loose_object',
    },
  },
  reference: {
    type: {
      type: 'union',
      options: [
        {
          type: 'custom',
          modifier: 'typeof',
          name: 'looseObject',
          href: '../looseObject/',
        },
        {
          type: 'custom',
          modifier: 'typeof',
          name: 'looseObjectAsync',
          href: '../looseObjectAsync/',
        },
      ],
    },
  },
  expects: {
    type: {
      type: 'string',
      value: 'Object',
    },
  },
  entries: {
    type: {
      type: 'custom',
      name: 'TEntries',
    },
  },
  message: {
    type: {
      type: 'custom',
      name: 'TMessage',
    },
  },
};
