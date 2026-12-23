interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/**
 * Wraps every table in a scrollable container, as Qwik City does.
 */
export function rehypeTableWrapper() {
  return function wrapTables(node: HastNode): void {
    node.children = node.children?.map((child) => {
      wrapTables(child);
      return child.tagName === 'table'
        ? {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrapper'] },
            children: [child],
          }
        : child;
    });
  };
}
