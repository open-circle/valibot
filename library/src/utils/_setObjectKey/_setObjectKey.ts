/**
 * Writes a value to an own property of a newly created output object.
 *
 * Assigning to `__proto__` on a plain object can invoke an inherited setter
 * and change the object's prototype. Defining it directly preserves the
 * prototype and stores the value as an ordinary enumerable data property.
 *
 * @param object The output object.
 * @param key The property key.
 * @param value The property value.
 *
 * @internal
 */
export function _setObjectKey(
  object: Record<PropertyKey, unknown>,
  key: PropertyKey,
  value: unknown
): void {
  if (key === '__proto__') {
    Object.defineProperty(object, key, {
      value,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  } else {
    object[key] = value;
  }
}
