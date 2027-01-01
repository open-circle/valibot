import j from 'jscodeshift';
import { addToPipe } from '../../helpers';

type Args = j.CallExpression['arguments'];

/**
 * Extracts the message and path of Zod's refine options.
 *
 * @param arg The second argument of the refine method.
 *
 * @returns The message and path, or `null` if the argument is not an object or
 * contains anything else.
 */
function getRefineOptions(
  arg: Args[number] | undefined
): { message?: Args[number]; path?: Args[number] } | null {
  if (arg?.type !== 'ObjectExpression' || arg.properties.length === 0) {
    return null;
  }
  const options: { message?: Args[number]; path?: Args[number] } = {};
  for (const property of arg.properties) {
    if (property.type !== 'ObjectProperty' || property.computed) {
      return null;
    }
    const key =
      property.key.type === 'Identifier'
        ? property.key.name
        : property.key.type === 'StringLiteral'
          ? property.key.value
          : null;
    if (key !== 'message' && key !== 'path') {
      return null;
    }
    options[key] = property.value as Args[number];
  }
  return options;
}

export function transformRefine(
  valibotIdentifier: string,
  schemaExp: j.CallExpression | j.MemberExpression | j.Identifier,
  args: j.CallExpression['arguments']
) {
  // Transform Zod's refine arguments to Valibot's check arguments
  const options = getRefineOptions(args[1]);
  const checkExp = j.callExpression(
    j.memberExpression(j.identifier(valibotIdentifier), j.identifier('check')),
    options ? [args[0], ...(options.message ? [options.message] : [])] : args
  );

  // Forward the issue if a path is specified. An empty or undefined path is the
  // default and can be ignored.
  const path = options?.path;
  const hasPath =
    path &&
    !(path.type === 'ArrayExpression' && path.elements.length === 0) &&
    !(path.type === 'Identifier' && path.name === 'undefined');

  return addToPipe(
    valibotIdentifier,
    schemaExp,
    hasPath
      ? j.callExpression(
          j.memberExpression(
            j.identifier(valibotIdentifier),
            j.identifier('forward')
          ),
          [checkExp, path]
        )
      : checkExp
  );
}
