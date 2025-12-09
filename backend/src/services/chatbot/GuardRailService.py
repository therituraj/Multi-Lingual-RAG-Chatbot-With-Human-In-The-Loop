import re
from typing import Dict, List, Tuple

class GuardrailsService:
    """
    Simple guardrails for chat messages.
    Checks for inappropriate content, PII, and off-topic queries.
    """
    
    # Configurable thresholds
    MAX_MESSAGE_LENGTH = 2000
    MIN_MESSAGE_LENGTH = 1
    
    # Patterns for basic content filtering
    INAPPROPRIATE_PATTERNS = [
        r'\b(hack|exploit|bypass|cheat)\b',
        r'\b(illegal|criminal|fraud)\b',
        # Add more patterns as needed
    ]
    
    # PII patterns (basic detection)
    PII_PATTERNS = [
        r'\b\d{3}-\d{2}-\d{4}\b',  # SSN
        r'\b\d{16}\b',  # Credit card
        r'\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b',  # Email (case insensitive)
    ]
    
    # Spam detection
    SPAM_PATTERNS = [
        r'(click here|buy now|limited offer)',
        r'(www\.|http)',
    ]
    
    @staticmethod
    def check_message(message: str) -> Tuple[bool, List[str]]:
        """
        Check if message passes guardrails.
        Returns: (passed: bool, flags: List[str])
        """
        flags = []
        
        # Length check
        if len(message) < GuardrailsService.MIN_MESSAGE_LENGTH:
            flags.append("message_too_short")
        if len(message) > GuardrailsService.MAX_MESSAGE_LENGTH:
            flags.append("message_too_long")
        
        # Inappropriate content check
        for pattern in GuardrailsService.INAPPROPRIATE_PATTERNS:
            if re.search(pattern, message, re.IGNORECASE):
                flags.append("inappropriate_content")
                break
        
        # PII check
        for pattern in GuardrailsService.PII_PATTERNS:
            if re.search(pattern, message, re.IGNORECASE):
                flags.append("pii_detected")
                break
        
        # Spam check
        for pattern in GuardrailsService.SPAM_PATTERNS:
            if re.search(pattern, message, re.IGNORECASE):
                flags.append("spam_detected")
                break
        
        # Empty or whitespace only
        if not message.strip():
            flags.append("empty_message")
        
        passed = len(flags) == 0
        return passed, flags
    
    @staticmethod
    def get_guardrail_response(flags: List[str]) -> str:
        """Get appropriate response message for failed guardrails."""
        if "pii_detected" in flags:
            return "I noticed your message contains sensitive personal information. For your security, please avoid sharing personal details like SSN, credit card numbers, or emails."
        elif "inappropriate_content" in flags:
            return "I'm sorry, but I can't assist with that type of request. Please ask something else."
        elif "spam_detected" in flags:
            return "Your message appears to contain spam or promotional content. Please ask a genuine question."
        elif "message_too_long" in flags:
            return f"Your message is too long. Please keep it under {GuardrailsService.MAX_MESSAGE_LENGTH} characters."
        elif "empty_message" in flags:
            return "Please send a valid message."
        else:
            return "Your message didn't pass our content guidelines. Please rephrase and try again."