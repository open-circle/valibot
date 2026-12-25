import j from 'jscodeshift';

export function splitLastArg(
  maxArgs: number,
  args: j.CallExpression['arguments']
): {
  firstArgs: j.CallExpression['arguments'];
  lastArg: j.CallExpression['arguments'][number] | null;
} {
  let firstArgs = args;
  let lastArg: j.CallExpression['arguments'][number] | null = null;
  if (args.length === maxArgs && maxArgs > 0) {
    firstArgs = args.slice(0, args.length - 1);
    lastArg = args[args.length - 1];
  }
  return { firstArgs, lastArg };
}

const isPipeSchemaExp = (callExp: j.CallExpression) =>
  callExp.callee.type === 'MemberExpression' &&
  callExp.callee.property.type === 'Identifier' &&
  callExp.callee.property.name === 'pipe';

export function addToPipe(
  valibotIdentifier: string,
  addTo: j.CallExpression | j.MemberExpression | j.Identifier,
  add: j.CallExpression
): j.CallExpression {
  return j.callExpression(
    j.memberExpression(j.identifier(valibotIdentifier), j.identifier('pipe')),
    [
      ...(addTo.type === 'CallExpression' && isPipeSchemaExp(addTo)
        ? addTo.arguments
        : [addTo]),
      add,
    ]
  );
}

/**
 * Converts a property of a Zod key mask (e.g. `{ key: true }`) to the string
 * literal of its key.
 */
export function toValiKey(
  property: j.ObjectExpression['properties'][number]
): j.StringLiteral | null {
  if (property.type !== 'ObjectProperty') {
    return null;
  }
  return property.key.type === 'Identifier'
    ? j.stringLiteral(property.key.name)
    : property.key.type === 'StringLiteral'
      ? j.stringLiteral(property.key.value)
      : null;
}
