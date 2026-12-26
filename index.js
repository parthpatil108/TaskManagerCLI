const fs = require("fs");

//Load the tasks from JSON into a array
function loadTasks() {
  //Cheak if the json file exist, if doesn't create it with a empty array.
  if (!fs.existsSync("tasks.json")) {
    try {
      fs.writeFileSync("./tasks.json", JSON.stringify([]), "utf8");
    } catch (err) {
      console.error(`Could not create tasks.json: ${err.message}`);
    }
  }

  //read the json file
  const data = fs.readFileSync("./tasks.json", "utf8");

  //check it trimmed if its empty, write a empty array in it and return that empty array as loaded tasks
  if (data.trim() === "") {
    fs.writeFileSync("./tasks.json", JSON.stringify([]), "utf8");
    return [];
  }

  //return the data parsed into an array
  return JSON.parse(data);
}

//Save the tasks array in the .json file
function saveTasks(tasks) {
  try {
    fs.writeFileSync("./tasks.json", JSON.stringify(tasks, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error(`Could not save tasks: ${err.message}`);
    return false;
  }
}

//Add tasks
function addTask(text) {
  //trim the text to ignore the empty spaces
  text = text.trim();

  //if the task text is empty then display the error and return nothing
  if (!text) {
    console.log("Please provide a task description.");
    return;
  }

  //Load the tasks into an array
  let tasks = loadTasks();
  const timeStamp = new Date().toISOString();

  //construct the task object
  const task = {
    //creating custom ids by getting the max id from the entire array and incrementing it by 1 for the next id
    id: Math.max(...tasks.map((task) => task.id), 0) + 1,
    description: text,
    status: "todo",
    createdAt: timeStamp,
    updatedAt: timeStamp,
  };

  //push the newly created task in the tasks array, save them and log a message.
  tasks.push(task);
  if (!saveTasks(tasks)) {
    console.error(`Failed to save the changes, please try again.`);
    return;
  }
  console.log(`Added task #${task.id}: "${task.description}"`);
}

//List the tasks
function listTasks(status) {
  //Load the tasks
  let tasks = loadTasks();

  //check if the array is empty, then return
  if (tasks.length === 0) {
    console.log("There are no tasks to show.");
    return;
  }

  //console the table based on the status
  if (!status) {
    console.table(tasks, ["id", "description", "status"]);
  } else if (
    status === "done" ||
    status === "todo" ||
    status === "in-progress"
  ) {
    const temp = tasks.filter((task) => task.status === status);

    //if there are no tasks with required status code
    if (temp.length === 0) {
      console.log(`There are no tasks marked "${status}".`);
      return;
    }

    console.table(temp, ["id", "description", "status"]);
  } else {
    //otherwise an error message
    console.error(
      `Unknown status "${status}". Choose: todo, in-progress, or done.`,
    );
  }
}

//update the task description
function updateTask(id, text) {
  const tasks = loadTasks();
  const updateTask = tasks.find((task) => task.id === id);

  if (!updateTask) {
    console.error(`Task #${id} was not found.`);
    return;
  }

  if (!text || !text.trim()) {
    console.error("Please provide a new task description.");
    return;
  }

  text = text.trim();

  updateTask.description = text;
  updateTask.updatedAt = new Date().toISOString();
  if (!saveTasks(tasks)) {
    console.error(`Failed to save the changes, please try again.`);
    return;
  }
  console.log(`Updated task #${id}: "${updateTask.description}"`);
}

function deleteTask(id) {
  let tasks = loadTasks();

  if (!tasks.find((task) => task.id === id)) {
    console.error(`Task #${id} was not found.`);
    return;
  }

  tasks = tasks.filter((task) => task.id !== id);
  if (!saveTasks(tasks)) {
    console.error(`Failed to save the changes, please try again.`);
    return;
  }
  console.log(`Deleted task #${id}.`);
}

function updateStatus(id, status) {
  const tasks = loadTasks();
  const updateTask = tasks.find((task) => task.id === id);

  if (!updateTask) {
    console.error(`Task #${id} was not found.`);
    return;
  }

  updateTask.status = status;
  updateTask.updatedAt = new Date().toISOString();
  if (!saveTasks(tasks)) {
    console.error(`Failed to save the changes, please try again.`);
    return;
  }
  console.log(`Task #${id} moved to "${status}".`);
}

const op = process.argv[2];

switch (op) {
  case "add":
    addTask(process.argv.slice(3).join(" "));
    break;

  case "update":
    updateTask(Number(process.argv[3]), process.argv[4]);
    break;

  case "delete":
    deleteTask(Number(process.argv[3]));
    break;

  case "list":
    const status = process.argv[3];
    listTasks(status);
    break;

  case "mark-done":
    updateStatus(Number(process.argv[3]), "done");
    break;

  case "mark-in-progress":
    updateStatus(Number(process.argv[3]), "in-progress");
    break;

  default:
    console.error(
      'Unknown command. Try "add", "update", "delete", "list", "mark-done", or "mark-in-progress".',
    );
}
