"use client";

import { FormEvent, useState, useEffect } from "react";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

export default function Home() {
  const [todoText, setTodoText] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);

  async function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = todoText.trim();

    if (!text) return;

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text, completed: false }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to add todo");
      }
      setTodos(data);
      setTodoText("");
    } catch (error) {
      console.error("Error adding todo:", error);
    }
  }

  async function toggleTodo(id: number) {

    
    const todo = todos.find((todo) => todo.id === id);
    if (!todo) return;
    const updatedTodo = { ...todo, completed: !todo.completed }; 
    try {
      const response = await fetch("/api/todos", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedTodo),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update todo");
      }
      setTodos(data);

    } catch (error) {
      console.error("Error updating todo:", error);
    }
  }

 async function deleteTodo(id: number) {

    try{
      const response = await fetch(`/api/todos?id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      console.log(data)
      setTodos(data);
    }catch(error){
      console.error("Error deleting todo:", error);
    }
  }

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch("/api/todos");
        if (!response.ok) {
          throw new Error("Failed to fetch todos");
        }
        const data = await response.json();
        setTodos(data);
      } catch (error) {
        console.error("Error fetching todos:", error);
      }
    };

    fetchTodos();
  }, []);

  return (
    <main className="min-h-screen bg-[#f4f1ea] px-5 py-12 text-slate-950 sm:px-8">
      <section className="mx-auto w-full max-w-2xl">
        <header className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-[#e65f38]">
            Daily focus
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            My todos
          </h1>
        </header>

        <form
          onSubmit={addTodo}
          className="mb-8 flex flex-col gap-3 rounded-2xl border-2 border-slate-950 bg-white p-3 shadow-[5px_5px_0_#1e293b] sm:flex-row"
        >
          <label htmlFor="todo" className="sr-only">
            Todo text
          </label>
          <input
            id="todo"
            value={todoText}
            onChange={(event) => setTodoText(event.target.value)}
            placeholder="What needs to be done?"
            className="min-w-0 flex-1 rounded-xl px-4 py-3 text-base outline-none placeholder:text-slate-400 focus:bg-[#fff9e8]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#e65f38] px-6 py-3 font-bold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Add todo
          </button>
        </form>

        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-bold">Todo list</h2>
          <span className="text-sm text-slate-500">
            {todos.length} {todos.length === 1 ? "item" : "items"}
          </span>
        </div>

        {todos.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 py-12 text-center text-slate-500">
            No todos yet. Add one above.
          </div>
        ) : (
          <ul className="space-y-3">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 rounded-2xl border-2 border-slate-950 bg-white p-3"
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={
                    todo.completed
                      ? "Mark todo incomplete"
                      : "Mark todo complete"
                  }
                  className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-slate-950 ${todo.completed ? "bg-[#83c5be]" : "bg-white"}`}
                >
                  {todo.completed && (
                    <span aria-hidden="true" className="text-sm font-black">
                      ✓
                    </span>
                  )}
                </button>
                <span
                  className={`min-w-0 flex-1 break-words ${todo.completed ? "text-slate-400 line-through" : "text-slate-950"}`}
                >
                  {todo.text}
                </span>
                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`Delete ${todo.text}`}
                  className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
