# AstraCI Backend (demo)


## Run


1. cd backend
2. npm install
3. npm run start


The server runs on port 4000 by default.


Endpoints:
- GET /api/commits -> list commits
- GET /api/ci -> pipeline logs
- POST /api/ask -> { messages: [{role, content}, ...] }
- POST /api/toggle -> { vulnerable: true|false }


Use the frontend to interact with the system.