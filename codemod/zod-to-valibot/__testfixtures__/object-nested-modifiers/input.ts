import { z } from "zod";

const Schema1 = z.object({nested: z.object({key: z.string()})}).strict();
const Schema2 = z.object({nested: z.object({key: z.string()})}).passthrough();
const Schema3 = z.object({list: z.array(z.object({key: z.string()}))}).strict();
const Schema4 = z.object({nested: z.object({key: z.string()}).strict()});
const Schema5 = z.object({nested: z.object({key: z.string()}).strict()}).passthrough();
const Schema6 = z.object({nested: z.object({key: z.string()}).optional()}).strict().optional();
const Schema7 = z.object({nested: z.object({key: z.string()}).strip()}).strict();
