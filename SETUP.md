# NextGenBuilders 
 AI - Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenAI API Key

## Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from template:
```bash
copy .env.example .env
```

4. Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=your_actual_api_key_here
```

5. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from template:
```bash
copy .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Running Tests

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Project Structure

```
Ai-for-Barath/
├── backend/
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── middleware/   # Express middleware
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── utils/        # Utility functions
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── utils/        # Utility functions
│   │   └── styles/       # CSS files
│   ├── .env.example
│   ├── package.json
│   └── index.html
└── README.md
```

## Next Steps

1. Install dependencies for both frontend and backend
2. Configure your OpenAI API key in backend/.env
3. Start both servers
4. Open http://localhost:5173 in your browser

## Troubleshooting

### Port Already in Use
If port 5000 or 5173 is already in use, you can change it in:
- Backend: `backend/.env` (PORT variable)
- Frontend: `frontend/vite.config.js` (server.port)

### API Key Issues
Make sure your OpenAI API key is valid and has sufficient credits.

### CORS Errors
Ensure the FRONTEND_URL in backend/.env matches your frontend URL.
