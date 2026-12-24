"use server";

const todos = [
  { id: 1, text: "Learn Next.js", completed: false },
  { id: 2, text: "Build a Todo App", completed: true },
  { id: 3, text: "Deploy to Vercel", completed: false },
];

export async function getTodos() {
  return todos;
}

export async function addTodo(data: { text: string }) {
  const newTodo = { id: Date.now(), text: data.text, completed: false };
  todos.push(newTodo);
  return todos;
}

export async function deleteTodo(id: number) {
  const index = todos.findIndex((todo) => todo.id === id);
  if (index !== -1) {
    todos.splice(index, 1);
    return todos;
  } else {
    return { message: "Todo not found", todos };
  }
}

export async function updateTodo(updatedTodo: {
  id: number;
  text: string;
  completed: boolean;
}) {
  const index = todos.findIndex((todo) => todo.id === updatedTodo.id);
  if (index !== -1) {
    todos[index] = updatedTodo;
    return todos;
  } else {
    return { message: "Todo not found", todos };
  }
}
