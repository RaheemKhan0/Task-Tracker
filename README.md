# Task Tracker

This playground project is a lightweight CRUD server and static frontend built with vanilla Node.js. The backend uses the built-in `http` module to expose a small REST API (`GET /tasks`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id`) while serving `index.html` for the root route. For now, tasks live in memory, which keeps things simple and makes it easy to inspect how requests flow through the server without the complexity of a database.

The browser side is intentionally minimal as well: a basic HTML page plus a `script.js` that fetches tasks and renders the list. This setup gives a clear view of how the Fetch API interacts with a Node server, how JSON responses are consumed, and how DOM updates reflect server data.

Altogether, the app exists as a learning tool to dig deeper into Node.js fundamentals (routing, request parsing, responses, CORS headers) and core JavaScript concepts (async/await, DOM manipulation). Use it as a sandbox to experiment, break things, and iterate while building an intuition for how client and server code fit together.
