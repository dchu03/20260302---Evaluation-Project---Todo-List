const API = (() => {
  const baseURL = "https://dummyjson.com/todos";
  function getTodos() {
    //fetch todos
    return fetch(baseURL).then((res) => res.json());
  }
  function addTodo(text) {
    //use post to add todo
    return fetch(`${baseURL}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        todo: text,
        completed: false,
        userId: 1,
      }),
    }).then((res) => res.json());
  }
  function deleteTodo(id) {
    //use delete to remove todo
    return fetch(`${baseURL}/${id}`, {
      method: "DELETE",
    }).then((res) => res.json());
  }
  function updateTodo(id, data) {
    //use put to update todo
    return fetch(`${baseURL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json());
  }
  return { getTodos, addTodo, deleteTodo, updateTodo };
})();

const View = (() => {
  const pendingList = document.getElementById("pending-list");
  const completedList = document.getElementById("completed-list");

  function createTodoElement(todo) {
    //structure of todo element
    const li = document.createElement("li");
    li.dataset.id = todo.id;

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.todo;

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "toggle";
    toggleBtn.textContent = todo.completed ? "←" : "→"; //change text based on status

    const editBtn = document.createElement("button");
    editBtn.className = "edit";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "Delete";

    const rightActions = document.createElement("div");
    rightActions.className = "todo-actions";

    if (todo.completed) {
      //align buttons depending on status
      toggleBtn.classList.add("toggle-left");
      rightActions.append(editBtn, deleteBtn);
      li.append(toggleBtn, span, rightActions);
    } else {
      rightActions.append(editBtn, deleteBtn, toggleBtn);
      li.append(span, rightActions);
    }
    return li;
  }

  function render(todos) {
    pendingList.replaceChildren();
    completedList.replaceChildren();

    todos.forEach((todo) => {
      //create element for each todo
      const el = createTodoElement(todo);

      if (todo.completed) {
        completedList.append(el);
      } else {
        pendingList.append(el);
      }
    });
  }

  return {
    render,
    pendingList,
    completedList,
  };
})();

const Model = (() => {
  class State {
    constructor() {
      this.todos = [];
    }

    setTodos(todos) {
      this.todos = todos;
    }

    addTodo(todo) {
      this.todos.push(todo);
    }

    deleteTodo(id) {
      //filter out deleted todo
      this.todos = this.todos.filter((t) => t.id !== id);
    }

    toggleTodo(id) {
      //filter for toggled todo and change status
      const todo = this.todos.find((t) => t.id === id);
      todo.completed = !todo.completed;
    }

    editTodo(id, text) {
      //filter for edited todo and change text
      const todo = this.todos.find((t) => t.id === id);
      todo.todo = text;
    }
  }

  return { State };
})();

const Controller = ((view, model, api) => {
  const state = new model.State();

  const input = document.getElementById("todo-input");
  const addBtn = document.getElementById("add-btn");

  function init() {
    api.getTodos().then((data) => {
      state.setTodos(data.todos);
      view.render(state.todos);
    });
  }

  function addTodo() {
    const text = input.value.trim();
    if (!text) return; //prevent adding empty todos

    api.addTodo(text).then((todo) => {
      state.addTodo(todo);
      view.render(state.todos);
    });

    input.value = "";
  }

  function deleteTodo(id) {
    api.deleteTodo(id).then(() => {
      state.deleteTodo(id);
      view.render(state.todos);
    });
  }

  function toggleTodo(id) {
    state.toggleTodo(id);

    api.updateTodo(id, {
      completed: state.todos.find((t) => t.id === id).completed,
    });

    view.render(state.todos);
  }

  function editTodo(li) {
    const span = li.querySelector(".todo-text");
    const id = Number(li.dataset.id);

    const newText = prompt("Edit todo:", span.textContent);

    if (!newText) return;

    api.updateTodo(id, { todo: newText });

    state.editTodo(id, newText);

    view.render(state.todos);
  }

  function handleClick(e) {
    //event delegation to handle clicks
    const li = e.target.closest("li");
    if (!li) return;

    const id = Number(li.dataset.id);

    if (e.target.classList.contains("delete")) {
      deleteTodo(id);
    }

    if (e.target.classList.contains("toggle")) {
      toggleTodo(id);
    }

    if (e.target.classList.contains("edit")) {
      editTodo(li);
    }
  }

  function setupEvents() {
    addBtn.addEventListener("click", addTodo);
    //adding listeners to both lists for event delegation
    view.pendingList.addEventListener("click", handleClick);
    view.completedList.addEventListener("click", handleClick);
  }

  init();
  setupEvents();
})(View, Model, API);
