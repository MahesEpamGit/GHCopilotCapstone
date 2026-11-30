const list = document.querySelector('#todo-list');
const filter = document.querySelector('#status-filter');
const message = document.querySelector('#message');
const emptyState = document.querySelector('#empty-state');
const count = document.querySelector('#task-count');
const editDialog = document.querySelector('#edit-dialog');
let loadSequence = 0;

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error?.message || 'The request could not be completed.');
  }
  return response.status === 204 ? null : response.json();
}

function showMessage(text = '') {
  message.textContent = text;
  message.hidden = !text;
}

function addText(parent, tagName, className, value) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = value;
  parent.append(element);
  return element;
}

function renderTodo(todo) {
  const item = document.createElement('li');
  item.className = `todo-card${todo.completed ? ' completed' : ''}`;

  const checkbox = document.createElement('input');
  checkbox.className = 'todo-checkbox';
  checkbox.type = 'checkbox';
  checkbox.checked = Boolean(todo.completed);
  checkbox.setAttribute('aria-label', `Mark ${todo.title} ${todo.completed ? 'active' : 'completed'}`);
  checkbox.addEventListener('change', async () => {
    try {
      await requestJson(`/api/todos/${todo.id}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: checkbox.checked }),
      });
      await loadTodos();
    } catch (error) {
      checkbox.checked = !checkbox.checked;
      showMessage(error.message);
    }
  });
  item.append(checkbox);

  const content = document.createElement('div');
  content.className = 'todo-content';
  addText(content, 'p', 'todo-title', todo.title);
  if (todo.description) addText(content, 'p', 'todo-description', todo.description);

  const meta = document.createElement('div');
  meta.className = 'todo-meta';
  const priorityClass = todo.priority === 'high' ? 'priority-high' : todo.priority === 'low' ? 'priority-low' : '';
  addText(meta, 'span', `priority ${priorityClass}`.trim(), todo.priority);
  addText(meta, 'span', '', `Added ${new Date(todo.created_at).toLocaleDateString()}`);
  content.append(meta);
  item.append(content);

  const actions = document.createElement('div');
  actions.className = 'todo-actions';
  const edit = addText(actions, 'button', 'text-button', 'Edit');
  edit.type = 'button';
  edit.addEventListener('click', () => openEditDialog(todo));
  const remove = addText(actions, 'button', 'text-button delete', 'Delete');
  remove.type = 'button';
  remove.addEventListener('click', async () => {
    if (!window.confirm(`Delete "${todo.title}"?`)) return;
    try {
      await requestJson(`/api/todos/${todo.id}`, { method: 'DELETE' });
      await loadTodos();
    } catch (error) {
      showMessage(error.message);
    }
  });
  item.append(actions);
  return item;
}

async function loadTodos() {
  const requestSequence = ++loadSequence;
  showMessage();
  try {
    const todos = await requestJson(`/api/todos?status=${encodeURIComponent(filter.value)}`);
    if (requestSequence !== loadSequence) return;
    list.replaceChildren(...todos.map(renderTodo));
    count.textContent = `${todos.length} ${todos.length === 1 ? 'task' : 'tasks'}`;
    emptyState.hidden = todos.length !== 0;
  } catch (error) {
    if (requestSequence !== loadSequence) return;
    list.replaceChildren();
    emptyState.hidden = true;
    showMessage(error.message);
  }
}

function openEditDialog(todo) {
  document.querySelector('#edit-id').value = todo.id;
  document.querySelector('#edit-title').value = todo.title;
  document.querySelector('#edit-description').value = todo.description;
  document.querySelector('#edit-priority').value = todo.priority;
  editDialog.showModal();
  document.querySelector('#edit-title').focus();
}

document.querySelector('#create-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  try {
    await requestJson('/api/todos', {
      method: 'POST',
      body: JSON.stringify({
        title: values.get('title'),
        description: values.get('description'),
        priority: values.get('priority'),
      }),
    });
    form.reset();
    await loadTodos();
    document.querySelector('#new-title').focus();
  } catch (error) {
    showMessage(error.message);
  }
});

document.querySelector('#edit-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = new FormData(event.currentTarget);
  try {
    await requestJson(`/api/todos/${values.get('id')}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: values.get('title'),
        description: values.get('description'),
        priority: values.get('priority'),
      }),
    });
    editDialog.close();
    await loadTodos();
  } catch (error) {
    showMessage(error.message);
  }
});

document.querySelector('#cancel-edit').addEventListener('click', () => editDialog.close());
document.querySelector('#close-dialog').addEventListener('click', () => editDialog.close());
filter.addEventListener('change', loadTodos);
loadTodos();
