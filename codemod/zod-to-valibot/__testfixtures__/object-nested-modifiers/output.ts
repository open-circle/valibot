import * as v from "valibot";

const Schema1 = v.strictObject({nested: v.object({key: v.string()})});
const Schema2 = v.looseObject({nested: v.object({key: v.string()})});
const Schema3 = v.strictObject({list: v.array(v.object({key: v.string()}))});
const Schema4 = v.object({nested: v.strictObject({key: v.string()})});
const Schema5 = v.looseObject({nested: v.strictObject({key: v.string()})});
const Schema6 = v.optional(v.strictObject({nested: v.optional(v.object({key: v.string()}))}));
const Schema7 = v.strictObject({nested: v.object({key: v.string()})});
