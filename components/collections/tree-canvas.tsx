"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  ReactFlow, Background, Controls, Handle, Position, useNodesState,
  type Connection, type Edge, type Node, type NodeProps,
} from "@xyflow/react";
import dagre from "@dagrejs/dagre";
import "@xyflow/react/dist/style.css";
import { addEntityAction, linkAction } from "@/app/dashboard/collections/[id]/actions";
import type { Relationship, RelationshipType, TreeEntity } from "@/lib/tree";

type Tree = {
  entities: TreeEntity[];
  links: { id: string; parentId: string; childId: string; label: string }[];
  spouses: { id: string; a: string; b: string; label: string }[];
};

type PersonNode = Node<{ name: string }, "person">;
const W = 192;
const H = 64;
const GAP = 112; // between spouses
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

const LABEL = {
  labelStyle: { fill: "#292D29", fontSize: 11, fontWeight: 600 },
  labelBgStyle: { fill: "var(--color-wht-clr, #fff)" },
  labelBgPadding: [6, 3] as [number, number],
};

// Parents sit above children. Spouses are laid out as one block, side by side.
function layout({ entities, links, spouses }: Tree): PersonNode[] {
  const leader = new Map(entities.map((e) => [e.id, e.id]));
  const find = (id: string): string =>
    leader.get(id) === id ? id : find(leader.get(id)!);
  spouses.forEach((s) => leader.set(find(s.b), find(s.a)));

  const blocks = new Map<string, TreeEntity[]>();
  entities.forEach((e) => {
    const key = find(e.id);
    blocks.set(key, [...(blocks.get(key) ?? []), e]);
  });
  const width = (n: number) => n * W + (n - 1) * GAP;

  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "TB", nodesep: 40, ranksep: 110 });
  g.setDefaultEdgeLabel(() => ({}));
  blocks.forEach((members, key) => g.setNode(key, { width: width(members.length), height: H }));
  links.forEach((l) => {
    const from = find(l.parentId);
    const to = find(l.childId);
    if (from !== to) g.setEdge(from, to);
  });
  dagre.layout(g);

  return [...blocks].flatMap(([key, members]) => {
    const { x, y } = g.node(key);
    const left = x - width(members.length) / 2;
    return members.map((e, i): PersonNode => ({
      id: e.id,
      type: "person",
      position: { x: left + i * (W + GAP), y: y - H / 2 },
      data: { name: e.name },
    }));
  });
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
        .map((r) => ({ id: r.id, a: r.fromEntityId, b: r.toEntityId, label: r.label })),
    };
  }, [entities, relationships]);
  const [nodes, setNodes, onNodesChange] = useNodesState<PersonNode>(layout(tree));
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  // The two people just connected, waiting for a relationship type.
  const [draft, setDraft] = useState<{ from: string; to: string; parent: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => setNodes(layout(tree)), [tree, setNodes]);

  const xOf = new Map(nodes.map((n) => [n.id, n.position.x]));
  const edges: Edge[] = [
    ...tree.links.map((l) => ({
      id: l.id,
      source: l.parentId,
      sourceHandle: "bottom",
      target: l.childId,
      targetHandle: "top",
      type: "smoothstep",
      label: l.label,
      ...LABEL,
      style: { stroke: "#173F35", strokeWidth: 2 },
    })),
    ...tree.spouses.map((s) => {
      // Draw from whichever spouse is currently on the left.
      const [from, to] = xOf.get(s.a)! <= xOf.get(s.b)! ? [s.a, s.b] : [s.b, s.a];
      return {
        id: s.id,
        source: from,
        sourceHandle: "right",
        target: to,
        targetHandle: "left",
        type: "straight",
        label: s.label,
        ...LABEL,
        style: { stroke: "#263F70", strokeWidth: 2, strokeDasharray: "6 4" },
      };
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

      <ReactFlow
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
    </div>
  );
}