import { useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Card } from "./Card/Card";
import type { Task, Status, TaskActions } from "../types";
import RetryModal from "./Modal/RetryModal";

interface ColumnProps {
  title: string;
  status: Status;
  tasks: Task[];
  onMove: TaskActions["move"];
  onEdit: TaskActions["edit"];
  onDelete: TaskActions["delete"];
  retryMessage?: string;
}

const CARD_HEIGHT = 76;

export function Column({
  title,
  status,
  tasks,
  onMove,
  onEdit,
  onDelete,
  retryMessage,
}: ColumnProps) {
  const [failedTaskId, setFailedTaskId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => CARD_HEIGHT,
    overscan: 8,
  });

  const handleDrop = async (e: React.DragEvent) => {
    const id = e.dataTransfer.getData("text/plain");
    if (!id) return;

    const success = await onMove(id, status);
    if (!success) {
      setFailedTaskId(id);
    }
  };

  const handleRetry = async (): Promise<boolean> => {
    if (!failedTaskId) return false;

    const success = await onMove(failedTaskId, status);
    if (success) {
      setFailedTaskId(null);
    }

    return success;
  };

  return (
    <section
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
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
                  <Card
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    retryMessage={retryMessage}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {failedTaskId && (
        <RetryModal
          onSubmit={handleRetry}
          onClose={() => setFailedTaskId(null)}
          title={retryMessage}
        />
      )}
    </section>
  );
}
