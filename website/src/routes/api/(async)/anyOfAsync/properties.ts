import type { PropertyProps } from '~/components';

export const properties: Record<string, PropertyProps> = {
  TOptions: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'AnyOfOptionsContext',
      generics: [
        {
          type: 'custom',
          name: 'TInput',
        },
      ],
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
              name: 'AnyOfIssue',
              href: '../AnyOfIssue/',
              generics: [
                {
                  type: 'custom',
                  name: 'InferAnyOfIssue',
                  generics: [
                    {
                      type: 'custom',
                      name: 'TOptions',
                    },
                  ],
                },
              ],
            },
          ],
        },
        'undefined',
      ],
    },
  },
  TInput: {
    modifier: 'extends',
    type: {
      type: 'custom',
      name: 'AnyOfInput',
      generics: [{ type: 'custom', name: 'TOptions' }],
    },
    default: {
      type: 'custom',
      name: 'AnyOfInput',
      generics: [{ type: 'custom', name: 'TOptions' }],
    },
  },
  options: {
    type: {
      type: 'intersect',
      options: [
        { type: 'custom', name: 'TOptions' },
        {
          type: 'custom',
          name: 'ValidAnyOfOptions',
          generics: [
            { type: 'custom', name: 'TOptions' },
            { type: 'custom', name: 'AnyOfOptionAsync' },
          ],
        },
      ],
    },
  },
  message: {
    type: {
      type: 'custom',
      name: 'TMessage',
    },
  },
  Action: {
    type: {
      type: 'custom',
      name: 'AnyOfActionAsync',
      href: '../AnyOfActionAsync/',
      generics: [
        {
          type: 'custom',
          name: 'TOptions',
        },
        {
          type: 'custom',
          name: 'TMessage',
        },
        {
          type: 'intersect',
          options: [
            { type: 'custom', name: 'TInput' },
            {
              type: 'custom',
              name: 'InferAnyOfInput',
              generics: [{ type: 'custom', name: 'TOptions' }],
            },
          ],
        },
      ],
    },
  },
};
