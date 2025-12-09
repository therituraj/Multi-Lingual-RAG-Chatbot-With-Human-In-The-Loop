from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Tuple, Optional
from models.faqs_db import FaqDB
from huggingface_hub import InferenceClient
import logging

logger = logging.getLogger(__name__)

class RAGService:
    """
    Retrieval Augmented Generation service using pgvector for similarity search.
    """
    
    # Configuration
    SIMILARITY_THRESHOLD = 0.5  # Lowered from 0.7 for better recall
    TOP_K = 3
    CONFIDENCE_THRESHOLD = 0.50 

    def __init__(self, hf_api_key: str):
        self.client = InferenceClient(api_key=hf_api_key)
        self.embedding_model = "BAAI/bge-base-en-v1.5"
    
    def embed_query(self, query: str) -> List[float]:
        """Generate embedding for user query."""
        try:
            response = self.client.feature_extraction(
                model=self.embedding_model,
                text=query
            )
            # Handle different response formats
            if isinstance(response, list):
                if len(response) > 0:
                    if isinstance(response[0], list):
                        return response[0]
                    return response
            return response
        except Exception as e:
            logger.error(f"Error generating embedding: {str(e)}")
            raise
    
    def retrieve_similar_faqs(
        self, 
        db: Session, 
        query_embedding: List[float], 
        workspace_id: str,
        top_k: int = TOP_K
    ) -> List[Tuple[FaqDB, float]]:
        """
        Retrieve similar FAQs using pgvector cosine similarity.
        Returns list of (FAQ, similarity_score) tuples.
        """
        try:
            # Convert embedding to string format for pgvector
            embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"
            
            # Use pgvector's cosine similarity operator (<=>)
            # Lower distance = higher similarity
            query = text("""
                SELECT 
                    id, question, answer, category, is_published,
                    1 - (embedding <=> CAST(:query_embedding AS vector)) as similarity
                FROM faqs
                WHERE workspace_id = :workspace_id
                    AND is_published = true
                ORDER BY embedding <=> CAST(:query_embedding AS vector)
                LIMIT :top_k
            """)
            
            result = db.execute(
                query,
                {
                    "query_embedding": embedding_str,
                    "workspace_id": workspace_id,
                    "top_k": top_k
                }
            )
            
            matches = []
            rows = list(result)
            logger.info(f"Raw vector search found {len(rows)} potential matches (before threshold)")
            
            for row in rows:
                logger.info(f"Match: {row.question[:30]}... Similarity: {row.similarity}")
                # Only include if above similarity threshold
                if row.similarity >= self.SIMILARITY_THRESHOLD:
                    faq = db.query(FaqDB).filter(FaqDB.id == row.id).first()
                    if faq:
                        matches.append((faq, row.similarity))
            
            logger.info(f"Retrieved {len(matches)} FAQs above threshold {self.SIMILARITY_THRESHOLD} for workspace {workspace_id}")
            return matches
            
        except Exception as e:
            logger.error(f"Error retrieving similar FAQs: {str(e)}")
            db.rollback()  # Rollback failed transaction
            return []
    
    def should_escalate(
        self, 
        matches: List[Tuple[FaqDB, float]], 
        query: str
    ) -> Tuple[bool, Optional[str]]:
        """
        Determine if query should be escalated to human agent.
        Returns: (should_escalate: bool, reason: Optional[str])
        """
        # No matches found
        if not matches:
            return True, "no_matching_faq"
        
        # Best match has low confidence
        best_score = matches[0][1]
        if best_score < self.CONFIDENCE_THRESHOLD:
            return True, "low_confidence"
        
        # Check for explicit human request keywords
        human_keywords = ["speak to human", "talk to agent", "human support", "representative"]
        if any(keyword in query.lower() for keyword in human_keywords):
            return True, "human_requested"
        
        return False, None
    
    def generate_response(
        self,
        query: str,
        matches: List[Tuple[FaqDB, float]],
        model: str = "deepseek-ai/DeepSeek-V3.2"
    ) -> str:
        """
        Generate contextual response using retrieved FAQs.
        """
        if not matches:
            return "I couldn't find relevant information to answer your question."
        
        # Build context from top matches
        context = "Relevant information:\n\n"
        for i, (faq, score) in enumerate(matches[:2], 1):  # Use top 2 matches
            context += f"{i}. Q: {faq.question}\n   A: {faq.answer}\n\n"
        
        # Create prompt for LLM
        system_prompt = """You are a helpful customer support assistant. 
Answer the user's question based on the provided context. 
Be concise, friendly, and accurate. 
If the context doesn't fully answer the question, say so politely.
Do not make up information not present in the context.make sure to answer the questions in their preferred languages your work is to behave like a multilingual chatbot."""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Context:\n{context}\n\nUser Question: {query}\n\nAnswer:"}
        ]
        
        try:
            # Non-streaming completion for simplicity
            response = self.client.chat.completions.create(
                model=model,
                messages=messages,
                max_tokens=300,
                temperature=0.7
            )
            
            if hasattr(response, 'choices') and response.choices:
                return response.choices[0].message.content
            
            # Fallback to direct answer from best match
            return matches[0][0].answer
            
        except Exception as e:
            logger.error(f"Error generating response: {str(e)}")
            # Fallback to best match answer
            return matches[0][0].answer