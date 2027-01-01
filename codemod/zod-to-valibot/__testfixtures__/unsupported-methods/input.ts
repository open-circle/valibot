import { z } from "zod";

// Directly after the schema
const Schema1 = z.string().superRefine((value, ctx) => {});

// After a validator
const Schema2 = z.string().min(5).superRefine((value, ctx) => {});

// Followed by a supported method
const Schema3 = z.string().superRefine((value, ctx) => {}).optional();

// Nested in an object
const Schema4 = z.object({ key: z.string().superRefine((value, ctx) => {}) });

// On the error of a parse result
const result = z.string().safeParse("foo");
if (!result.success) {
  const errors = result.error.flatten();
}

// Supported property that is called
const fnResult = z.any().safeParse(() => 42);
if (fnResult.success) {
  fnResult.data();
}
