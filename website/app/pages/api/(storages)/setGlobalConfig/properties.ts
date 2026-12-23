import type { PropertyProps } from '#app/components/index.ts';

export const properties: Record<string, PropertyProps> = {
  config: {
    type: {
      type: 'custom',
      name: 'GlobalConfig',
      href: '../GlobalConfig/',
    },
  },
};
