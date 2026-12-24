import { NextRequest, NextResponse } from "next/server";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
};

const todos: Todo[] = [];

export async function GET() {
  return NextResponse.json(todos);
}

export async function POST(request: NextRequest) {
  const newTodo = await request.json();
  const text = typeof newTodo?.text === "string" ? newTodo.text.trim() : "";

  if (!text) {
    return NextResponse.json(
      { message: "Todo text is required" },
      { status: 400 },
    );
  }

  const todo: Todo = {
    id: Date.now(),
    text,
    completed: newTodo.completed === true,
  };
  todos.push(todo);

  return NextResponse.json(todos, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = parseInt(searchParams.get("id") || "", 10);

  const todoIndex = todos.findIndex((todo) => todo.id === id);
  if (todoIndex === -1) {
    return NextResponse.json({ message: "Todo not found" }, { status: 404 });
  }

  todos.splice(todoIndex, 1);
  return NextResponse.json(todos);
}

export async function PUT(request: NextRequest) {
  const updatedTodo = await request.json();
  const id =
    typeof updatedTodo?.id === "number"
      ? updatedTodo.id
      : Number(updatedTodo?.id);

  if (!Number.isInteger(id)) {
    return NextResponse.json(
      { message: "A valid todo id is required" },
      { status: 400 },
    );
  }

  const todo = todos.find((item) => item.id === id);
  if (!todo) {
    return NextResponse.json({ message: "Todo not found" }, { status: 404 });
  }

  if (typeof updatedTodo.text === "string") {
    const text = updatedTodo.text.trim();
    if (!text) {
      return NextResponse.json(
        { message: "Todo text cannot be empty" },
        { status: 400 },
      );
    }
    todo.text = text;
  }

  if (typeof updatedTodo.completed === "boolean") {
    todo.completed = updatedTodo.completed;
  }

  return NextResponse.json(todos);
}
