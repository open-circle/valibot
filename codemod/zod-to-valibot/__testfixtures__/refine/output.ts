import * as v from "valibot";

// Basic refine
const Schema1 = v.pipe(v.number(), v.check((val) => val < 100, "Must be less then 100"));

// Refine with string schema
const Schema2 = v.pipe(v.string(), v.check((val) => val.length > 0, "Required"));

// Refine after validator
const Schema3 = v.pipe(v.number(), v.minValue(0), v.check((val) => val % 2 === 0, "Must be even"));

// Multiple refines
const Schema4 = v.pipe(
  v.string(),
  v.check((val) => val.length > 3),
  v.check((val) => val.includes("@"))
);

// Refine with complex condition
const Schema5 = v.pipe(
  v.object({ name: v.string() }),
  v.check((data) => data.name !== "admin", "Cannot use admin")
);

// Refine on linked schema
const BaseSchema = v.string();
const RefinedSchema = v.pipe(BaseSchema, v.check((val) => val.trim().length > 0));

// Refine with path
const Schema6 = v.pipe(v.object({ password: v.string(), confirm: v.string() }), v.forward(
  v.check((data) => data.password === data.confirm, "Passwords do not match"),
  ["confirm"]
));
const Schema7 = v.pipe(
  v.object({ user: v.object({ name: v.string() }) }),
  v.forward(v.check((data) => data.user.name !== "admin"), ["user", "name"])
);
const Schema8 = v.pipe(
  v.object({ name: v.string() }),
  v.check((data) => data.name !== "admin", "Invalid")
);
const Schema9 = v.pipe(
  v.object({ name: v.string() }),
  v.check((data) => data.name !== "admin", "Invalid")
);
const Schema10 = v.pipe(
  v.object({ name: v.string() }),
  v.forward(v.check((data) => data.name !== "admin", "Invalid"), ["name"])
);
