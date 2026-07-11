import { Card } from "../Card/Card";
import RetryModal from "../Modal/RetryModal";
import { CARD_HEIGHT, useColumn } from "./useColumn";
import type { Task, Status, TaskActions } from "../../types";

export interface ColumnProps {
  title: string;
  status: Status;
  tasks: Task[];
  onMove: TaskActions["move"];
  onEdit: TaskActions["edit"];
  onDelete: TaskActions["delete"];
  retryMessage?: string;
}

export function Column({
  title,
  status,
  tasks,
  onMove,
  onEdit,
  onDelete,
  retryMessage,
}: ColumnProps) {
  const {
    scrollRef,
    failedTaskId,
    virtualizer,
    handleDrop,
    handleRetry,
    closeModal,
  } = useColumn({ tasks, status, onMove });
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
          onClose={closeModal}
          title={retryMessage}
        />
      )}
    </section>
  );
}
