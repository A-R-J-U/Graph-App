import { NextResponse } from "next/server";
import {
  isValidEdge,
  buildGraph,
  buildTree,
  getDepth,
  hasCycle,
} from "@/Util/Graph";

// ─── TYPES ─────────────────────────────────────────────

type Tree = {
  [key: string]: Tree;
};

type Hierarchy =
  | {
      root: string;
      tree: Tree;
      depth: number;
      has_cycle?: false;
    }
  | {
      root: string;
      tree: {};
      has_cycle: true;
      depth?: never;
    };

// ─── API ROUTE ─────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data: string[] = body.data || [];

    const invalid_entries: string[] = [];
    const duplicate_edges: string[] = [];
    const seen = new Set<string>();

    const validEdges: [string, string][] = [];

    for (let item of data) {
      const trimmed = item?.trim();

      if (!trimmed || !isValidEdge(trimmed)) {
        invalid_entries.push(item);
        continue;
      }

      if (seen.has(trimmed)) {
        if (!duplicate_edges.includes(trimmed)) {
          duplicate_edges.push(trimmed);
        }
        continue;
      }

      seen.add(trimmed);

      const [u, v] = trimmed.split("->");
      validEdges.push([u, v]);
    }

    const { adj, indegree } = buildGraph(validEdges);

    const nodes = new Set<string>();
    validEdges.forEach(([u, v]) => {
      nodes.add(u);
      nodes.add(v);
    });

    const visited: Record<string, boolean> = {};
    const hierarchies: Hierarchy[] = [];

    let total_trees = 0;
    let total_cycles = 0;

    let largest_tree_root = "";
    let maxDepth = 0;

    for (let node of nodes) {
      if (visited[node]) continue;

      const stack: string[] = [node];
      const comp = new Set<string>();

      while (stack.length) {
        const cur = stack.pop()!;
        if (comp.has(cur)) continue;
        comp.add(cur);

        for (let nei of adj[cur] || []) stack.push(nei);

        for (let n of nodes) {
          if ((adj[n] || []).includes(cur)) stack.push(n);
        }
      }

      comp.forEach((n) => (visited[n] = true));

      let roots = [...comp].filter((n) => indegree[n] === 0);

      let root: string;
      if (roots.length === 0) {
        root = [...comp].sort()[0]; // cycle
      } else {
        root = roots.sort()[0];
      }

      const vis: Record<string, boolean> = {};
      const rec: Record<string, boolean> = {};
      let cycle = false;

      for (let n of comp) {
        if (hasCycle(n, adj, vis, rec)) {
          cycle = true;
          break;
        }
      }

      if (cycle) {
        total_cycles++;
        hierarchies.push({
          root,
          tree: {},
          has_cycle: true,
        });
      } else {
        total_trees++;

        const tree: Tree = buildTree(root, adj);
        const depth: number = getDepth(root, adj);

        if (
          depth > maxDepth ||
          (depth === maxDepth && root < largest_tree_root)
        ) {
          maxDepth = depth;
          largest_tree_root = root;
        }

        hierarchies.push({
          root,
          tree,
          depth,
        });
      }
    }

    return NextResponse.json({
      user_id: "arjun_19072004",
      email_id: "arjunkaymala@email.com",
      college_roll_number: "RA2311003040046",
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees,
        total_cycles,
        largest_tree_root,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Server error",
      },
      { status: 500 }
    );
  }
}
