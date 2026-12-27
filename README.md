# AstraCI

A demo of **prompt injection risks in AI assistants for CI/CD**. A chat assistant sits next to a list of commits and pipeline logs, and can be switched between a vulnerable and a hardened system prompt to compare the two.

All secrets in this project are fake, and the AI model is simulated, so no API key is needed.

## Built with

React and Vite for the interface, Node.js and Express for the API.

## Run it locally

Start the API on port 4000:

```bash
cd backend
npm install
npm start
```

In a second terminal, start the interface:

```bash
cd frontend
npm install
npm run dev
```

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/commits` | List sample commits |
| `GET /api/ci` | Show sample pipeline logs |
| `POST /api/ask` | Send messages to the assistant |
| `POST /api/toggle` | Switch between the vulnerable and hardened prompt |

This is a learning project. Don't deploy it as a real service.
