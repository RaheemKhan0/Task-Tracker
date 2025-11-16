async function loadTasks() {
  const tasks = await fetch("/tasks", {
    method: "GET",
  });
  const data = await tasks.json();
  console.log(`data : ${data}`);
  renderTasks(data);
}

function renderTasks(tasks = []) {
  const list = document.getElementById("task-list");
  list.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.textContent = `${task.title} - ${task.status} - ${task.description}`;
    list.appendChild(li);
  });
}

loadTasks();
