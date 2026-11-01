// TypeScript describes the shape of a task and the allowed filters.
interface Task {
    id: number;
    text: string;
    completed: boolean;
}
type Filter = 'all' | 'active' | 'completed';

const taskForm = document.getElementById('task-form') as HTMLFormElement;
const taskInput = document.getElementById('task-input') as HTMLInputElement;
const taskList = document.getElementById('task-list') as HTMLUListElement;
const emptyMessage = document.getElementById('empty-message') as HTMLParagraphElement;
const taskCount = document.getElementById('task-count') as HTMLParagraphElement;
const message = document.getElementById('message') as HTMLParagraphElement;
const clearCompleted = document.getElementById('clear-completed') as HTMLButtonElement;
const clearAll = document.getElementById('clear-all') as HTMLButtonElement;
const filterButtons = document.querySelectorAll<HTMLButtonElement>('[data-filter]');

let tasks: Task[] = [];
let currentFilter: Filter = 'all';
let nextId = 1;

function makeButton(text: string, action: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
}

function renderTasks(): void {
    taskList.replaceChildren();
    // filter returns the tasks matching the selected view.
    const visibleTasks = tasks.filter((task) => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    visibleTasks.forEach((task) => {
        const item = document.createElement('li');
        item.className = task.completed ? 'task completed' : 'task';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `task-${task.id}`;
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Complete ${task.text}`);
        checkbox.addEventListener('change', () => {
            task.completed = checkbox.checked;
            renderTasks();
            const replacement = document.getElementById(`task-${task.id}`);
            (replacement || taskInput).focus();
        });

        const label = document.createElement('span');
        label.className = 'task-text';
        // Treat entered text as text, so HTML is never executed.
        label.textContent = task.text;
        label.addEventListener('dblclick', (event) => {
            event.preventDefault();
            editTask(task, item);
        });

        const editButton = makeButton('Edit', () => editTask(task, item));
        editButton.setAttribute('aria-label', `Edit ${task.text}`);
        const deleteButton = makeButton('Delete', () => {
            tasks = tasks.filter((entry) => entry.id !== task.id);
            renderTasks();
            message.textContent = 'Task deleted.';
            taskInput.focus();
        });
        deleteButton.className = 'danger';
        deleteButton.setAttribute('aria-label', `Delete ${task.text}`);
        item.append(checkbox, label, editButton, deleteButton);
        taskList.append(item);
    });

    const remaining = tasks.filter((task) => !task.completed).length;
    taskCount.textContent = `${remaining} ${remaining === 1 ? 'item' : 'items'} left`;
    emptyMessage.hidden = visibleTasks.length > 0;
    emptyMessage.textContent = tasks.length === 0
        ? 'No tasks yet. Add your first task above.'
        : `No ${currentFilter} tasks.`;
    clearCompleted.disabled = !tasks.some((task) => task.completed);
    clearAll.disabled = tasks.length === 0;
    filterButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === currentFilter));
    });
}

function editTask(task: Task, item: HTMLLIElement): void {
    const form = document.createElement('form');
    form.className = 'edit-form';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = task.text;
    input.maxLength = 150;
    input.required = true;
    input.setAttribute('aria-label', 'Edit task text');
    const save = document.createElement('button');
    save.type = 'submit';
    save.textContent = 'Save';
    const cancel = makeButton('Cancel', () => finishEditing());

    function finishEditing(): void {
        renderTasks();
        taskList.querySelector<HTMLButtonElement>(`#task-${task.id} ~ button`)?.focus();
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!input.value.trim()) {
            input.setCustomValidity('Please enter a task.');
            input.reportValidity();
            return;
        }
        task.text = input.value.trim();
        message.textContent = 'Task updated.';
        finishEditing();
    });
    input.addEventListener('input', () => input.setCustomValidity(''));
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') finishEditing();
    });
    form.append(input, save, cancel);
    item.replaceChildren(form);
    input.focus();
    input.select();
}

taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.setCustomValidity('Please enter a task.');
        taskInput.reportValidity();
        return;
    }
    // Spread copies the existing array and adds the new task.
    tasks = [...tasks, { id: nextId++, text, completed: false }];
    taskInput.value = '';
    message.textContent = currentFilter === 'completed'
        ? 'Task added. Select All or Active to see it.' : 'Task added.';
    renderTasks();
    taskInput.focus();
});
taskInput.addEventListener('input', () => taskInput.setCustomValidity(''));

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        currentFilter = button.dataset.filter as Filter;
        message.textContent = '';
        renderTasks();
    });
});
clearCompleted.addEventListener('click', () => {
    tasks = tasks.filter((task) => !task.completed);
    renderTasks();
    message.textContent = 'Completed tasks cleared.';
    taskInput.focus();
});
clearAll.addEventListener('click', () => {
    tasks = [];
    renderTasks();
    message.textContent = 'All tasks cleared.';
    taskInput.focus();
});

renderTasks();
