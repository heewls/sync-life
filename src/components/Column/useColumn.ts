import { useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ColumnProps } from "./Column";
import { ActionResult } from "../../types";

export const CARD_HEIGHT = 76;

export function useColumn({
  tasks,
  status,
  onMove,
}: Pick<ColumnProps, "tasks" | "status" | "onMove">) {
  const [failedTask, setFailedTask] = useState<{
    id: string;
    message: string;
  } | null>(null);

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

    const result = await onMove(id, status);
    if (result.outcome === "failed") {
      setFailedTask({ id, message: result.message });
    }
  };

  const handleRetry = async (): Promise<ActionResult> => {
    if (!failedTask) return { outcome: "ignored" };

    const result = await onMove(failedTask.id, status);
    if (result.outcome === "success") {
      setFailedTask(null);
    } else if (result.outcome === "failed") {
      setFailedTask({ id: failedTask.id, message: result.message });
    }

    return result;
  };

  const closeModal = () => setFailedTask(null);

  return {
    scrollRef,
    failedTask,
    virtualizer,
    handleDrop,
    handleRetry,
    closeModal,
  };
}
