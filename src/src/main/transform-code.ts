export function executeTransform(source: string, code: string): string {
  const transform = new Function(
    "source",
    `"use strict";\n${code}\n; if (typeof transform !== "function") throw new Error("Define a function named transform."); return transform(source);`,
  );
  const result: unknown = transform(JSON.parse(source));
  const ancestors = new Set<object>();

  function validate(value: unknown): void {
    if (value === null || typeof value === "string" || typeof value === "boolean") return;
    if (typeof value === "number" && Number.isFinite(value)) return;
    if (typeof value !== "object") throw new Error("The result contains a value that is not valid JSON.");
    if (ancestors.has(value)) throw new Error("The result contains a circular reference.");

    const array = Array.isArray(value);
    const prototype: unknown = Object.getPrototypeOf(value);
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) {
      throw new Error("The result contains a value that is not valid JSON.");
    }

    const descriptors = Object.getOwnPropertyDescriptors(value);
    const keys = Reflect.ownKeys(descriptors);
    if (array) {
      const length = value.length;
      if (keys.length !== length + 1) throw new Error("The result contains an invalid JSON array.");
      for (let index = 0; index < length; index++) {
        const descriptor = descriptors[String(index)];
        if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
          throw new Error("The result contains an invalid JSON array.");
        }
      }
    }

    ancestors.add(value);
    for (const key of keys) {
      if (array && key === "length") continue;
      const descriptor = descriptors[key as keyof typeof descriptors];
      if (typeof key !== "string" || !descriptor.enumerable || !("value" in descriptor)) {
        throw new Error("The result contains a value that is not valid JSON.");
      }
      validate(descriptor.value);
    }
    ancestors.delete(value);
  }

  validate(result);
  return JSON.stringify(result, null, 2);
}
