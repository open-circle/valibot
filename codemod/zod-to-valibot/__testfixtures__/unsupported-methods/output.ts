import * as v from "valibot";

// Directly after the schema
const Schema1 = v.string().superRefine((value, ctx) => {});

// After a validator
const Schema2 = v.pipe(v.string(), v.minLength(5)).superRefine((value, ctx) => {});

// Followed by a supported method
const Schema3 = v.string().superRefine((value, ctx) => {}).optional();

// Nested in an object
const Schema4 = v.object({ key: v.string().superRefine((value, ctx) => {}) });

// On the error of a parse result
const result = v.safeParse(v.string(), "foo");
if (!result.success) {
  const errors = result.issues.flatten();
}

// Supported property that is called
const fnResult = v.safeParse(v.any(), () => 42);
if (fnResult.success) {
  fnResult.output();
}
