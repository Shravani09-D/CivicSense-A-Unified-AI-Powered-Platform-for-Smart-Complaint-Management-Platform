# CivicSense

CivicSense is a unified AI-powered civic complaint management platform. The repository is organized into three layers:

- `ui/` - Angular frontend for citizen and admin workflows.
- `backend/` - ASP.NET Core Web API for authentication, complaints, reports, dashboards, email/SMS, and AI integration.
- `ai-layer/` - FastAPI stress prediction service with the trained model and training script.

## Local Setup

### UI

```bash
cd ui
npm install
npm start
```

The Angular app runs at `http://localhost:4200`.

### Backend

```bash
cd backend
dotnet restore
dotnet run --project StressIndex/StressIndex.csproj
```

Before running, update `backend/StressIndex/appsettings.json` or use user secrets/local config for:

- SQL Server connection string
- email SMTP credentials
- SMS API key
- JWT signing key
- Gemini API key

### AI Layer

```bash
cd ai-layer/stressindex-ai
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8001
```

The backend calls the AI service at `http://127.0.0.1:8001/predict-stress`.
