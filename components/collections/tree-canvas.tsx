"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  ReactFlow, Background, Controls, Handle, Position, useNodesState,
  type Connection, type Edge, type Node, type NodeProps,
} from "@xyflow/react";
import dagre from "@dagrejs/dagre";
import "@xyflow/react/dist/style.css";
import { addEntityAction, linkParentAction } from "@/app/dashboard/collections/[id]/actions";
import type { Relationship, TreeEntity } from "@/lib/tree";

type Tree = { entities: TreeEntity[]; links: { id: string; parentId: string; childId: string }[] };

type PersonNode = Node<{ name: string }, "person">;
const W = 192;
const H = 64;

function Person({ data }: NodeProps<PersonNode>) {
  return (
    <div className="flex h-16 w-48 flex-col justify-center rounded-xl border-2 border-[#173F35] bg-white px-4">
      <Handle type="target" position={Position.Top} className="!h-3 !w-3 !bg-[#BD8A45]" />
      <span className="truncate text-sm font-semibold text-[#292D29]">{data.name}</span>
      <Handle type="source" position={Position.Bottom} className="!h-3 !w-3 !bg-[#BD8A45]" />
    </div>
  );
}
const nodeTypes = { person: Person };

// Parents sit above children.
function layout({ entities, links }: Tree): PersonNode[] {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "TB", nodesep: 40, ranksep: 80 });
  g.setDefaultEdgeLabel(() => ({}));
  entities.forEach((e) => g.setNode(e.id, { width: W, height: H }));
  links.forEach((l) => g.setEdge(l.parentId, l.childId));
  dagre.layout(g);
  return entities.map((e) => {
    const { x, y } = g.node(e.id);
    return {
      id: e.id,
      type: "person",
      position: { x: x - W / 2, y: y - H / 2 },
      data: { name: e.name },
    };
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
};

export default function TreeCanvas({ collectionId, canEdit, entities, relationships }: Props) {
  const tree = useMemo<Tree>(() => {
    const ids = new Set(entities.map((e) => e.id));
    return {
      entities,
      links: relationships
        .filter(
          (r) =>
            r.relationshipType.endsWith("_parent") &&
            ids.has(r.fromEntityId) &&
            ids.has(r.toEntityId),
        )
        .map((r) => ({ id: r.id, parentId: r.fromEntityId, childId: r.toEntityId })),
    };
  }, [entities, relationships]);
  const [nodes, setNodes, onNodesChange] = useNodesState<PersonNode>(layout(tree));
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => setNodes(layout(tree)), [tree, setNodes]);

  const edges: Edge[] = tree.links.map((l) => ({
    id: l.id,
    source: l.parentId,
    target: l.childId,
    type: "smoothstep",
    style: { stroke: "#173F35", strokeWidth: 2 },
  }));

  const run = (task: () => Promise<{ error?: string }>, onDone?: () => void) =>
    startTransition(async () => {
      setError("");
      const result = await task();
      if (result.error) setError(result.error);
      else onDone?.();
    });

  const isValid = ({ source, target }: Connection | Edge) =>
    !reaches(tree.links, target, source) &&
    !tree.links.some((l) => l.parentId === source && l.childId === target);

  return (
    <div className="relative mt-6 h-[70vh] w-full overflow-hidden rounded-2xl border border-sec-clr/15 bg-wht-clr">
      {canEdit && (
      <div className="absolute left-4 top-4 z-10 flex gap-2 font-sans-display">
        <input
          value={name}
          maxLength={200}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          aria-label="Name"
          className="h-11 rounded-lg border border-[#173F35]/30 bg-white px-3 text-sm"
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

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onConnect={({ source, target }) =>
          run(() => linkParentAction(collectionId, source, target))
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