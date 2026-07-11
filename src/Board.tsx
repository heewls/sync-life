import { Column } from "./components/Column/Column";
import CreateTaskModal from "./components/Modal/CreateTaskModal";
import { COLUMNS, useTasks } from "./useTasks";

export default function Board() {
  const {
    isCreateModalOpen,
    retryMessage,
    createModal,
    tasks,
    loadState,
    loadTasks,
    addTask,
    moveTask,
    editTask,
    removeTask,
    byStatus,
  } = useTasks();

  if (loadState.status === "loading")
    return <p className="hint">불러오는 중…</p>;

  if (loadState.status === "error")
    return (
      <div>
        <p className="hint">{loadState.message}</p>
        <button type="button" onClick={loadTasks}>
          다시 시도
        </button>
      </div>
    );

  if (tasks.length === 0) {
    return <div className="hint">테스크가 없습니다</div>;
  }

  return (
    <>
      <button onClick={createModal.open} className="add-button">
        +
      </button>
      <div className="board">
        {COLUMNS.map((col) => (
          <Column
            key={col.status}
            title={col.title}
            status={col.status}
            tasks={byStatus[col.status]}
            onMove={moveTask}
            onEdit={editTask}
            onDelete={removeTask}
            retryMessage={retryMessage}
          />
        ))}
      </div>

      {isCreateModalOpen && (
        <CreateTaskModal onAdd={addTask} onClose={createModal.close} />
      )}
    </>
  );
}
