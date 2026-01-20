from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
from llm_client import LLMClient
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    role: str
    content: str
    model_name: Optional[str] = None

class DialogueConfig(BaseModel):
    model_a: str
    model_b: str
    initial_prompt: str

class DialogueState(BaseModel):
    history: List[Message]
    current_model: str 
    is_running: bool
    config: Optional[DialogueConfig] = None

# Initialize clients
ollama_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1")
clients = {
    "gemma3:latest": LLMClient(model_name="gemma3:latest", base_url=ollama_url),
    "gpt-oss": LLMClient(model_name="gpt-oss", base_url=ollama_url),
    "medgemma": LLMClient(model_name="medgemma", base_url=ollama_url),
}

@app.get("/status")
async def get_status():
    return {"status": "ok"}

@app.post("/next")
async def get_next_response(state: DialogueState):
    if not state.is_running:
        return state

    # Determine message to send
    if not state.history:
        last_message = state.config.initial_prompt if state.config else "How are you?"
    else:
        last_message = state.history[-1].content
    
    try:
        client = clients.get(state.current_model)
        if not client:
            raise HTTPException(status_code=400, detail=f"Model {state.current_model} not supported")
            
        print(f"Generating response from {state.current_model} for message: {last_message}")
        response = client.generate_response(last_message)
        
        # Switch to the other selected model
        if state.config:
            next_model = state.config.model_b if state.current_model == state.config.model_a else state.config.model_a
        else:
            # Fallback
            next_model = "gpt-oss" if state.current_model == "gemma3:latest" else "gemma3:latest"
            
        new_message = Message(role="assistant", content=response, model_name=state.current_model)
        state.history.append(new_message)
        state.current_model = next_model
        
        return state
    except Exception as e:
        print(f"Error in backend: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
