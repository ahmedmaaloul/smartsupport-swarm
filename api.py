import sys
import asyncio
import json
import logging
import re
from fastapi import FastAPI, WebSocket
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from crewai import Crew, Process
from agents import triage_agent, ops_agent, writer_agent
from tasks import triage_task, ops_task, write_task

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("API")

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory="web_app"), name="static")

@app.get("/")
async def get():
    return FileResponse('web_app/index.html')

# Active WebSockets
active_websockets = []

class WebSocketHandler:
    @staticmethod
    async def broadcast(message: dict):
        for websocket in active_websockets:
            try:
                await websocket.send_json(message)
            except Exception as e:
                logger.error(f"Error sending message: {e}")

def strip_ansi(text):
    ansi_escape = re.compile(r'\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])')
    return ansi_escape.sub('', text)

def run_crew_sync(customer_message: str, loop: asyncio.AbstractEventLoop):
    """
    Synchronous function to run the crew, capable of being executed in a separate thread.
    Redirects stdout to WebSocket via the main event loop.
    """
    
    class StdoutRedirector:
        def write(self, text):
            # Write to real stdout
            sys.__stdout__.write(text)
            
            # Broadcast to UI
            if text.strip():
                clean_text = strip_ansi(text)
                if clean_text.strip():
                    # Schedule broadcast on the main event loop
                    asyncio.run_coroutine_threadsafe(
                        WebSocketHandler.broadcast({"type": "log", "content": clean_text}),
                        loop
                    )

        def flush(self):
            sys.__stdout__.flush()

    original_stdout = sys.stdout
    sys.stdout = StdoutRedirector()

    try:
        support_crew = Crew(
            agents=[triage_agent, ops_agent, writer_agent],
            tasks=[triage_task, ops_task, write_task],
            process=Process.sequential,
            verbose=True
        )
        
        # This is the blocking call
        result = support_crew.kickoff(inputs={'customer_message': customer_message})
        return result
        
    except Exception as e:
        # Broadcast error
        asyncio.run_coroutine_threadsafe(
             WebSocketHandler.broadcast({"type": "error", "content": str(e)}),
             loop
        )
        return str(e)
    finally:
        sys.stdout = original_stdout

async def run_crew_logic(customer_message: str):
    await WebSocketHandler.broadcast({"type": "status", "content": "Initializing Crew..."})
    await WebSocketHandler.broadcast({"type": "agent_start", "agent": "Triage Agent"})
    
    # Get the current running loop to pass to the thread
    loop = asyncio.get_running_loop()
    
    # Run the blocking sync function in a thread
    result = await asyncio.to_thread(run_crew_sync, customer_message, loop)
    
    await WebSocketHandler.broadcast({"type": "result", "content": str(result)})
    await WebSocketHandler.broadcast({"type": "status", "content": "Process Completed"})

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_websockets.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            req = json.loads(data)
            
            if req.get("action") == "start":
                msg = req.get("message", "Help!")
                # Run background task
                asyncio.create_task(run_crew_logic(msg))
                
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        active_websockets.remove(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
