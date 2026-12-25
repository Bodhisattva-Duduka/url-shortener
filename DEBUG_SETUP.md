# Debugging an Express + TypeScript App

**This project:** `tsx` runs `server/src/server.ts`. The API listens on port **3000**; VS Code’s Node Inspector uses **9229**. Run the commands below from the repository root.

## Start debugging

1. Open the project folder in VS Code.
2. In a VS Code terminal, run:
    
    ```
    npm run debug:inspect
    ```
    
3. Wait for **“Debugger listening…”**, **“MongoDB connected successfully”**, and **“Server running on port 3000”**.
4. In **Run and Debug**, select **Express: Attach to port 9229** and press **F5**.
5. Set a breakpoint in the matching handler, then send the request from Postman. For a no-write connectivity check, use **GET** `http://localhost:3000/api/health`. To trace URL creation, use **POST** `http://localhost:3000/api/shorten` with the JSON body shown below.
6. When VS Code pauses, inspect variables. Press **F5** to continue and return the response.

## Remember

- Run only **one copy** of the app at a time. Don’t also run `npm run dev`, `npm start`, or the VS Code **Launch** profile while using this attach workflow.
- If you see `EADDRINUSE`, another process is using the app port. Stop it with **Ctrl+C** in its terminal.
- After closing VS Code, start `npm run debug:inspect` again and attach a fresh session.
- `Debugger attached.` confirms the debugger connected. Also wait for **“Server running…”** before sending a Postman request. `MONGODB_URI` must be set and MongoDB reachable for the server to start.

---

# **Express + TypeScript debugging setup**

This is the short setup reference for this project and future Express + TypeScript projects. The server entry point is `server/src/server.ts`; it connects to MongoDB and then listens on port `3000`. The health route is in `server/src/app.ts`; URL routes are in `server/src/features/urls/urls.routes.ts`. The project uses ESM, and `tsx`, TypeScript, and the required type packages are already installed. No extra dependency is needed here.

## **1. Dependencies**

For a new npm project, install Express and the TypeScript runtime/tooling:

```bash
npm install express
npm install -D typescript tsx @types/node @types/express
```

If the project already has Express, `tsx`, and TypeScript, keep those packages; don’t install them again. For pnpm, use `pnpm add express` and `pnpm add -D typescript tsx @types/node @types/express`.

## **2. TypeScript source maps**

Merge these options into the project’s `tsconfig.json`, preserving its other settings. The following is this project’s configuration:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "sourceMap": true,
    "inlineSources": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
```

`tsx` runs TypeScript directly and maps execution back to `.ts` files. Source maps let VS Code bind breakpoints to the TypeScript you edit.

## **3. npm debug command**

Keep existing scripts and add a script using the real entry point:

```json
"debug:inspect": "npm --prefix server run debug:inspect"
```

The server package runs `node --inspect=127.0.0.1:9229 --enable-source-maps --import tsx src/server.ts`. From this repository root, run `npm run debug:inspect`; Node Inspector listens locally on port `9229`.

## **4. VS Code configuration**

Create `.vscode/launch.json` in the project root. These profiles match this project; change the entry path for another project:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Express: Launch src/server.ts",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "node",
      "runtimeArgs": ["--enable-source-maps", "--import", "tsx"],
      "program": "${workspaceFolder}/server/src/server.ts",
      "cwd": "${workspaceFolder}/server",
      "console": "integratedTerminal",
      "sourceMaps": true,
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "name": "Express: Attach to port 9229",
      "type": "node",
      "request": "attach",
      "address": "127.0.0.1",
      "port": 9229,
      "restart": true,
      "sourceMaps": true,
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

The **Launch** profile starts the app and debugger together. The **Attach** profile connects VS Code to an app you started with `npm run debug:inspect`.

## **5. Recommended workflow: terminal + attach**

Use this workflow for this project:

1. Stop any old app session. In terminals running `npm run dev` or `npm start`, press **Ctrl+C**. Only one app should use port `3000`.
2. In a VS Code terminal at the repository root, run `npm run debug:inspect`. Leave it running. Wait for `Debugger listening on ...9229`, `MongoDB connected successfully`, and `Server running on port 3000`. The server does not listen until its MongoDB connection succeeds.
3. Set breakpoints inside the request-time handlers: `server/src/middlewares/validate.ts`, `server/src/features/urls/urls.controller.ts` inside `createURL`, and `server/src/features/urls/urls.service.ts` inside `createShortenedURL`. The route file maps the method and path during startup, so its registration lines do not run again for each request.
4. In **Run and Debug**, select **Express: Attach to port 9229** and press **F5**.
5. In Postman, send **GET** `http://localhost:3000/api/health` for a no-write check. To trace the URL creation flow, send **POST** `http://localhost:3000/api/shorten` with **Body → raw → JSON** and this body:

   ```json
   {
     "originalUrl": "https://example.com/page",
     "expiresAt": "30min"
   }
   ```

   VS Code should pause first in `validate.ts`, then at each enabled breakpoint in the controller and service. Press **F10** to step over a line, **F11** to step into a call, **Shift+F11** to step out, and **F5** to continue. Inspect `req.body` and `res.locals.validated` in the Variables pane.
6. To finish, stop the VS Code debug session with **Shift+F5**, then stop the app terminal with **Ctrl+C**.

Alternatively, stop any existing app process, select **Express: Launch src/server.ts**, and press **F5**. Don’t run this profile and `npm run debug:inspect` at the same time.

## **6. If it does not start or pause**

- **No `Server running...` message / `EADDRINUSE`:** another app owns port `3000`. Stop its terminal with Ctrl+C, then restart the chosen debug workflow. On Linux, inspect the owner with `ss -ltnp | grep :3000`.
- **Postman responds but VS Code does not pause:** make sure you attached to port `9229` and only the debug-started app is running. Set a breakpoint inside a request-time handler and send the matching HTTP method/path. Route registration lines in `urls.routes.ts` only run during startup.
- **Breakpoint is hollow/unbound:** open the project root in VS Code, confirm `sourceMap` is enabled, and restart the debug session.
- **Only `Debugger attached.` appears:** that confirms debugger connection, not that Express is listening. Check the VS Code terminal for the listening message or startup error before sending a request.

For this app, use `GET http://localhost:3000/api/health`, `POST http://localhost:3000/api/shorten`, or `GET http://localhost:3000/api/:id`. The server loads `server/.env` with `dotenv/config`, requires a working `MONGODB_URI`, and currently uses port `3000` from `server/src/server.ts`.
