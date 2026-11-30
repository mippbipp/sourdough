import { convexQuery } from "@convex-dev/react-query";
import { api } from "@sourdough/backend/convex/_generated/api";
import type { Doc, Id } from "@sourdough/backend/convex/_generated/dataModel";
import { Button } from "@sourdough/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@sourdough/ui/components/card";
import { Checkbox } from "@sourdough/ui/components/checkbox";
import { Input } from "@sourdough/ui/components/input";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { Trash2 } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/todos")({
  component: TodosRoute,
});

function TodosRoute() {
  const todosQuery = useSuspenseQuery(convexQuery(api.todos.getAll, {}));
  const todos = todosQuery.data;

  return (
    <div className="mx-auto w-full max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Todo List (Convex)</CardTitle>
          <CardDescription>Manage your tasks efficiently</CardDescription>
        </CardHeader>
        <CardContent>
          <NewTodoForm />

          {todos?.length === 0 ? (
            <p className="py-4 text-center">No todos yet. Add one above!</p>
          ) : (
            <ul className="space-y-2">
              {todos?.map((todo) => (
                <TodoItem key={todo._id} todo={todo} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function NewTodoForm() {
  const [newTodoText, setNewTodoText] = useState("");
  const createTodo = useMutation(api.todos.create);

  const handleAddTodo = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = newTodoText.trim();

    if (text !== "") {
      setNewTodoText("");

      try {
        await createTodo({ text });
      } catch {
        setNewTodoText(text);
      }
    }
  };

  return (
    <form
      className="mb-6 flex items-center space-x-2"
      onSubmit={(e) => {
        void handleAddTodo(e);
      }}
    >
      <Input
        onChange={(e) => setNewTodoText(e.target.value)}
        placeholder="Add a new task..."
        value={newTodoText}
      />
      <Button disabled={newTodoText.trim() === ""} type="submit">
        Add
      </Button>
    </form>
  );
}

function TodoItem({ todo }: { todo: Doc<"todos"> }) {
  const toggleTodo = useMutation(api.todos.toggle);
  const removeTodo = useMutation(api.todos.deleteTodo);

  const handleToggleTodo = async (id: Id<"todos">, completed: boolean) => {
    try {
      await toggleTodo({ completed: !completed, id });
    } catch {
      toast.error("Couldn't update the todo");
    }
  };

  const handleDeleteTodo = async (id: Id<"todos">) => {
    try {
      await removeTodo({ id });
    } catch {
      toast.error("Couldn't delete the todo");
    }
  };

  return (
    <li className="flex items-center justify-between rounded-md border p-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={todo.completed}
          id={`todo-${todo._id}`}
          onCheckedChange={() => {
            void handleToggleTodo(todo._id, todo.completed);
          }}
        />
        <label
          className={todo.completed ? "text-muted-foreground line-through" : ""}
          htmlFor={`todo-${todo._id}`}
        >
          {todo.text}
        </label>
      </div>
      <Button
        aria-label="Delete todo"
        onClick={() => {
          void handleDeleteTodo(todo._id);
        }}
        size="icon"
        variant="ghost"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </li>
  );
}
