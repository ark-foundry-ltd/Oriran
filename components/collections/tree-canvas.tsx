/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  ReactFlow, BaseEdge, Background, Controls, Handle, Position, useNodesState,
  type Connection, type Edge, type EdgeProps, type Node, type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  addEntityAction, changeLinkAction, linkAction, removeLinkAction,
} from "@/app/dashboard/collections/[id]/actions";
import type { Relationship, RelationshipType, TreeEntity } from "@/lib/tree";

type Tree = {
  entities: TreeEntity[];
  links: { id: string; parentId: string; childId: string; label: string }[];
  spouses: { id: string; a: string; b: string; label: string; key: string }[];
};

type PersonNode = Node<{ name: string }, "person">;
const W = 192;
const H = 64;
const GAP = 112; // between spouses
const SIB = 96; // between separate blocks
const DOT = "!h-3 !w-3 !bg-[#BD8A45]";
const SIDE_DOT = "!h-3 !w-3 !bg-[#263F70]";

function Person({ data }: NodeProps<PersonNode>) {
  return (
    <div className="flex h-16 w-48 flex-col justify-center rounded-xl border-2 border-[#173F35] bg-white px-4">
      <Handle id="top" type="target" position={Position.Top} className={DOT} />
      <Handle id="left" type="target" position={Position.Left} className={SIDE_DOT} />
      <span className="truncate text-sm font-semibold text-[#292D29]">{data.name}</span>
      <Handle id="bottom" type="source" position={Position.Bottom} className={DOT} />
      <Handle id="right" type="source" position={Position.Right} className={SIDE_DOT} />
    </div>
  );
}
const nodeTypes = { person: Person };

type Point = { x: number; y: number };
type FamilyEdge = Edge<
  { parents: Point[]; child: Point; lane: number; couple: boolean; text: string; ids: string[] },
  "family"
>;

// One drop from the parents to each child, so siblings share the same lines.
function Family({ id, data }: EdgeProps<FamilyEdge>) {
  const { parents, child, lane, couple, text } = data!;
  const midX = parents.reduce((sum, p) => sum + p.x, 0) / parents.length;
  const barY = child.y - 44 - lane * 18;
  let path: string;
  if (couple) {
    path = `M ${midX} ${parents[0].y - H / 2} V ${barY}`;
  } else {
    const joinY = Math.max(...parents.map((p) => p.y)) + 20;
    path = parents.map((p) => `M ${p.x} ${p.y} V ${joinY} H ${midX}`).join(" ");
    path += ` M ${midX} ${joinY} V ${barY}`;
  }
  path += ` H ${child.x} V ${child.y}`;
  return (
    <BaseEdge
      id={id} path={path} label={text} labelX={child.x} labelY={child.y - 20}
      {...LABEL} style={{ stroke: "#173F35", strokeWidth: 2 }} interactionWidth={24}
    />
  );
}
// Goes below the cards for spouses who aren't next to each other,
// and above them for siblings who have no parents in the tree.
function Bracket({ id, data, label, style }: EdgeProps<BracketEdge>) {
  const { a, b, offset } = data!;
  return (
    <BaseEdge
      id={id}
      path={`M ${a.x} ${a.y} C ${a.x} ${a.y + offset * 1.33}, ${b.x} ${b.y + offset * 1.33}, ${b.x} ${b.y}`}
      label={label} labelX={(a.x + b.x) / 2} labelY={a.y + offset} {...LABEL} style={style} interactionWidth={24}
    />
  );
}
type BracketEdge = Edge<{ a: Point; b: Point; offset: number; ids: string[] }, "bracket">;
const edgeTypes = { family: Family, bracket: Bracket };

const LABEL = {
  labelStyle: { fill: "#292D29", fontSize: 11, fontWeight: 600 },
  labelBgStyle: { fill: "var(--color-wht-clr, #fff)" },
  labelBgPadding: [6, 3] as [number, number],
};

// Married, divorced or partnered people always stand together.
const isCouple = (key: string) => /spouse|married|partner|divorc/.test(key);

// Couples are one block. Each block centres over its children, so siblings share a row.
function layout({ entities, links, spouses }: Tree): PersonNode[] {
  const leader = new Map(entities.map((e) => [e.id, e.id]));
  const find = (id: string): string => (leader.get(id) === id ? id : find(leader.get(id)!));
  const couples = spouses.filter((s) => isCouple(s.key));
  couples.forEach((s) => leader.set(find(s.b), find(s.a)));

  // Siblings share a row, even if only one of them has parents recorded.
  const all = [...links];
  const siblings = spouses.filter((s) => s.key.includes("sibling"));
  siblings.forEach(() =>
    siblings.forEach(({ a, b }) =>
      [[a, b], [b, a]].forEach(([x, y]) =>
        all.filter((l) => l.childId === x).forEach(({ parentId }) => {
          if (!all.some((l) => l.parentId === parentId && l.childId === y)) {
            all.push({ id: "", parentId, childId: y, label: "" });
          }
        }),
      ),
    ),
  );

  const blocks = new Map<string, string[]>();
  // Eldest first, then by name. Never by when something was created or edited.
  const sorted = [...entities].sort(
    (a, b) =>
      (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999") || a.name.localeCompare(b.name),
  );
  const rank = new Map(sorted.map((e, i) => [e.id, i]));
  const born = (id: string) => all.some((l) => l.childId === id);
  sorted.forEach((e) => blocks.set(find(e.id), [...(blocks.get(find(e.id)) ?? []), e.id]));
  // Someone married more than once sits in the middle.
  const marriages = (id: string) => couples.filter((s) => s.a === id || s.b === id).length;
  blocks.forEach((members) => {
    // The child of the family first, then whoever married in.
    members.sort((a, b) => Number(born(b)) - Number(born(a)));
    const hub = members.findIndex((id) => marriages(id) > 1);
    if (hub >= 0) {
      const [centre] = members.splice(hub, 1);
      members.splice(Math.floor((members.length + 1) / 2), 0, centre);
    }
  });

  const keys = [...blocks.keys()];
  const parents = new Map(keys.map((k) => [k, new Set<string>()]));
  all.forEach((l) => {
    const from = find(l.parentId);
    const to = find(l.childId);
    if (from !== to) parents.get(to)!.add(from);
  });

  // Generation of each block.
  const depth = new Map(keys.map((k) => [k, 0]));
  for (let pass = 0; pass < keys.length; pass++) {
    keys.forEach((k) =>
      parents.get(k)!.forEach((p) => depth.set(k, Math.max(depth.get(k)!, depth.get(p)! + 1))),
    );
  }
  // Bring in-law parents down to sit just above their child.
  keys.forEach((k) => {
    const below = keys.filter((c) => parents.get(c)!.has(k));
    if (!parents.get(k)!.size && below.length) {
      depth.set(k, Math.min(...below.map((c) => depth.get(c)!)) - 1);
    }
  });

  // A couple with two sets of parents hangs under one of them.
  const children = new Map(keys.map((k) => [k, [] as string[]]));
  keys.forEach((k) => {
    const [first] = parents.get(k)!;
    if (first) children.get(first)!.push(k);
  });

  // Children of different partners follow their parents' order, so lines don't cross.
  const slot = (parent: string, child: string) => {
    const xs = all
      .filter((l) => find(l.childId) === child && find(l.parentId) === parent)
      .map((l) => blocks.get(parent)!.indexOf(l.parentId));
    return xs.reduce((a, b) => a + b, 0) / xs.length;
  };
  // Within one set of parents, keep the siblings' own order.
  const age = (parent: string, child: string) =>
    Math.min(
      ...all
        .filter((l) => find(l.childId) === child && find(l.parentId) === parent)
        .map((l) => rank.get(l.childId)!),
    );
  children.forEach((kids, k) =>
    kids.sort((a, b) => slot(k, a) - slot(k, b) || age(k, a) - age(k, b)),
  );

  const own = (k: string) => blocks.get(k)!.length * (W + GAP) - GAP;
  const span = (k: string): number => {
    const kids = children.get(k)!;
    const below = kids.reduce((sum, c) => sum + span(c) + SIB, -SIB);
    return Math.max(own(k), below);
  };

  const left = new Map<string, number>();
  const place = (k: string, x: number) => {
    const width = span(k);
    left.set(k, x + (width - own(k)) / 2);
    const kids = children.get(k)!;
    let next = x + (width - kids.reduce((sum, c) => sum + span(c) + SIB, -SIB)) / 2;
    kids.forEach((c) => {
      place(c, next);
      next += span(c) + SIB;
    });
  };

  // In-laws are placed last, above the child they connect to.
  const isInLaw = (k: string) =>
    !parents.get(k)!.size &&
    !children.get(k)!.length &&
    keys.some((c) => parents.get(c)!.has(k));
  let next = 0;
  keys
    .filter((k) => !parents.get(k)!.size && !isInLaw(k))
    .forEach((k) => {
      place(k, next);
      next += span(k) + SIB;
    });

  keys.filter(isInLaw).forEach((k) => {
    const below = keys.filter((c) => parents.get(c)!.has(k));
    let x = below.reduce((sum, c) => sum + left.get(c)! + own(c), 0) / below.length - own(k) / 2;
    const row = [...left.keys()]
      .filter((o) => depth.get(o) === depth.get(k))
      .sort((a, b) => left.get(a)! - left.get(b)!);
    row.forEach((o) => {
      const start = left.get(o)!;
      if (x < start + own(o) + SIB && x + own(k) + SIB > start) x = start + own(o) + SIB;
    });
    left.set(k, x);
  });

  const names = new Map(entities.map((e) => [e.id, e.name]));
  return keys.flatMap((k) =>
    blocks.get(k)!.map((id, i): PersonNode => ({
      id,
      type: "person",
      position: { x: (left.get(k) ?? 0) + i * (W + GAP), y: depth.get(k)! * (H + 170) },
      data: { name: names.get(id)! },
    })),
  );
}

// True if `target` is already `start` or one of its descendants.
function reaches(links: Tree["links"], start: string, target: string): boolean {
  const seen = new Set<string>();
  const stack = [start];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === target) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    links.forEach((l) => l.parentId === id && stack.push(l.childId));
  }
  return false;
}

type Props = {
  collectionId: string;
  canEdit: boolean;
  entities: TreeEntity[];
  relationships: Relationship[];
  types: RelationshipType[];
};

export default function TreeCanvas({ collectionId, canEdit, entities, relationships, types }: Props) {
  const tree = useMemo<Tree>(() => {
    const ids = new Set(entities.map((e) => e.id));
    const known = relationships.filter(
      (r) => ids.has(r.fromEntityId) && ids.has(r.toEntityId),
    );
    return {
      entities,
      links: known
        .filter((r) => r.relationshipType.endsWith("_parent"))
        .map((r) => ({ id: r.id, parentId: r.fromEntityId, childId: r.toEntityId, label: r.label })),
      spouses: known
        .filter((r) => !r.relationshipType.endsWith("_parent"))
        .map((r) => ({ id: r.id, a: r.fromEntityId, b: r.toEntityId, label: r.label, key: r.relationshipType })),
    };
  }, [entities, relationships]);
  const [nodes, setNodes, onNodesChange] = useNodesState<PersonNode>([]);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<string[]>([]);
  const storageKey = `oriran:layout3:${collectionId}`;
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  // The two people just connected, waiting for a relationship type.
  const [draft, setDraft] = useState<{ from: string; to: string; parent: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  // Changes when a relationship is added, changed or removed.
  const signature = relationships.map((r) => r.id).sort().join();
  const savedSignature = useRef(signature);

  // Keep where the user put everyone. Only people without a position get one.
  useEffect(() => {
    let saved: { signature?: string; positions?: Record<string, Point> } = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    } catch {}
    savedSignature.current = signature;
    // New relationships re-arrange the tree, so couples and siblings stay together.
    if (saved.signature !== signature) {
      setNodes(layout(tree));
      setReady(true);
      return;
    }
    setNodes((current) => {
      const kept = new Map<string, Point>(Object.entries(saved.positions ?? {}));
      current.forEach((n) => kept.set(n.id, n.position));
      const auto = layout(tree);
      const placed = auto.filter((n) => kept.has(n.id)).map((n) => kept.get(n.id)!);
      if (!placed.length) return auto;
      let nextX = Math.max(...placed.map((p) => p.x)) + W + GAP;
      const top = Math.min(...placed.map((p) => p.y));
      return auto.map((n) => {
        const position = kept.get(n.id);
        if (position) return { ...n, position };
        const fresh = { ...n, position: { x: nextX, y: top } };
        nextX += W + GAP;
        return fresh;
      });
    });
    setReady(true);
  }, [tree, signature, storageKey, setNodes]);

  useEffect(() => {
    if (!nodes.length) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          signature: savedSignature.current,
          positions: Object.fromEntries(nodes.map((n) => [n.id, n.position])),
        }),
      );
    } catch {}
  }, [nodes, storageKey]);

  const at = new Map(nodes.map((n) => [n.id, n.position]));
  const parentsOf = new Map<string, Tree["links"]>();
  tree.links.forEach((l) =>
    parentsOf.set(l.childId, [...(parentsOf.get(l.childId) ?? []), l]),
  );

  const lanes = [...new Set([...parentsOf.values()].map((ls) => ls.map((l) => l.parentId).sort().join()))];
  const isSibling = new Set(
    relationships.filter((r) => r.relationshipType.includes("sibling")).map((r) => r.id),
  );

  const families: FamilyEdge[] = [...parentsOf].flatMap(([childId, links]) => {
    const c = at.get(childId);
    const ps = links.map((l) => at.get(l.parentId));
    if (!c || ps.some((p) => !p)) return [];
    const [a, b] = ps as Point[];
    const couple =
      links.length === 2 &&
      Math.abs(a.y - b.y) < 4 &&
      Math.abs(a.x - b.x) <= W + GAP + 8 &&
      tree.spouses.some((s) =>
        links.every((l) => l.parentId === s.a || l.parentId === s.b),
      );
    return [{
      id: `family-${childId}`,
      type: "family" as const,
      source: links[0].parentId,
      sourceHandle: "bottom",
      target: childId,
      targetHandle: "top",
      data: {
        parents: (ps as Point[]).map((p) => ({ x: p.x + W / 2, y: p.y + H })),
        child: { x: c.x + W / 2, y: c.y },
        couple,
        lane: lanes.indexOf(links.map((l) => l.parentId).sort().join()) % 3,
        text: [...new Set(links.map((l) => l.label))].join(" / "),
        ids: [
          ...links.map((l) => l.id),
          // Hidden sibling links are edited from the child's line.
          ...tree.spouses
            .filter((s) => isSibling.has(s.id) && (s.a === childId || s.b === childId))
            .map((s) => s.id),
        ],
      },
    }];
  });

  const edges: Edge[] = [
    ...families,
    ...tree.spouses.flatMap((s): Edge[] => {
      const [p, q] = [at.get(s.a), at.get(s.b)];
      if (!p || !q) return [];
      // Draw from whichever one is currently on the left.
      const [from, to, l, r] = p.x <= q.x ? [s.a, s.b, p, q] : [s.b, s.a, q, p];
      const sibling = isSibling.has(s.id);
      // Shared parents already show that two people are siblings.
      if (sibling && parentsOf.get(s.a)?.some((x) => parentsOf.get(s.b)?.some((y) => x.parentId === y.parentId))) {
        return [];
      }
      const style = { stroke: "#263F70", strokeWidth: 2, strokeDasharray: "6 4" };
      const base = { id: s.id, source: from, target: to, label: s.label, style };
      if (isCouple(s.key) && Math.abs(l.y - r.y) < 4 && r.x - l.x <= W + GAP + 8) {
        return [{ ...base, sourceHandle: "right", targetHandle: "left", type: "straight", data: { ids: [s.id] }, ...LABEL }];
      }
      const dy = sibling ? 0 : H;
      return [{
        ...base,
        sourceHandle: "bottom",
        targetHandle: "top",
        type: "bracket",
        data: {
          a: { x: l.x + W / 2, y: l.y + dy },
          b: { x: r.x + W / 2, y: r.y + dy },
          offset: sibling ? -40 : 40,
          ids: [s.id],
        },
      }];
    }),
  ];

  const run = (task: () => Promise<{ error?: string }>, onDone?: () => void) =>
    startTransition(async () => {
      setError("");
      const result = await task();
      if (result.error) setError(result.error);
      else onDone?.();
    });

  const isValid = ({ source, target, sourceHandle, targetHandle }: Connection | Edge) => {
    if (source === target) return false;
    if (sourceHandle === "bottom" && targetHandle === "top") {
      return (
        !reaches(tree.links, target, source) &&
        !tree.links.some((l) => l.parentId === source && l.childId === target)
      );
    }
    if (sourceHandle === "right" && targetHandle === "left") {
      return !tree.spouses.some(
        (s) => (s.a === source && s.b === target) || (s.a === target && s.b === source),
      );
    }
    return false;
  };

  const nameOf = (id: string) => entities.find((e) => e.id === id)?.name;
  const choices = types.filter((t) => t.key.endsWith("_parent") === draft?.parent);

  return (
    <div className="relative mt-6 h-[70vh] w-full overflow-hidden rounded-2xl border border-sec-clr/15 bg-wht-clr font-sans-display">
      {canEdit && (
      <div className="absolute left-4 top-4 z-10 flex gap-2">
        <input
          value={name}
          maxLength={200}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          aria-label="Name"
          className="h-11 rounded-lg border border-pry-clr/30 bg-wht-clr px-3 text-sm"
        />
        <button
          type="button"
          disabled={pending || !name.trim()}
          onClick={() =>
            run(() => addEntityAction(collectionId, name.trim()), () => setName(""))
          }
          className="h-11 rounded-lg bg-pry-clr px-4 text-sm font-medium text-wht-clr disabled:opacity-50"
        >
          Add to tree
        </button>
      </div>
      )}

      {error && (
        <p role="alert" className="absolute left-4 top-[68px] z-10 text-sm text-red-700">{error}</p>
      )}
      {tree.entities.length === 0 && (
        <p className="absolute inset-0 grid place-items-center text-sm text-[#292D29]">
          {canEdit ? "Add the first name to start this tree." : "This tree is empty."}
        </p>
      )}

      {draft && (
        <div
          role="dialog"
          aria-label="Choose a relationship"
          onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
          className="absolute left-1/2 top-1/2 z-20 w-80 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-pry-clr/30 bg-wht-clr p-4 shadow-lg"
        >
          <p className="text-sm font-semibold">
            How is {nameOf(draft.from)} related to {nameOf(draft.to)}?
          </p>
          <div className="mt-3 flex max-h-60 flex-col gap-2 overflow-y-auto">
            {choices.map((t, i) => (
              <button
                key={t.key}
                type="button"
                autoFocus={i === 0}
                onClick={() => {
                  setDraft(null);
                  run(() => linkAction(collectionId, draft.from, draft.to, t.key));
                }}
                className="rounded-lg border border-pry-clr/30 px-3 py-2 text-left text-sm hover:bg-pry-clr/10"
              >
                {t.label}
              </button>
            ))}
            {choices.length === 0 && <p className="text-sm">No relationship types found.</p>}
          </div>
          <button type="button" onClick={() => setDraft(null)} className="mt-3 text-sm underline">
            Cancel
          </button>
        </div>
      )}

      {canEdit && (
        <button
          type="button"
          onClick={() => setNodes(layout(tree))}
          className="absolute right-4 top-4 z-10 h-11 rounded-lg border border-pry-clr/30 bg-wht-clr px-4 text-sm font-medium"
        >
          Tidy up
        </button>
      )}

      {editing.length > 0 && (
        <div
          role="dialog"
          aria-label="Edit relationship"
          className="absolute bottom-4 right-4 z-20 w-80 rounded-xl border border-pry-clr/30 bg-wht-clr p-4 shadow-lg"
        >
          {relationships.filter((r) => editing.includes(r.id)).map((r) => (
            <div key={r.id} className="mb-3">
              <p className="text-sm font-semibold">
                {nameOf(r.fromEntityId)} and {nameOf(r.toEntityId)}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <select
                  aria-label="Relationship type"
                  value={r.relationshipType}
                  disabled={pending}
                  onChange={(e) => {
                    setEditing([]);
                    run(() => changeLinkAction(collectionId, r, e.target.value));
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-pry-clr/30 bg-wht-clr p-2 text-sm"
                >
                  {types
                    .filter((t) => t.key.endsWith("_parent") === r.relationshipType.endsWith("_parent"))
                    .map((t) => (
                      <option key={t.key} value={t.key}>{t.label}</option>
                    ))}
                </select>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setEditing([]);
                    run(() => removeLinkAction(collectionId, r.id));
                  }}
                  className="rounded-lg px-2 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setEditing([])} className="text-sm underline">
            Close
          </button>
        </div>
      )}

      {ready && (
      <ReactFlow
        edgeTypes={edgeTypes}
        onEdgeClick={(_, edge) => canEdit && setEditing((edge.data?.ids as string[]) ?? [])}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onConnect={({ source, target, sourceHandle }) =>
          setDraft({ from: source, to: target, parent: sourceHandle === "bottom" })
        }
        isValidConnection={isValid}
        nodesConnectable={canEdit && !pending}
        deleteKeyCode={null}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
      >
        <Background color="#BD8A45" gap={24} />
        <Controls />
      </ReactFlow>
      )}
    </div>
  );
}