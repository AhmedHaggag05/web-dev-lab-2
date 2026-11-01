"use strict";
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyMessage = document.getElementById('empty-message');
const taskCount = document.getElementById('task-count');
const message = document.getElementById('message');
const clearCompleted = document.getElementById('clear-completed');
const clearAll = document.getElementById('clear-all');
const filterButtons = document.querySelectorAll('[data-filter]');
let tasks = [];
let currentFilter = 'all';
let nextId = 1;
function makeButton(text, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
}
function renderTasks() {
    taskList.replaceChildren();
    // filter returns the tasks matching the selected view.
    const visibleTasks = tasks.filter((task) => {
        if (currentFilter === 'active')
            return !task.completed;
        if (currentFilter === 'completed')
            return task.completed;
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
function editTask(task, item) {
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
    function finishEditing() {
        var _a;
        renderTasks();
        (_a = taskList.querySelector(`#task-${task.id} ~ button`)) === null || _a === void 0 ? void 0 : _a.focus();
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
        if (event.key === 'Escape')
            finishEditing();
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
        currentFilter = button.dataset.filter;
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
