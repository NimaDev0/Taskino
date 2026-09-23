const todoForm = document.querySelector(".todo-form");
const todoInput = document.querySelector(".task-input");
const todoList = document.querySelector(".task-list");
const emptyState = document.querySelector(".empty-state");
const statsDisplay = document.querySelector(".footer-stats span");
const dateDisplay = document.querySelector(".date-display");
const timeDisplay = document.querySelector(".time-display");
const timeDisplayTop = document.querySelector("#current-time-top");

document.addEventListener("DOMContentLoaded", () => {
  render();
  updateDateTime();
  setInterval(updateDateTime, 1000);
});



function updateTimeTop() {
  const now = new Date();

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  timeDisplayTop.textContent = `${hours}:${minutes}`;
}

function updateDateTime() {
  const now = new Date();

  if (dateDisplay) {
    const options = { year: 'numeric', month: 'long', day: 'numeric', calendar: 'persian' };
    dateDisplay.textContent = new Intl.DateTimeFormat('fa-IR', options).format(now);
  }

  if (timeDisplay) {
    timeDisplay.textContent = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = todoInput.value.trim();
  if (!title) return;

  const todos = getTodos();
  if (todos.some((t) => t.title === title)) {
    alert("این کار قبلاً اضافه شده است!");
    return;
  }

  const newTodo = {
    id: crypto.randomUUID(),
    title,
    isCompleted: false,
  };

  saveTodo(newTodo);
  todoInput.value = "";
  render();
});

todoList.addEventListener("click", (e) => {
  const target = e.target;
  const card = target.closest(".task-card");
  if (!card) return;
  const todoId = card.dataset.id;

  if (target.closest(".check-input")) {
    toggleTodo(todoId);
  } else if (target.closest(".delete-btn")) {
    deleteTodo(todoId);
  } else if (target.closest(".edit-btn")) {
    enableEditMode(todoId);
  }
});

function render() {
  const todos = getTodos();
  emptyState.style.display = todos.length === 0 ? "block" : "none";
  const remaining = todos.filter(t => !t.isCompleted).length;
  statsDisplay.textContent = `${remaining} کار باقی مانده`;

  todoList.innerHTML = todos
    .map(
      (todo) => `
      <li class="task-card" data-id="${todo.id}">
        <label class="checkbox">
          <input class="check-input" type="checkbox" ${todo.isCompleted ? "checked" : ""} />
          <span class="box"></span>
        </label>
        <span class="task-text ${todo.isCompleted ? "done" : ""}" contenteditable="false">${todo.title}</span>
        <button class="edit-btn">ویرایش</button>
        <button class="delete-btn">حذف</button>
      </li>`
    )
    .join("");
}

function getTodos() {
  return JSON.parse(localStorage.getItem("todos")) || [];
}

function saveTodo(todo) {
  const todos = getTodos();
  todos.push(todo);
  localStorage.setItem("todos", JSON.stringify(todos));
}

function toggleTodo(id) {
  const todos = getTodos();
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.isCompleted = !todo.isCompleted;
    localStorage.setItem("todos", JSON.stringify(todos));
    render();
  }
}

function deleteTodo(id) {
  let todos = getTodos();
  todos = todos.filter((t) => t.id !== id);
  localStorage.setItem("todos", JSON.stringify(todos));
  render();
}

function enableEditMode(id) {
  const card = todoList.querySelector(`[data-id="${id}"]`);
  const textSpan = card.querySelector(".task-text");

  textSpan.contentEditable = true;
  textSpan.focus();

  textSpan.onblur = () => saveEdit(id, textSpan.textContent);
  textSpan.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      textSpan.blur();
    }
  };
}

function saveEdit(id, newTitle) {
  const todos = getTodos();
  const todo = todos.find((t) => t.id === id);
  if (todo && todo.title !== newTitle) {
    todo.title = newTitle;
    localStorage.setItem("todos", JSON.stringify(todos));
    render();
  } else {
    render();
  }
}

updateTimeTop();
setInterval(updateTimeTop, 1000);
