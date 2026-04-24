"use client";
 
import { useState } from "react";
 
type Tree = {
  [key: string]: Tree;
};
 
type Hierarchy = {
  root: string;
  tree: Tree;
  depth?: number;
  has_cycle?: boolean;
};
 
type ApiResponse = {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  hierarchies: Hierarchy[];
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: {
    total_trees: number;
    total_cycles: number;
    largest_tree_root: string;
  };
};
 
function TreeNode({ data, depth = 0 }: { data: Tree; depth?: number }) {
  const keys = Object.keys(data);
  if (keys.length === 0) return null;
  return (
    <ul className="ml-4 border-l border-gray-700 pl-3 space-y-1">
      {keys.map((key) => (
        <li key={key}>
          <span className="text-blue-400 font-mono text-xs">{key}</span>
          <TreeNode data={data[key]} depth={depth + 1} />
        </li>
      ))}
    </ul>
  );
}
 
export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
 
  const handleSubmit = async () => {
    setError(null);
    setResult(null);
 
    const data = input
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
 
    if (data.length === 0) return;
 
    setLoading(true);
 
    try {
      const res = await fetch("/api/bfhl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
 
      if (!res.ok) throw new Error("API Error");
 
      const json: ApiResponse = await res.json();
      setResult(json);
    } catch (err: any) {
      setError(err.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <main className="min-h-screen bg-[#0f1117] text-gray-100 px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
 
        {/* Header */}
        <div className="border-b border-gray-800 pb-4">
          <h1 className="text-xl font-bold tracking-tight">BFHL — Node Hierarchy Analyzer</h1>
          <p className="text-gray-500 text-xs mt-1">
            Input edges like <code className="text-blue-400 bg-gray-900 px-1 py-0.5 rounded">A-&gt;B</code>,
            separated by commas or newlines
          </p>
        </div>
 
        {/* Input */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Edge Input
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"A->B, A->C\nB->D, C->E"}
            rows={4}
            className="w-full p-3 bg-gray-900 border border-gray-700 rounded text-sm font-mono placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
          >
            {loading ? "Processing..." : "Submit"}
          </button>
        </div>
 
        {/* Error */}
        {error && (
          <div className="text-sm text-red-400 bg-red-950/40 border border-red-800 px-3 py-2 rounded">
            {error}
          </div>
        )}
 
        {/* Result */}
        {result && (
          <div className="space-y-6">
 
            {/* User Info */}
            <div className="bg-gray-900 border border-gray-800 rounded p-4 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">User ID</span>
                <span className="font-mono">{result.user_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-mono">{result.email_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Roll No.</span>
                <span className="font-mono">{result.college_roll_number}</span>
              </div>
            </div>
 
            {/* Summary */}
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Summary</p>
              <div className="grid grid-cols-3 gap-3 text-center text-sm">
                <div className="bg-gray-900 border border-gray-800 rounded p-3">
                  <p className="text-2xl font-bold">{result.summary.total_trees}</p>
                  <p className="text-gray-500 text-xs mt-1">Total Trees</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded p-3">
                  <p className={`text-2xl font-bold ${result.summary.total_cycles > 0 ? "text-red-400" : "text-green-400"}`}>
                    {result.summary.total_cycles}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">Cycles</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded p-3">
                  <p className="text-2xl font-bold text-blue-400">{result.summary.largest_tree_root || "—"}</p>
                  <p className="text-gray-500 text-xs mt-1">Largest Root</p>
                </div>
              </div>
            </div>
 
            {/* Hierarchies */}
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                Hierarchies ({result.hierarchies.length})
              </p>
              <div className="space-y-3">
                {result.hierarchies.map((h, i) => (
                  <div key={i} className="bg-gray-900 border border-gray-800 rounded p-4 text-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-xs">Root</span>
                        <span className="bg-blue-900/50 text-blue-300 border border-blue-800 font-mono text-xs px-2 py-0.5 rounded">
                          {h.root}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {h.has_cycle ? (
                          <span className="text-xs bg-red-900/50 text-red-400 border border-red-800 px-2 py-0.5 rounded">
                            ⚠ Cycle
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500">
                            depth: <span className="text-gray-300">{h.depth}</span>
                          </span>
                        )}
                      </div>
                    </div>
 
                    {!h.has_cycle && Object.keys(h.tree).length > 0 && (
                      <div className="mt-2 pl-1">
                        <span className="text-blue-400 font-mono text-xs font-semibold">{h.root}</span>
                        <TreeNode data={h.tree} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
 
            {/* Invalid + Duplicates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Invalid Entries</p>
                {result.invalid_entries.length === 0 ? (
                  <p className="text-xs text-gray-600">None</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {result.invalid_entries.map((e, i) => (
                      <span key={i} className="bg-red-900/50 border border-red-800 text-red-300 text-xs px-2 py-0.5 rounded font-mono">
                        {e || '""'}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Duplicate Edges</p>
                {result.duplicate_edges.length === 0 ? (
                  <p className="text-xs text-gray-600">None</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {result.duplicate_edges.map((e, i) => (
                      <span key={i} className="bg-yellow-900/50 border border-yellow-700 text-yellow-300 text-xs px-2 py-0.5 rounded font-mono">
                        {e}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
 
          </div>
        )}
      </div>
    </main>
  );
}
 