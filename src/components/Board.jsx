import React, { useContext } from 'react';
import { BoardContext } from '../context/BoardContext';
import Column from './Column';
import { DndContext, closestCorners, DragOverlay, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';

const Board = () => {
    const { data, updateData, addColumn } = useContext(BoardContext);
    const [activeId, setActiveId] = React.useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    const findColumn = (id) => {
        if (data.columns[id]) return id;
        return Object.keys(data.columns).find((key) =>
            data.columns[key].taskIds.includes(id)
        );
    };

    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const sourceColumnId = findColumn(activeId);
        const destColumnId = findColumn(overId);

        if (!sourceColumnId || !destColumnId) return;

        if (sourceColumnId === destColumnId) {
            // Reordering within the same column
            const column = data.columns[sourceColumnId];
            const oldIndex = column.taskIds.indexOf(activeId);
            const newIndex = column.taskIds.indexOf(overId);

            const newTaskIds = arrayMove(column.taskIds, oldIndex, newIndex);

            const newData = {
                ...data,
                columns: {
                    ...data.columns,
                    [sourceColumnId]: {
                        ...column,
                        taskIds: newTaskIds,
                    },
                },
            };

            updateData(newData);
        } else {
            // Moving between columns
            const sourceColumn = data.columns[sourceColumnId];
            const destColumn = data.columns[destColumnId];

            const sourceTaskIds = [...sourceColumn.taskIds];
            const destTaskIds = [...destColumn.taskIds];

            // Remove from source
            sourceTaskIds.splice(sourceTaskIds.indexOf(activeId), 1);

            // Add to destination
            let newIndex;
            if (overId === destColumnId) {
                // Dropped on the column container (append to end)
                newIndex = destTaskIds.length;
            } else {
                // Dropped on a task in the destination column
                const isBelowOverItem =
                    active.rect.current.translated &&
                    active.rect.current.translated.top > over.rect.top + over.rect.height;

                const modifier = isBelowOverItem ? 1 : 0;
                newIndex = destTaskIds.indexOf(overId) + modifier;
                // Simple index fallback if modifier logic is flaky, typical dnd-kit sortable reorder approach:
                newIndex = destTaskIds.indexOf(overId);
            }

            // Safety check (if newIndex is -1, append)
            if (newIndex < 0) newIndex = destTaskIds.length;

            destTaskIds.splice(newIndex, 0, activeId);

            const newData = {
                ...data,
                columns: {
                    ...data.columns,
                    [sourceColumnId]: {
                        ...sourceColumn,
                        taskIds: sourceTaskIds,
                    },
                    [destColumnId]: {
                        ...destColumn,
                        taskIds: destTaskIds,
                    },
                },
            };

            updateData(newData);
        }
    };

    // Need to handle DragOver for smoother inter-column movement visualization?
    // For now, handleDragEnd is sufficient for functional logic.

    const handleAddColumn = () => {
        const title = prompt("Enter column name:");
        if (title) {
            addColumn(title);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="board">
                {data.columnOrder.map((columnId) => {
                    const column = data.columns[columnId];
                    const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

                    return <Column key={column.id} column={column} tasks={tasks} />;
                })}

                <div className="add-column-container">
                    <button className="add-column-btn" onClick={handleAddColumn}>
                        + Add Column
                    </button>
                </div>
            </div>
            <DragOverlay>
                {activeId ? <TaskCard task={data.tasks[activeId]} /> : null}
            </DragOverlay>
        </DndContext>
    );
};

export default Board;
