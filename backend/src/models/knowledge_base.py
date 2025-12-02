from pydantic import BaseModel

class Faqs(BaseModel):
  question: str
  answer: str
  isPublished: bool