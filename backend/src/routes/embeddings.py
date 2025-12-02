import os
from dotenv import load_dotenv, find_dotenv
from pathlib import Path
from typing import List
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent
DOTENV_PATH = BASE_DIR / 'backend' / '.env'

# --- Configuration (Shared Setup) ---
load_dotenv(dotenv_path=DOTENV_PATH)

GEMINI_API_KEY = os.getenv("GOOGLE_API_KEY") 

if not GEMINI_API_KEY:
    # Raise error early if key is missing, before class instantiation
    raise RuntimeError("GOOGLE_API_KEY environment variable is not set.")

# Define a constant for local storage path
FAISS_INDEX_PATH = "./faiss_index_capitals"


class EmbeddingsService:
    """
    Manages the Gemini embedding model, creation, and persistence of the FAISS index.
    """
    def __init__(self):
        # Initialize the model with task_type optimization for retrieval
        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="gemini-embedding-001",
            google_api_key=GEMINI_API_KEY,
            task_type="retrieval_document"
        )
        print("✅ EmbeddingsService initialized.")

    def create_faiss_index(self, knowledge_base: List[str]) -> FAISS:
        """
        Converts a list of text strings into a FAISS vector store and saves it locally.
        """
        if not knowledge_base:
            raise ValueError("Knowledge base cannot be empty.")

        documents = [Document(page_content=text) for text in knowledge_base]
        vector_store = FAISS.from_documents(documents, self.embeddings)
        
        # Save the index to disk
        vector_store.save_local(FAISS_INDEX_PATH)
        print(f"Index successfully saved to {FAISS_INDEX_PATH}.")
        
        return vector_store

    def load_faiss_index(self) -> FAISS:
        """
        Loads the pre-built FAISS index from local disk.
        """
        if not os.path.exists(FAISS_INDEX_PATH):
            raise FileNotFoundError(f"FAISS index not found at {FAISS_INDEX_PATH}.")
        
        # Load the index, using the initialized self.embeddings object
        vector_store = FAISS.load_local(
            FAISS_INDEX_PATH, 
            self.embeddings, 
            allow_dangerous_deserialization=True
        )
        return vector_store