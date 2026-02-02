import { FC, RefObject, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Todo } from '@/types';
import { SortableTodoItem } from './SortableTodoItem';
import { TodoItemEdit } from './TodoItemEdit';
import { AddTodo } from './AddTodo';
import styles from './TodoPanel.module.css';

interface SortableTodoListProps {
  todos: Todo[];
  editingId: string | null;
  onToggleDone: (id: string) => void;
  onEdit: (id: string) => void;
  onSaveEdit: (id: string, text: string, dueDate: string | null) => void;
  onCancelEdit: () => void;
  onDelete: (id: string) => void;
  onAdd: (text: string, dueDate: string | null) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  addTodoRef?: RefObject<HTMLButtonElement>;
}

export const SortableTodoList: FC<SortableTodoListProps> = ({
  todos,
  editingId,
  onToggleDone,
  onEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onAdd,
  onReorder,
  addTodoRef,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeTodos = useMemo(
    () => todos.filter((t) => !t.done).sort((a, b) => a.order - b.order),
    [todos]
  );

  const completedTodos = useMemo(
    () => todos.filter((t) => t.done).sort((a, b) => a.order - b.order),
    [todos]
  );

  const activeIds = useMemo(() => activeTodos.map((t) => t.id), [activeTodos]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = activeTodos.findIndex((t) => t.id === active.id);
      const newIndex = activeTodos.findIndex((t) => t.id === over.id);
      onReorder(oldIndex, newIndex);
    }
  };

  return (
    <div className={styles.list}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={activeIds} strategy={verticalListSortingStrategy}>
          {activeTodos.map((todo) =>
            editingId === todo.id ? (
              <TodoItemEdit
                key={todo.id}
                todo={todo}
                onSave={(text, dueDate) => onSaveEdit(todo.id, text, dueDate)}
                onCancel={onCancelEdit}
              />
            ) : (
              <SortableTodoItem
                key={todo.id}
                todo={todo}
                onToggleDone={() => onToggleDone(todo.id)}
                onEdit={() => onEdit(todo.id)}
                onDelete={() => onDelete(todo.id)}
              />
            )
          )}
        </SortableContext>
      </DndContext>

      <AddTodo onAdd={onAdd} addTodoRef={addTodoRef} />

      {completedTodos.length > 0 && (
        <>
          <div className={styles.divider}>
            <span>Completed ({completedTodos.length})</span>
          </div>
          {completedTodos.map((todo) =>
            editingId === todo.id ? (
              <TodoItemEdit
                key={todo.id}
                todo={todo}
                onSave={(text, dueDate) => onSaveEdit(todo.id, text, dueDate)}
                onCancel={onCancelEdit}
              />
            ) : (
              <SortableTodoItem
                key={todo.id}
                todo={todo}
                onToggleDone={() => onToggleDone(todo.id)}
                onEdit={() => onEdit(todo.id)}
                onDelete={() => onDelete(todo.id)}
                disabled
              />
            )
          )}
        </>
      )}
    </div>
  );
};
