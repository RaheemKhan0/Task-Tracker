import { readFileSync, writeFile } from "fs";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
const PORT = process.env.PORT || 3000;

// For now we'll store tasks here (later: MongoDB)
let tasks = [];
let nextId = 1;

const server = createServer((req, res) => {
  // Basic CORS + JSON headers so frontend can talk later
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const { method, url } = req;

  // --- ROUTING LOGIC ---

  if (url == "/" && method == "GET") {
    const fileName = fileURLToPath(import.meta.url);
    const dirName = path.dirname(fileName);
    const file = readFileSync(path.join(dirName, "index.html"));
    res.writeHead(200, {
      "content-type": "text/html",
    });
    return res.end(file);
  }

  if (url === "/tasks" && method === "GET") {
    // List all tasks
    res.writeHead(200);
    return res.end(JSON.stringify(tasks));
  }

  if (url === "/tasks" && method === "POST") {
    // Create a new task
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const data = JSON.parse(body || "{}");
        const { title, description = "", status = "pending" } = data;

        if (!title) {
          res.writeHead(400);
          return res.end(JSON.stringify({ error: "Title is required" }));
        }

        const newTask = {
          id: nextId++,
          title,
          description,
          status, // 'pending' | 'completed'
        };

        tasks.push(newTask);
        writeFile("tasks.json", JSON.stringify(tasks));

        res.writeHead(201);
        res.end(JSON.stringify(newTask));
      } catch (err) {
        console.error(err);
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Invalid JSON body" }));
      }
    });

    return;
  }

  // Match routes like /tasks/1, /tasks/2, etc.
  if (url.startsWith("/tasks/") && (method === "PUT" || method === "DELETE")) {
    const parts = url.split("/");
    const idStr = parts[2];
    const id = Number(idStr);

    const taskIndex = tasks.findIndex((t) => t.id === id);
    if (taskIndex === -1) {
      res.writeHead(404);
      return res.end(JSON.stringify({ error: "Task not found" }));
    }

    if (method === "DELETE") {
      const deleted = tasks[taskIndex];
      tasks.splice(taskIndex, 1);
      res.writeHead(200);
      return res.end(JSON.stringify({ message: "Deleted", task: deleted }));
    }

    if (method === "PUT") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString();
      });

      req.on("end", () => {
        try {
          const data = JSON.parse(body || "{}");
          const task = tasks[taskIndex];

          if (data.title !== undefined) task.title = data.title;
          if (data.description !== undefined)
            task.description = data.description;
          if (data.status !== undefined) task.status = data.status;

          res.writeHead(200);
          res.end(JSON.stringify(task));
        } catch (err) {
          console.error(err);
          res.writeHead(400);
          res.end(JSON.stringify({ error: "Invalid JSON body" }));
        }
      });

      return;
    }
  }

  // Fallback route
  res.writeHead(404);
  res.end(JSON.stringify({ error: "Route not found" }));
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
