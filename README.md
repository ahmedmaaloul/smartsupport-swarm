# 🤖 SmartSupport Swarm

> **A Local, Privacy-First Autonomous Multi-Agent Customer Support System.**
> *Powered by CrewAI, Ollama, and a React Real-Time Dashboard.*

![Project Status](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue)
![React](https://img.shields.io/badge/React-18-cyan)

## 📋 Overview

**SmartSupport Swarm** is a cutting-edge demonstration of **local Agentic AI**. It simulates a full customer support department using a swarm of autonomous agents that collaborate to solve user issues in real-time.

Unlike traditional chatbots, this system doesn't just "talk"—it **acts**. It analyzes sentiment, queries databases, and drafts professional responses, all without sending data to external APIs. The entire process is visualized on a futuristic, "Command Center" style dashboard.

## ✨ Key Features

- **🧠 Local Swarm Intelligence**: Orchestrates multiple AI agents (Mistral/Llama via Ollama) locally. Zero data privacy risk.
- **⚡ Real-Time Visualization**: A modern **React + Vite** dashboard streams agent "thoughts" and logs via WebSockets.
- **🔍 Autonomous Tool Use**: Agents have access to custom tools (e.g., `OrderSearchTool`) to query mock databases.
- **🎨 Premium UX/UI**: A "Science Fiction" inspired interface built with **Tailwind CSS** and Glassmorphism effects.
- **🚀 Scalable Architecture**: Built on **FastAPI** (Backend) and **React** (Frontend) with cleaner separation of concerns.

## 🏗️ Architecture

The system follows a **Multi-Agent Orchestration** pattern:

1.  **Frontend (React)**: User submits a ticket.
2.  **API (FastAPI)**: Receives the request and spins up the Agent Crew in a background thread.
3.  **The Crew (CrewAI)**:
    *   🛡️ **Triage Agent**: Analyzes sentiment and categorizes priority.
    *   💾 **Ops Researcher**: Uses tools to look up order status in `orders_db.json`.
    *   ✍️ **Writer Agent**: Synthesizes findings into a polite, empathetic response.
4.  **WebSockets**: Streams every step, thought, and tool output back to the UI instantly.

## 🛠️ Tech Stack

### Backend & AI
*   **Python 3.10+**
*   **CrewAI**: Framework for orchestrating role-playing agents.
*   **Ollama**: Local LLM runner (using `mistral` model).
*   **FastAPI**: High-performance Async API.
*   **LangChain**: Tooling and chain instrumentation.

### Frontend
*   **React 18**: Component-based UI.
*   **Vite**: Next-gen frontend tooling.
*   **Tailwind CSS**: Utility-first styling.
*   **Lucide React**: Beautiful icons.

## 🚀 Getting Started

### Prerequisites
*   Python 3.10+
*   Node.js 18+
*   [Ollama](https://ollama.com/) installed and running (`ollama run mistral` or `llama3.2`).

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/smartsupport-swarm.git
    cd smartsupport-swarm
    ```

2.  **Backend Setup**
    ```bash
    # Create virtual environment (optional but recommended)
    python -m venv venv
    source venv/bin/activate  # Windows: venv\Scripts\activate

    # Install dependencies
    pip install -r requirements.txt
    ```

3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    ```

### ▶️ Usage

1.  **Start the Backend** (Terminal 1)
    ```bash
    python api.py
    # Server starts on http://localhost:8000
    ```

2.  **Start the Frontend** (Terminal 2)
    ```bash
    cd frontend
    npm run dev
    # UI accessible at http://localhost:5173
    ```

3.  **Engage the Swarm**
    Open the web interface, type a customer complaint (e.g., *"Where is my order CMD123?"*), and watch the agents collaborate in real-time!

## 🧪 Testing

The project includes a suite of unit and integration tests.

```bash
pip install pytest httpx
pytest
```

## 👨‍💻 Author

**Ahmed Maaloul** - *AI Engineer & Full Stack Developer*

---
*Built to demonstrate the power of Local LLMs and Agentic Workflows.*
