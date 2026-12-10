from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from agents.ceo_agent import CEOAgent

from database.db import SessionLocal
from database.models import Conversation


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ceo_agent = CEOAgent()


class ChatRequest(BaseModel):
    message: str
    language: str


@app.get("/")
async def root():
    return {
        "message": "AI Enterprise OS"
    }


@app.post("/chat")
async def chat(request: ChatRequest):

    try:

        response = ceo_agent.run(
            request.message,
            request.language
        )

        db = SessionLocal()

        conversation = Conversation(
            question=request.message,
            response=response
        )

        db.add(conversation)
        db.commit()
        db.close()

        return {
            "response": response
        }

    except Exception as e:

        import traceback

        print("==== ERREUR CHAT ====")
        print(str(e))
        traceback.print_exc()

        return {
            "response": f"ERREUR: {str(e)}"
        }


@app.get("/conversations")
async def get_conversations():

    db = SessionLocal()

    conversations = (
        db.query(Conversation)
        .order_by(Conversation.id.desc())
        .all()
    )

    result = []

    for item in conversations:

        result.append(
            {
                "id": item.id,
                "question": item.question,
                "response": item.response,
                "created_at": str(item.created_at)
            }
        )

    db.close()

    return result


@app.get("/test")
async def test():
    return {
        "status": "OK"
    }