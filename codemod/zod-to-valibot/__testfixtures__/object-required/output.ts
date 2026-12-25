import * as v from "valibot";

// make all keys required
const Schema1 = v.partial(v.object({k1: v.string(), k2: v.number(), k3: v.boolean()}));
const Schema2 = v.required(Schema1);
const Schema3 = v.required(v.partial(v.object({k1: v.string(), k2: v.number(), k3: v.boolean()})));

// make none of the keys required
const Schema4 = v.partial(Schema1);
const Schema5 = v.partial(v.object({key: v.string()}));

// make some keys required
const Schema6 = v.partial(v.object({k1: v.string(), k2: v.number(), k3: v.boolean()}));
const Schema7 = v.required(Schema6, ["k1", "k3"]);
const Schema8 = v.required(
  v.partial(v.object({k1: v.string(), k2: v.number(), k3: v.boolean()})),
  ["k2"]
);

// quoted keys
const Schema9 = v.required(v.object({"first-name": v.string(), id: v.number()}), ["first-name"]);
const Schema10 = v.required(Schema1, ["k1", "k3"]);