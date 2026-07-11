import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Card } from "./Card/Card";
import type { Task, Status } from "../types";

interface ColumnProps {
  title: string;
  status: Status;
  tasks: Task[];
  onMove: (id: string, status: Status) => void;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

const CARD_HEIGHT = 76;

export function Column({
  title,
  status,
  tasks,
  onMove,
  onEdit,
  onDelete,
}: ColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => CARD_HEIGHT,
    overscan: 8,
  });

  return (
    <section
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        const id = e.dataTransfer.getData("text/plain");
        if (id) onMove(id, status);
      }}
    >
      <h2 className="column-title">
        {title} <span className="count">{tasks.length}</span>
      </h2>
      {tasks.length === 0 ? (
        <p className="hint">카드가 없습니다.</p>
      ) : (
        <div className="column-body" ref={scrollRef}>
          <div
            style={{ height: virtualizer.getTotalSize(), position: "relative" }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const task = tasks[virtualRow.index];
              if (!task) return null;

              return (
                <div
                  key={virtualRow.key}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: CARD_HEIGHT,
                    transform: `translateY(${virtualRow.start}px)`,
                    paddingBottom: 8,
                    boxSizing: "border-box",
                  }}
                >
                  <Card task={task} onEdit={onEdit} onDelete={onDelete} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
