# LoomCode

LoomCode is a real-time collaborative code editor. Create a room, share the link, and write, chat and run code together from the browser.

## Features

- Real-time multi-user editing with live coloured cursors and name labels
- Create and join rooms with a Room ID or link, no sign-up needed (guest join)
- Multiple files per room: create, rename, delete, download
- Shared chat, live participants list, join and leave notifications
- Run code (JavaScript, TypeScript, Python, Java, C, C++) with a shared output console and stdin
- Room settings: rename the room, view-only mode
- Interview mode with a problem statement and countdown timer
- Session replay of how a file was written
- Optional accounts (JWT) with a History page
- Personal settings: display name, editor theme, font size, cursor colour
- Starter templates: Hello World, Fibonacci, Two Sum

## Built with

React 19 + Vite, Bootstrap 5.3, React Router, Monaco Editor, Socket.io, Node.js, Express 5, MongoDB Atlas (Mongoose), JWT, Judge0 CE.

## Run it locally

1. Install the packages:

   ```bash
   npm run install:all
   ```

2. Create `backend/.env`:

   ```
   PORT=5000
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=a_long_random_string
   CLIENT_URL=http://localhost:5173
   RUN_MODE=judge0
   JUDGE0_URL=https://ce.judge0.com
   ```

   Set `RUN_MODE=local` to run JavaScript and Python on your own machine instead (not sandboxed, for local use only).

3. Create `frontend/.env`:

   ```
   VITE_API_URL=http://localhost:5000
   VITE_SOCKET_URL=http://localhost:5000
   ```

4. Start both servers from the root folder:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173

## Project structure

```
loomcode/
├── backend/    Express API, Socket.io handlers, Mongoose models
└── frontend/   React app (pages, components, utils)
```

## Author

Yash Kumar. [GitHub](https://github.com/yashhK11) | [LinkedIn](https://www.linkedin.com/in/yashhkumarr)