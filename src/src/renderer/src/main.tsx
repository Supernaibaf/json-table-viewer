import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@/components/ui/button";
import "./style.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="space-y-4 p-8">
      <h1 className="text-2xl font-bold">Hello, world!</h1>
      <p>Welcome to JSON Table Viewer.</p>
      <Button type="button" onClick={() => setCount((current) => current + 1)}>
        Count: {count}
      </Button>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
