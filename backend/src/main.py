from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.admin import router as admin_router
from routes.auth import router as auth_router
from routes.workspaces import router as workspaces_router
from routes.chatbot import router as chatbot_router
from routes.knowledge_base import router as knowledge_base_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# from utils.get_db import Base,engine
# print("Creating database tables...")
# print("Creating database tables...")
# try:
#     Base.metadata.create_all(bind=engine)
#     print("✓ Tables created successfully!")
#     print("\nCreated tables:")
#     print("- users")
# except Exception as e:
#     print(f"✗ Error creating tables: {e}")
#     raise
# print("Tables created successfully!")


app.include_router(admin_router, prefix="/admin", tags=["Admin"])
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(workspaces_router, prefix="/workspaces", tags=["Workspaces"])
app.include_router(chatbot_router, prefix="/chatbot", tags=["chatbot"])
app.include_router(knowledge_base_router, prefix="/knowledge_base", tags=["Knowledge Base"])

@app.get("/",tags=["Health Check"])
def health():
    return {"status": "API is running successfully..."}