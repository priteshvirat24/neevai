# NeevAI - Construction Document Analysis Platform

NeevAI is a powerful, locally-hosted platform designed for civil engineers and architects to automatically analyze construction blueprints and documents for structural concerns, MEP clashes, and compliance violations against **Indian Standard (IS) codes**.

Powered by the lightning-fast **Gemini 2.5 Flash** AI model, NeevAI instantly flags potential design errors and overlays them directly onto your blueprints with an interactive, resizable dashboard interface.

---

## 🏗️ Core Features
- **AI-Powered Code Checking:** Automatically scans documents to verify compliance against critical IS codes (IS 456, IS 800, IS 875, IS 1893, NBC 2016).
- **Interactive PDF Viewer:** High-performance, secure local PDF rendering that bypasses cross-origin iframe restrictions via Blob processing.
- **Dynamic Bounding Boxes:** Issues are mapped directly onto the PDF blueprint. Clicking "View in Drawing" triggers a zoom-and-pulse highlight animation on the exact location of the issue.
- **Detailed Issue Insights:** Expandable issue cards containing detailed, AI-generated explanations of the structural concern or code violation.
- **Procore/Autodesk Integrations:** Scaffolded "Generate RFI" and "Sync" hooks ready to push data directly to third-party construction management tools.
- **Responsive Workspace:** Features a custom draggable pane resizer so users can optimize their view between the drawing and the issues list.

---

## 💻 Architecture

This application consists of a robust microservices architecture:
1. **PostgreSQL Database** (Dockerized) - Stores project metadata, document states, and AI-generated issue coordinates.
2. **Backend Engine** (Java Spring Boot) - Manages the REST API, file uploads, asynchronous processing triggers, and database transactions via Hibernate.
3. **AI Service** (Python FastAPI) - Interacts with Google's Generative AI API (`models/gemini-2.5-flash`), processes the raw documents, and pushes webhooks back to the Java backend.
4. **Frontend Dashboard** (Next.js / React / Tailwind CSS) - A modern, dynamic user interface with real-time polling, drag-to-resize sidebars, and interactive document viewers.

---

## 🚀 Local Setup Walkthrough

Follow these steps in separate terminal windows to run the application locally.

### Prerequisites
- **Docker** & **Docker Compose**
- **Java 17**
- **Node.js** (v18+ recommended) and **npm**
- **Python 3.8+**

### 1. Start the Database
The application relies on a PostgreSQL database.

```bash
# From the root directory (neevai)
docker-compose up -d
```
*This will start a PostgreSQL 15 container in the background listening on port 5432. Note: If you ever change credentials, you may need to wipe the volume using `docker-compose down -v`.*

### 2. Run the Java Backend
The backend uses the Maven wrapper and Java 17.

```bash
# Open a new terminal and navigate to the backend directory
cd backend

# Run the Spring Boot application
./mvnw spring-boot:run
```
*The backend will automatically create the required database schemas and start up on port 8080.*

### 3. Run the AI Service (FastAPI)
The AI microservice handles the heavy lifting of document processing using the Gemini 2.5 engine.

```bash
# Open a new terminal and navigate to the ai-service directory
cd ai-service

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install the dependencies
pip install -r requirements.txt

# Start the FastAPI server using uvicorn
uvicorn main:app --reload
```
*The service will start locally on port 8000. It utilizes `StatReload`, so any changes to `main.py` will hot-reload automatically.*

### 4. Run the Next.js Frontend
The frontend provides the interactive NeevAI dashboard.

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install the Node dependencies
npm install

# Start the Next.js development server
npm run dev
```
*The dashboard will be accessible at `http://localhost:3000`.*

---

## 💡 Usage Guide

1. Navigate to `http://localhost:3000`.
2. Click **+ New Analysis** or select the default **Demo Blueprint Project**.
3. Upload a PDF blueprint via the drag-and-drop zone.
4. Wait for the status indicator to turn to the green **COMPLETED** state.
5. Click the document in the sidebar to load the PDF viewer and the AI-generated detected issues.
6. Interact with the issue cards to expand their descriptions or locate them precisely on the drawing.
