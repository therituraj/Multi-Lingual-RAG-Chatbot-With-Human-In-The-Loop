import os
from fastapi import FastAPI, APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
from contextlib import asynccontextmanager 

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_classic.chains.combine_documents import create_stuff_documents_chain 
from langchain_classic.chains import create_retrieval_chain 
from langchain_community.vectorstores import FAISS

# Import service, key, and path from embeddings.py
from backend.src.routes.embeddings import (
    GEMINI_API_KEY, 
    EmbeddingsService,
    FAISS_INDEX_PATH # Path is used in lifespan function
)

# --- 1. Chatbot Service Class (State and RAG Logic) ---

class ChatbotService:
    """
    Manages the RAG pipeline, LLM, and the state of the vector store.
    """
    def __init__(self):
        self.embeddings_service = EmbeddingsService()
        self.vector_store: Optional[FAISS] = None
        
        # Initialize LangChain LLM (Generator)
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=GEMINI_API_KEY
        )
        print("✅ ChatbotService initialized.")

    def index_knowledge_base(self, knowledge_base: List[str]):
        """Creates and stores the FAISS index using the EmbeddingsService."""
        self.vector_store = self.embeddings_service.create_faiss_index(knowledge_base)
        print(f"Index created with {len(knowledge_base)} documents and saved to disk.")

    def answer_query(self, query: str) -> str:
        """Runs the RAG chain using the vector store to answer the query."""
        if self.vector_store is None:
            raise RuntimeError("Knowledge Base not indexed.")
        
        # RAG Logic: Retriever, Prompt, Chain
        retriever = self.vector_store.as_retriever(k=1)
        prompt = ChatPromptTemplate.from_messages([
            ("system",
             "You are a helpful assistant. Answer the user's question concisely based ONLY on the following context. If the answer is not in the context, state that you cannot find the information.\n\nCONTEXT:\n{context}"),
            ("user", "{input}"),
        ])
        document_chain = create_stuff_documents_chain(self.llm, prompt)
        rag_chain = create_retrieval_chain(retriever, document_chain)

        response = rag_chain.invoke({"input": query})
        return response["answer"]


# --- 2. Sample Data and Lifespan Configuration ---

# The sample KB is defined here, ready for startup
SAMPLE_KNOWLEDGE_BASE: List[str] = [
    "The capital of France is Paris.",
    "The capital of India is New Delhi.",
    "The capital of Russia is Moscow.",
    "The capital of Japan is Tokyo.",
    "The capital of South Korea is Seoul."
]

# Global instance of the service class
rag_service = ChatbotService()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Handles application startup: loads existing index or creates a new one
    using the sample knowledge base.
    """
    try:
        # Attempt to load existing index from disk
        rag_service.vector_store = rag_service.embeddings_service.load_faiss_index()
        print(f"✅ Index successfully loaded from {FAISS_INDEX_PATH} on startup.")
        
    except FileNotFoundError:
        # If index doesn't exist, create it using the sample data
        print("⚠️ Index not found. Creating index from SAMPLE_KNOWLEDGE_BASE...")
        rag_service.index_knowledge_base(SAMPLE_KNOWLEDGE_BASE)
        print("✅ Sample index created and saved.")
    
    yield
    print("Application shutdown complete.")


# --- 3. FastAPI App, Router, and Endpoints ---

# Pass the lifespan context manager to the FastAPI constructor
app = FastAPI(
    title="Gemini RAG Chatbot API",
    version="1.0.0",
    lifespan=lifespan 
)

router = APIRouter(prefix="/api/v1", tags=["RAG Chatbot"])

class KnowledgeBaseRequest(BaseModel):
    knowledge_base: list[str]

class ChatQuery(BaseModel):
    query: str

@router.post("/embedding", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def embedding_endpoint(data: KnowledgeBaseRequest):
    """API endpoint to index a new knowledge base."""
    try:
        rag_service.index_knowledge_base(data.knowledge_base)
        return {
            "status": "success",
            "message": f"FAISS index created with {len(data.knowledge_base)} documents."
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Indexing failed: {e}")

@router.post("/chat", response_model=Dict[str, str])
async def chat_endpoint(query_data: ChatQuery):
    """API endpoint to send a query and receive a RAG-generated response."""
    try:
        response = rag_service.answer_query(query_data.query)
        
        return {
            "query": query_data.query,
            "response": response,
        }
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail="Service not ready: " + str(e))
    except Exception:
        raise HTTPException(status_code=500, detail="An unexpected error occurred during chat processing.")

# Include the router in the main application
app.include_router(router)