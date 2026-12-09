import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  Schema: {
    type: {
      type: 'custom',
      name: 'AnySchema',
      href: '../AnySchema/',
    },
  },
};
