"""All the backend code will be here."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.src.routes.admin import router as admin_router

app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

app.include_router(admin_router, prefix="/admin", tags=["Admin"])

@app.get("/")
def root():
    return {"status": "running"}