
export type AdjList = Record<string, string[]>;
export type InDegree = Record<string, number>;
export interface Tree {
  [key: string]: Tree;
}

export const isValidEdge = (str: string | undefined): boolean => {
  if (!str) return false;

  str = str.trim();

  const regex = /^[A-Z]->[A-Z]$/;
  if (!regex.test(str)) return false;

  const [p, c] = str.split("->");
  if (p === c) return false;

  return true;
};



export const buildGraph = (
  edges: [string, string][]
): { adj: AdjList; indegree: InDegree } => {
  const adj: AdjList = {};
  const indegree: InDegree = {};
  const parent: Record<string, string> = {};

  for (let [u, v] of edges) {
    if (!adj[u]) adj[u] = [];
    if (!adj[v]) adj[v] = [];

    if (parent[v]) continue;

    parent[v] = u;

    adj[u].push(v);

    indegree[v] = (indegree[v] || 0) + 1;
    if (!indegree[u]) indegree[u] = indegree[u] || 0;
  }

  return { adj, indegree };
};



export const buildTree = (node: string, adj: AdjList): Tree => {
  const res: Tree = {};
  res[node] = {};

  for (let child of adj[node] || []) {
    Object.assign(res[node], buildTree(child, adj));
  }

  return res;
};


export const getDepth = (node: string, adj: AdjList): number => {
  if (!adj[node] || adj[node].length === 0) return 1;

  let max = 0;
  for (let child of adj[node]) {
    max = Math.max(max, getDepth(child, adj));
  }

  return max + 1;
};

export const hasCycle = (
  node: string,
  adj: AdjList,
  visited: Record<string, boolean>,
  stack: Record<string, boolean>
): boolean => {
  if (!visited[node]) {
    visited[node] = true;
    stack[node] = true;

    for (let nei of adj[node] || []) {
      if (!visited[nei] && hasCycle(nei, adj, visited, stack)) return true;
      else if (stack[nei]) return true;
    }
  }

  stack[node] = false;
  return false;
};
