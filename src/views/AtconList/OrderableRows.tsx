"use client";

import React, {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactElement,
} from "react";
import { useRouter } from "next/navigation";

/**
 * Drag-to-reorder for Atcon list rows on `orderable: true` collections.
 *
 * Payload stores a fractional `_order` key and exposes POST /api/reorder. Our
 * custom lists replaced Payload's OrderableTable without wiring that endpoint,
 * so editors could not change the order the site renders (Jobs on /career,
 * testimonials, case studies, resources). This restores that path.
 */

type Props = {
  collection: string;
  children: React.ReactNode;
  canReorder?: boolean;
};

type RowEl = ReactElement<{
  "data-id"?: string;
  "data-order"?: string;
  className?: string;
  children?: React.ReactNode;
}>;

function meta(el: RowEl): { id: string; order: string } | null {
  const id = el.props["data-id"];
  if (id == null || id === "") return null;
  return { id: String(id), order: String(el.props["data-order"] ?? "") };
}

export default function OrderableRows({
  collection,
  children,
  canReorder = true,
}: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const fromServer = useMemo(
    () => Children.toArray(children).filter(isValidElement) as RowEl[],
    [children],
  );
  const [rows, setRows] = useState<RowEl[]>(fromServer);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRows(fromServer);
  }, [fromServer]);

  const persist = useCallback(
    async (fromIndex: number, toIndex: number, snapshot: RowEl[]) => {
      if (fromIndex === toIndex) return;
      const moved = meta(snapshot[fromIndex]);
      if (!moved) return;

      // Same placement math as Payload's OrderableTable for ascending `_order`.
      const newBeforeRow =
        toIndex > fromIndex ? snapshot[toIndex] : snapshot[toIndex - 1];
      const newAfterRow =
        toIndex > fromIndex ? snapshot[toIndex + 1] : snapshot[toIndex];
      const before = newBeforeRow ? meta(newBeforeRow) : null;
      const after = newAfterRow ? meta(newAfterRow) : null;
      const target = before ?? after;
      if (!target) return;

      const newKeyWillBe =
        before || !after ? ("greater" as const) : ("less" as const);

      setBusy(true);
      setError(null);
      try {
        const response = await fetch("/api/reorder", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            collectionSlug: collection,
            docsToMove: [moved.id],
            newKeyWillBe,
            orderableFieldName: "_order",
            target: { id: target.id, key: target.order },
          }),
        });

        if (response.status === 403) {
          throw new Error("You do not have permission to reorder these rows.");
        }
        if (!response.ok) {
          throw new Error(
            "Could not save the new order. Refresh and try again.",
          );
        }
        const body = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        if (body?.message === "initial migration") {
          throw new Error(
            "Order keys were set for existing rows — refresh once, then drag again.",
          );
        }
        startTransition(() => router.refresh());
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setRows(fromServer);
      } finally {
        setBusy(false);
      }
    },
    [collection, fromServer, router],
  );

  if (!canReorder) {
    return <>{children}</>;
  }

  return (
    <>
      {error ? (
        <li className="atcon-order-error-row" role="alert">
          <p className="atcon-order-error">{error}</p>
        </li>
      ) : null}
      {rows.map((row) => {
        const m = meta(row);
        if (!m) return row;
        const { id } = m;
        const isDragging = dragId === id;
        const isOver = Boolean(overId === id && dragId && dragId !== id);
        const className = [
          row.props.className ?? "atcon-table__row",
          "atcon-table__row--orderable",
          isDragging ? "is-dragging" : "",
          isOver ? "is-over" : "",
          busy ? "is-busy" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return cloneElement(
          row,
          {
            key: id,
            className,
            draggable: !busy,
            onDragStart: (e: React.DragEvent) => {
              setDragId(id);
              setError(null);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", id);
            },
            onDragOver: (e: React.DragEvent) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (overId !== id) setOverId(id);
            },
            onDragLeave: () => {
              if (overId === id) setOverId(null);
            },
            onDrop: (e: React.DragEvent) => {
              e.preventDefault();
              const fromId = dragId ?? e.dataTransfer.getData("text/plain");
              setDragId(null);
              setOverId(null);
              if (!fromId || fromId === id) return;

              const fromIndex = rows.findIndex((r) => meta(r)?.id === fromId);
              const toIndex = rows.findIndex((r) => meta(r)?.id === id);
              if (fromIndex < 0 || toIndex < 0) return;

              const next = [...rows];
              const [item] = next.splice(fromIndex, 1);
              next.splice(toIndex, 0, item);
              setRows(next);
              void persist(fromIndex, toIndex, rows);
            },
            onDragEnd: () => {
              setDragId(null);
              setOverId(null);
            },
          } as Record<string, unknown>,
          <>
            <span
              className="atcon-order-handle"
              aria-label="Drag to reorder"
              title="Drag to reorder"
              // Keep the handle as the obvious grab target; the whole row is
              // also draggable so the list works if the handle is missed.
              onMouseDown={(e) => e.stopPropagation()}
            >
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="currentColor"
                aria-hidden
              >
                <circle cx="5" cy="3.5" r="1.2" />
                <circle cx="11" cy="3.5" r="1.2" />
                <circle cx="5" cy="8" r="1.2" />
                <circle cx="11" cy="8" r="1.2" />
                <circle cx="5" cy="12.5" r="1.2" />
                <circle cx="11" cy="12.5" r="1.2" />
              </svg>
            </span>
            {row.props.children}
          </>,
        );
      })}
    </>
  );
}
