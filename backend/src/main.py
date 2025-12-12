from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.admin import router as admin_router
from routes.auth import router as auth_router
from routes.workspaces import router as workspaces_router
from routes.chatbot import router as chatbot_router
from routes.faqs import router as faqs_router
from models.knowledge_base import router as knowledge_base
from routes.widgets import router as widgets_router
from pathlib import Path
from dotenv import load_dotenv

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from utils.get_db import Base, engine
print("Creating database tables...")
try:
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created successfully!")
    print("\nCreated tables:")
    for table in Base.metadata.tables:
        print(f"- {table}")
except Exception as e:
    print(f"✗ Error creating tables: {e}")
    # Don't raise, just log error as DB might be down or managed externally
    pass
print("Tables initialization completed!")


app.include_router(admin_router, prefix="/admin", tags=["Admin"])
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(workspaces_router, prefix="/workspaces", tags=["Workspaces"])
app.include_router(chatbot_router, prefix="/chatbot", tags=["chatbot"])
app.include_router(faqs_router, tags=["Faqs"])
app.include_router(knowledge_base,tags=['knowledge_base'])
app.include_router(widgets_router, tags=["Widgets"])


@app.get("/",tags=["Health Check"])
def health():
    return {"status": "API is running successfully..."}