import type * as v from 'valibot';

/** Formats a validation issue for display in the locale's language. */
export type Message = (issue: v.BaseIssue<unknown>) => string;

export type MessageKey = Exclude<
  keyof typeof import('./locales/en.ts'),
  'lang' | 'schema'
>;

export interface Locale extends Record<MessageKey, Message> {
  lang: string;
  schema: Message;
}

export type Reference = Parameters<typeof v.setSpecificMessage>[0];
