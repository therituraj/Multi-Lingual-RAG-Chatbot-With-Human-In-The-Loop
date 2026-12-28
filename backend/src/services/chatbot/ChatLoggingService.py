from sqlalchemy.orm import Session
from models.ChatLogDB import ChatLogDB
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)

class ChatLoggingService:
    """Service for logging chat interactions to database."""
    
    @staticmethod
    def create_log(
        db: Session,
        session_id: str,
        workspace_id: str,
        user_message: str,
        bot_response: Optional[str] = None,
        retrieved_faqs: Optional[List[Dict]] = None,
        similarity_score: Optional[float] = None,
        passed_guardrails: bool = True,
        guardrail_flags: Optional[List[str]] = None,
        escalated_to_human: bool = False,
        escalation_reason: Optional[str] = None,
        response_time_ms: Optional[float] = None,
        model_used: Optional[str] = None,
        error_message: Optional[str] = None,
        question_key: Optional[str] = None,
        language: Optional[str] = None,
        served_from_cache: bool = False
    ) -> ChatLogDB:
        """Create a new chat log entry."""
        try:
            log = ChatLogDB(
                session_id=session_id,
                workspace_id=workspace_id,
                user_message=user_message,
                bot_response=bot_response,
                retrieved_faqs=retrieved_faqs,
                similarity_score=similarity_score,
                passed_guardrails=passed_guardrails,
                guardrail_flags=guardrail_flags,
                escalated_to_human=escalated_to_human,
                escalation_reason=escalation_reason,
                response_time_ms=response_time_ms,
                model_used=model_used,
                error_message=error_message,
                question_key=question_key,
                language=language,
                served_from_cache=served_from_cache
            )
            
            db.add(log)
            db.commit()
            db.refresh(log)
            
            logger.info(f"Created chat log {log.id} for session {session_id}")
            return log
            
        except Exception as e:
            logger.error(f"Error creating chat log: {str(e)}")
            db.rollback()
            raise
    
    @staticmethod
    def update_with_human_response(
        db: Session,
        log_id: str,
        human_agent_id: str,
        human_response: str
    ) -> Optional[ChatLogDB]:
        """Update log with human agent response."""
        try:
            log = db.query(ChatLogDB).filter(ChatLogDB.id == log_id).first()
            
            if not log:
                logger.warning(f"Chat log {log_id} not found")
                return None
            
            log.human_agent_id = human_agent_id
            log.human_response = human_response
            log.resolved_by_human = True
            
            db.commit()
            db.refresh(log)
            
            logger.info(f"Updated chat log {log_id} with human response")
            return log
            
        except Exception as e:
            logger.error(f"Error updating chat log: {str(e)}")
            db.rollback()
            raise
    
    @staticmethod
    def get_escalated_logs(
        db: Session,
        workspace_id: str,
        resolved: Optional[bool] = None
    ) -> List[ChatLogDB]:
        """Get all escalated logs, optionally filtered by resolution status."""
        query = db.query(ChatLogDB).filter(
            ChatLogDB.workspace_id == workspace_id,
            ChatLogDB.escalated_to_human == True
        )
        
        if resolved is not None:
            query = query.filter(ChatLogDB.resolved_by_human == resolved)
        
        return query.order_by(ChatLogDB.created_at.desc()).all()
    
    @staticmethod
    def get_session_history(
        db: Session,
        session_id: str,
        limit: int = 50
    ) -> List[ChatLogDB]:
        """Get chat history for a session."""
        return db.query(ChatLogDB).filter(
            ChatLogDB.session_id == session_id
        ).order_by(ChatLogDB.created_at.desc()).limit(limit).all()

    @staticmethod
    def get_all_logs(
        db: Session,
        workspace_id: str,
        limit: int = 50,
        skip: int = 0
    ) -> List[ChatLogDB]:
        """Get all chat logs for a workspace with pagination."""
        return db.query(ChatLogDB).filter(
            ChatLogDB.workspace_id == workspace_id
        ).order_by(ChatLogDB.created_at.desc()).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_analytics(
        db: Session,
        workspace_id: str
    ) -> Dict:
        """Get analytics for workspace chat logs."""
        from sqlalchemy import func
        
        total_chats = db.query(func.count(ChatLogDB.id)).filter(
            ChatLogDB.workspace_id == workspace_id
        ).scalar()
        
        escalated_chats = db.query(func.count(ChatLogDB.id)).filter(
            ChatLogDB.workspace_id == workspace_id,
            ChatLogDB.escalated_to_human == True
        ).scalar()
        
        resolved_chats = db.query(func.count(ChatLogDB.id)).filter(
            ChatLogDB.workspace_id == workspace_id,
            ChatLogDB.resolved_by_human == True
        ).scalar()
        
        failed_guardrails = db.query(func.count(ChatLogDB.id)).filter(
            ChatLogDB.workspace_id == workspace_id,
            ChatLogDB.passed_guardrails == False
        ).scalar()
        
        avg_response_time = db.query(func.avg(ChatLogDB.response_time_ms)).filter(
            ChatLogDB.workspace_id == workspace_id,
            ChatLogDB.response_time_ms != None
        ).scalar()
        
        return {
            "total_chats": total_chats or 0,
            "escalated_chats": escalated_chats or 0,
            "resolved_chats": resolved_chats or 0,
            "failed_guardrails": failed_guardrails or 0,
            "avg_response_time_ms": float(avg_response_time) if avg_response_time else 0,
            "escalation_rate": (escalated_chats / total_chats * 100) if total_chats > 0 else 0
        }