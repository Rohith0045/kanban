import { v4 as uuidv4 } from 'uuid';

export const initialData = {
    columns: {
        'col-1': {
            id: 'col-1',
            title: 'To Do',
            taskIds: ['task-1', 'task-2', 'task-3'],
        },
        'col-2': {
            id: 'col-2',
            title: 'In Progress',
            taskIds: ['task-4'],
        },
        'col-3': {
            id: 'col-3',
            title: 'Done',
            taskIds: [],
        },
    },
    tasks: {
        'task-1': { id: 'task-1', content: 'Research competitors' },
        'task-2': { id: 'task-2', content: 'Draft project proposal' },
        'task-3': { id: 'task-3', content: 'Design system architecture' },
        'task-4': { id: 'task-4', content: 'Initialize repository' },
    },
    columnOrder: ['col-1', 'col-2', 'col-3'],
};
