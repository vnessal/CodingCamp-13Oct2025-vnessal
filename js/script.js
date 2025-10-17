const form = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const dateInput = document.getElementById('date-input');
const todoList = document.getElementById('todo-list');
const filterSelect = document.getElementById('filter-select');
const clearBtn = document.getElementById('clear-btn');

let todos = [];

// Add To-Do
form.addEventListener('submit', e => {
  e.preventDefault();
  const task = taskInput.value.trim();
  const dueDate = dateInput.value;

  if (!task || !dueDate) return alert('Please fill all fields!');
  
  const newTodo = {
    id: Date.now(),
    task,
    dueDate,
    progress: 'Not Started'
  };

  todos.push(newTodo);
  renderTodos();
  form.reset();
});

// Render List
function renderTodos() {
  todoList.innerHTML = '';

  if (todos.length === 0) {
    todoList.innerHTML = `<tr><td colspan="4" class="px-4 py-4 text-center text-gray-500">No tasks yet</td></tr>`;
    return;
  }

  todos.forEach(todo => {
    const tr = document.createElement('tr');
    tr.classList.add('border-b', 'hover:bg-gray-50');

    tr.innerHTML = `
      <td class="px-4 py-2">${escapeHtml(todo.task)}</td>
      <td class="px-4 py-2">${todo.dueDate}</td>
      <td class="px-4 py-2">${escapeHtml(todo.progress)}</td>
      <td class="px-4 py-2 text-center space-x-2">
        <button class="edit-btn bg-yellow-400 hover:bg-yellow-500 text-white px-2 py-1 rounded" data-id="${todo.id}">Edit</button>
        <button class="delete-btn bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded" data-id="${todo.id}">Delete</button>
      </td>
    `;
    todoList.appendChild(tr);
  });
}

// simple HTML escape to avoid breaking markup when editing content
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Edit / Delete Actions
todoList.addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (e.target.classList.contains('delete-btn')) {
    todos = todos.filter(t => t.id != id);
    renderTodos();
  } else if (e.target.classList.contains('edit-btn')) {
    editTodo(id);
  }
});

// Edit Function (task + progress)
function editTodo(id) {
  const todoIndex = todos.findIndex(t => t.id == id);
  if (todoIndex === -1) return;
  const todo = todos[todoIndex];

  // find the row that contains the button with this data-id
  const row = [...todoList.children].find(tr => tr.querySelector(`[data-id="${id}"]`));
  if (!row) return;

  // build edit markup with controlled widths to avoid collisions
  row.innerHTML = `
    <td class="px-4 py-2" style="min-width:220px">
      <input type="text" id="edit-task" value="${escapeHtml(todo.task)}" class="border rounded p-1 w-full">
    </td>
    <td class="px-4 py-2" style="min-width:120px">${todo.dueDate}</td>
    <td class="px-4 py-2" style="min-width:140px">
      <select id="edit-progress" class="border rounded p-1 w-full">
        <option ${todo.progress === 'Not Started' ? 'selected' : ''}>Not Started</option>
        <option ${todo.progress === 'In Progress' ? 'selected' : ''}>In Progress</option>
        <option ${todo.progress === 'Completed' ? 'selected' : ''}>Completed</option>
      </select>
    </td>
    <td class="px-4 py-2 text-center">
      <div class="inline-flex gap-2">
        <button class="save-btn bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded" data-id="${id}">Save</button>
        <button class="cancel-btn bg-gray-400 hover:bg-gray-500 text-white px-3 py-1 rounded" data-id="${id}">Cancel</button>
      </div>
    </td>
  `;

  // Save or Cancel
  row.querySelector('.save-btn').addEventListener('click', () => {
    const newTask = row.querySelector('#edit-task').value.trim();
    const newProgress = row.querySelector('#edit-progress').value;
    if (!newTask) return alert('Task name cannot be empty!');
    todos[todoIndex].task = newTask;
    todos[todoIndex].progress = newProgress;
    renderTodos();
  });

  row.querySelector('.cancel-btn').addEventListener('click', renderTodos);
}

// Filter select: sort by choices (date/task asc/desc)
filterSelect.addEventListener('change', () => {
  const value = filterSelect.value;
  if (value === 'none') {
    // do nothing (keep original insertion order)
    renderTodos();
    return;
  }

  const copy = [...todos];
  switch (value) {
    case 'date-asc':
      copy.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
      break;
    case 'date-desc':
      copy.sort((a,b) => new Date(b.dueDate) - new Date(a.dueDate));
      break;
    case 'task-asc':
      copy.sort((a,b) => a.task.localeCompare(b.task, undefined, {sensitivity: 'base'}));
      break;
    case 'task-desc':
      copy.sort((a,b) => b.task.localeCompare(a.task, undefined, {sensitivity: 'base'}));
      break;
    default:
      break;
  }

  // render using sorted copy (without mutating original list order)
  todoList.innerHTML = '';
  copy.forEach(todo => {
    const tr = document.createElement('tr');
    tr.classList.add('border-b', 'hover:bg-gray-50');

    tr.innerHTML = `
      <td class="px-4 py-2">${escapeHtml(todo.task)}</td>
      <td class="px-4 py-2">${todo.dueDate}</td>
      <td class="px-4 py-2">${escapeHtml(todo.progress)}</td>
      <td class="px-4 py-2 text-center space-x-2">
        <button class="edit-btn bg-yellow-400 hover:bg-yellow-500 text-white px-2 py-1 rounded" data-id="${todo.id}">Edit</button>
        <button class="delete-btn bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded" data-id="${todo.id}">Delete</button>
      </td>
    `;
    todoList.appendChild(tr);
  });
});

// Delete All
clearBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to delete all tasks?')) {
    todos = [];
    renderTodos();
  }
});
