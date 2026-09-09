import type { AgentNode, FlatAgent } from "@/src/types/teamBusiness";

/**
 * Depth-first traversal that flattens the hierarchical agent tree into an
 * ordered flat array suitable for rendering.
 *
 * Only nodes with actual business (self / team / grand total > 0) are
 * included, except for the root node which is always included at level 0.
 */
export function flattenTree(
  data: AgentNode | null | undefined
): FlatAgent[] {
  if (!data) return [];

  const list: FlatAgent[] = [];

  const traverse = (node: AgentNode, level: number): void => {
    const hasBusiness =
      Number(node.self_business) > 0 ||
      Number(node.team_business) > 0 ||
      Number(node.grand_total ?? 0) > 0;

    if (hasBusiness || level === 0) {
      // Strip children from the flat record — we only need the leaf data.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { children: _children, ...rest } = node;
      list.push({ ...rest, level });
    }

    node.children?.forEach((child) => traverse(child, level + 1));
  };

  traverse(data, 0);
  return list;
}
