import os
from dotenv import load_dotenv
from pathlib import Path
from typing import List
import random

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class MockEmbeddingsService:
    """
    Demo embedding generator that simulates embeddings with random floats.
    """

    def __init__(self, vector_size: int = 768):
        """
        Initialize the simulated embedding generator.
        """
        self.vector_size = vector_size

    def embed_text(self, text: str) -> List[float]:
        """
        Returns a fake embedding vector for the given text.
        """
        # Simulate embedding by generating random floats
        vector = [random.uniform(-1, 1) for _ in range(self.vector_size)]
        return vector


# Single shared instance
embedder_service = MockEmbeddingsService()
