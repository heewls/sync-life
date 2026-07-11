import { useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ColumnProps } from "./Column";

export const CARD_HEIGHT = 76;

export function useColumn({
  tasks,
  status,
  onMove,
}: Pick<ColumnProps, "tasks" | "status" | "onMove">) {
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

  const closeModal = () => setFailedTaskId(null);

  return {
    scrollRef,
    failedTaskId,
    virtualizer,
    handleDrop,
    handleRetry,
    closeModal,
  };
}
