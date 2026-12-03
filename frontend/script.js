// Change this to your backend URL when deploying to AWS
const API_URL = "http://localhost:5000/api/todos";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const statusMessage = document.getElementById("status-message");
const filterButtons = document.querySelectorAll(".filter-btn");
const todayDate = document.getElementById("today-date");
const totalCount = document.getElementById("total-count");
const activeCount = document.getElementById("active-count");
const completedCount = document.getElementById("completed-count");

let todos = [];
let currentFilter = "all";

todayDate.textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

// ---------- Helpers ----------

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
  if (message) {
    setTimeout(() => {
      statusMessage.textContent = "";
      statusMessage.classList.remove("error");
    }, 3000);
  }
}

async function request(url = API_URL, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

// ---------- CRUD operations ----------

async function loadTodos() {
  try {
    todos = await request();
    render();
  } catch (err) {
    showStatus("Could not load tasks: " + err.message, true);
  }
}

async function createTodo(title) {
  try {
    const newTodo = await request(API_URL, {
      method: "POST",
      body: JSON.stringify({ title, completed: false }),
    });
    todos.unshift(newTodo);
    render();
    showStatus("Task added");
  } catch (err) {
    showStatus("Could not add task: " + err.message, true);
  }
}

async function updateTodo(id, updates) {
  try {
    const updated = await request(`${API_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    todos = todos.map((t) => (t._id === id ? updated : t));
    render();
    showStatus("Task updated");
  } catch (err) {
    showStatus("Could not update task: " + err.message, true);
    render();
  }
}

async function deleteTodo(id) {
  try {
    await request(`${API_URL}/${id}`, { method: "DELETE" });
    todos = todos.filter((t) => t._id !== id);
    render();
    showStatus("Task deleted");
  } catch (err) {
    showStatus("Could not delete task: " + err.message, true);
  }
}

// ---------- Rendering ----------

function getFilteredTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.completed);
  if (currentFilter === "completed") return todos.filter((t) => t.completed);
  return todos;
}

function render() {
  list.innerHTML = "";
  const visible = getFilteredTodos();
  const completed = todos.filter((todo) => todo.completed).length;

  totalCount.textContent = todos.length;
  activeCount.textContent = todos.length - completed;
  completedCount.textContent = completed;

  emptyState.classList.toggle("hidden", visible.length > 0);

  visible.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " completed" : ""}`;
    li.dataset.id = todo._id;

    // Checkbox (mark complete)
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () =>
      updateTodo(todo._id, { completed: checkbox.checked })
    );

    // Title
    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.title;
    text.addEventListener("dblclick", () => startEdit(li, todo));

    // Actions
    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(li, todo));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTodo(todo._id));

    actions.append(editBtn, deleteBtn);
    li.append(checkbox, text, actions);
    list.appendChild(li);
  });
}

// Inline editing
function startEdit(li, todo) {
  li.innerHTML = "";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "edit-input";
  input.value = todo.title;
  input.maxLength = 200;

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn btn-save";
  saveBtn.textContent = "Save";

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "btn btn-cancel";
  cancelBtn.textContent = "Cancel";

  const save = () => {
    const newTitle = input.value.trim();
    if (!newTitle) {
      showStatus("Title cannot be empty", true);
      input.focus();
      return;
    }
    if (newTitle === todo.title) {
      render();
      return;
    }
    updateTodo(todo._id, { title: newTitle });
  };

  saveBtn.addEventListener("click", save);
  cancelBtn.addEventListener("click", render);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") render();
  });

  actions.append(saveBtn, cancelBtn);
  li.append(input, actions);
  input.focus();
}

// ---------- Event listeners ----------

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  createTodo(title);
  input.value = "";
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Initial load
loadTodos();
