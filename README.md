# Task Manager CLI

A small hard-coded Node.js command-line task manager.
This project is simple and hard-coded, with no database or framework. Tasks are stored in `tasks.json`.

## Run

```bash
node index.js add "task description"
node index.js update id "updated task description"
node index.js delete id
node index.js list
node index.js list todo
node index.js mark-in-progress id
node index.js mark-done id
```
