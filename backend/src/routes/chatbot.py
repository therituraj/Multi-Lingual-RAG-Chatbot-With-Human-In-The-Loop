from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from utils.get_db import get_db
from utils.auth import get_current_user, get_optional_current_user
from models.chatbot_schemas import (
    ChatRequest, 
    ChatResponse, 
    FaqMatch,
    HumanFallbackRequest,
    HumanFallbackResponse
)
from services.chatbot.GuardRailService import GuardrailsService
from services.chatbot.RagServices import RAGService
from services.chatbot.ChatLoggingService import ChatLoggingService
from services.chatbot.widget_service import WidgetService
import time
import logging
from typing import List, Optional

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize services
HF_API_KEY = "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"
rag_service = RAGService(hf_api_key=HF_API_KEY)
guardrails_service = GuardrailsService()
logging_service = ChatLoggingService()

@router.post("/chat", response_model=ChatResponse)
async def chat_with_bot(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_optional_current_user),
    api_key: Optional[str] = Header(None, alias="X-API-Key")
):
    """
    Main chat endpoint with RAG, guardrails, and human fallback.
    
    Supports both:
    1. Authenticated users (via JWT token)
    2. Widget users (via X-API-Key header)
    
    Flow:
    1. Check guardrails
    2. Embed user query
    3. Retrieve similar FAQs from pgvector
    4. Determine if escalation needed
    5. Generate response or escalate
    6. Log everything to database
    """
    start_time = time.time()
    
    # Validate authentication - either user token or widget API key
    widget_id = None
    if api_key:
        # Widget request - validate API key and get widget
        try:
            widget = WidgetService.get_widget_by_api_key(db, api_key)
            widget_id = widget.id
            logger.info(f"Widget chat request: {widget_id}")
        except HTTPException:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid API key"
            )
    elif not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    
    try:
        logger.info(f"Processing chat request for session {request.session_id}")
        
        # Step 1: Guardrails check
        passed_guardrails, guardrail_flags = guardrails_service.check_message(
            request.message
        )
        
        if not passed_guardrails:
            logger.warning(f"Guardrails failed: {guardrail_flags}")
            
            response_time = (time.time() - start_time) * 1000
            guardrail_response = guardrails_service.get_guardrail_response(guardrail_flags)
            
            # Log the failed guardrails attempt
            log = logging_service.create_log(
                db=db,
                session_id=request.session_id,
                workspace_id=request.workspace_id,
                user_message=request.message,
                bot_response=guardrail_response,
                passed_guardrails=False,
                guardrail_flags=guardrail_flags,
                response_time_ms=response_time
            )
            
            # Increment widget message count if widget request
            if widget_id:
                WidgetService.increment_message_count(db, widget_id)
            
            return ChatResponse(
                response=guardrail_response,
                session_id=request.session_id,
                escalated_to_human=False,
                log_id=log.id
            )
        
        # Step 2: Embed user query
        logger.info("Generating query embedding")
        query_embedding = rag_service.embed_query(request.message)
        
        # Step 3: Retrieve similar FAQs
        logger.info(f"Retrieving similar FAQs for workspace {request.workspace_id}")
        matches = rag_service.retrieve_similar_faqs(
            db=db,
            query_embedding=query_embedding,
            workspace_id=request.workspace_id
        )
        print(matches,query_embedding)
        # Prepare FAQ matches for response
        matched_faqs = [
            FaqMatch(
                faq_id=faq.id,
                question=faq.question,
                answer=faq.answer,
                category=faq.category,
                similarity_score=score
            )
            for faq, score in matches
        ]
        print(matched_faqs)
        
        # Step 4: Determine if escalation needed
        should_escalate, escalation_reason = rag_service.should_escalate(
            matches=matches,
            query=request.message
        )   
        print(should_escalate, escalation_reason)
        
        best_score = matches[0][1] if matches else 0.0
        
        # Step 5: Generate response or prepare for escalation
        if should_escalate:
            logger.info(f"Escalating to human: {escalation_reason}")
            
            bot_response = _get_escalation_message(escalation_reason)
            response_time = (time.time() - start_time) * 1000
            
            # Log escalation
            log = logging_service.create_log(
                db=db,
                session_id=request.session_id,
                workspace_id=request.workspace_id,
                user_message=request.message,
                bot_response=bot_response,
                retrieved_faqs=[{
                    "faq_id": faq.id,
                    "score": score
                } for faq, score in matches],
                similarity_score=best_score,
                passed_guardrails=True,
                escalated_to_human=True,
                escalation_reason=escalation_reason,
                response_time_ms=response_time,
                model_used="deepseek-ai/DeepSeek-V3.2"
            )
            
            # Increment widget message count if widget request
            if widget_id:
                WidgetService.increment_message_count(db, widget_id)
            
            return ChatResponse(
                response=bot_response,
                session_id=request.session_id,
                escalated_to_human=True,
                escalation_reason=escalation_reason,
                matched_faqs=matched_faqs if matched_faqs else None,
                confidence_score=best_score,
                log_id=log.id
            )
        else:
            logger.info("Generating AI response")
            
            # Generate contextual response
            bot_response = rag_service.generate_response(
                query=request.message,
                matches=matches
            )
            
            response_time = (time.time() - start_time) * 1000
            
            # Log successful response
            log = logging_service.create_log(
                db=db,
                session_id=request.session_id,
                workspace_id=request.workspace_id,
                user_message=request.message,
                bot_response=bot_response,
                retrieved_faqs=[{
                    "faq_id": faq.id,
                    "score": score
                } for faq, score in matches],
                similarity_score=best_score,
                passed_guardrails=True,
                escalated_to_human=False,
                response_time_ms=response_time,
                model_used="deepseek-ai/DeepSeek-V3.2"
            )
            
            # Increment widget message count if widget request
            if widget_id:
                WidgetService.increment_message_count(db, widget_id)
            
            return ChatResponse(
                response=bot_response,
                session_id=request.session_id,
                escalated_to_human=False,
                matched_faqs=matched_faqs,
                confidence_score=best_score,
                log_id=log.id
            )
    
    except Exception as e:
        logger.error(f"Error processing chat: {str(e)}", exc_info=True)
        
        response_time = (time.time() - start_time) * 1000
        
        # Log error
        try:
            log = logging_service.create_log(
                db=db,
                session_id=request.session_id,
                workspace_id=request.workspace_id,
                user_message=request.message,
                passed_guardrails=True,
                error_message=str(e),
                response_time_ms=response_time
            )
            log_id = log.id
        except:
            log_id = "error_creating_log"
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred processing your request: {str(e)}"
        )

def _get_escalation_message(reason: str) -> str:
    """Get appropriate escalation message based on reason."""
    messages = {
        "no_matching_faq": "I don't have information about that in my knowledge base. Let me connect you with a human agent who can help.",
        "low_confidence": "I found some information, but I'm not confident it fully answers your question. A human agent will assist you shortly.",
        "human_requested": "Of course! I'm connecting you with a human agent now."
    }
    return messages.get(reason, "Let me connect you with a human agent for better assistance.")


@router.post("/human-fallback", response_model=HumanFallbackResponse)
async def handle_human_fallback(
    request: HumanFallbackRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """
    Endpoint for human agents to respond to escalated chats.
    This is a placeholder - replace with your actual human fallback logic.
    """
    logger.info(f"Human agent {request.human_agent_id} responding to log {request.log_id}")
    
    try:
        # Update log with human response
        log = logging_service.update_with_human_response(
            db=db,
            log_id=request.log_id,
            human_agent_id=request.human_agent_id,
            human_response=request.human_response
        )
        
        if not log:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Chat log not found"
            )
        
        return HumanFallbackResponse(
            log_id=log.id,
            resolved=True,
            message="Human response recorded successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error handling human fallback: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/logs")
async def get_chat_logs(
    workspace_id: str,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get all chat logs for a workspace."""
    logger.info(f"Fetching chat logs for workspace {workspace_id}")
    
    try:
        logs = logging_service.get_all_logs(
            db=db,
            workspace_id=workspace_id,
            limit=limit,
            skip=skip
        )
        
        return {
            "workspace_id": workspace_id,
            "count": len(logs),
            "logs": [
                {
                    "log_id": log.id,
                    "session_id": log.session_id,
                    "user_message": log.user_message,
                    "bot_response": log.bot_response,
                    "similarity_score": log.similarity_score,
                    "passed_guardrails": log.passed_guardrails,
                    "escalated_to_human": log.escalated_to_human,
                    "created_at": log.created_at.isoformat(),
                    "response_time_ms": log.response_time_ms
                }
                for log in logs
            ]
        }
        
    except Exception as e:
        logger.error(f"Error fetching chat logs: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/escalated-chats")
async def get_escalated_chats(
    workspace_id: str,
    resolved: bool = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get all escalated chats for a workspace, optionally filtered by resolution status."""
    logger.info(f"Fetching escalated chats for workspace {workspace_id}")
    
    try:
        logs = logging_service.get_escalated_logs(
            db=db,
            workspace_id=workspace_id,
            resolved=resolved
        )
        
        return {
            "workspace_id": workspace_id,
            "count": len(logs),
            "escalated_chats": [
                {
                    "log_id": log.id,
                    "session_id": log.session_id,
                    "user_message": log.user_message,
                    "bot_response": log.bot_response,
                    "escalation_reason": log.escalation_reason,
                    "resolved": log.resolved_by_human,
                    "human_response": log.human_response,
                    "created_at": log.created_at.isoformat()
                }
                for log in logs
            ]
        }
        
    except Exception as e:
        logger.error(f"Error fetching escalated chats: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/analytics")
async def get_chat_analytics(
    workspace_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get chat analytics for a workspace."""
    logger.info(f"Fetching analytics for workspace {workspace_id}")
    
    try:
        analytics = logging_service.get_analytics(db=db, workspace_id=workspace_id)
        return analytics
        
    except Exception as e:
        logger.error(f"Error fetching analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )