import { z } from "zod";

// make all keys optional
const Schema1 = z.object({k1: z.string(), k2: z.number(), k3: z.boolean()});
const Schema2 = Schema1.partial();
const Schema3 = z.object({k1: z.string(), k2: z.number(), k3: z.boolean()}).partial();

// make none of the keys optional
const Schema4 = Schema1.partial({});
const Schema5 = z.object({key: z.string()}).partial({});

// make some keys optional
const Schema6 = z.object({k1: z.string(), k2: z.number(), k3: z.boolean()});
const Schema7 = Schema6.partial({k1: true, k3: true});
const Schema8 = z.object({k1: z.string(), k2: z.number(), k3: z.boolean()}).partial({k2: true});

// quoted keys
const Schema9 = z.object({"first-name": z.string(), id: z.number()}).partial({"first-name": true});
const Schema10 = Schema1.partial({k1: true, 'k3': true});