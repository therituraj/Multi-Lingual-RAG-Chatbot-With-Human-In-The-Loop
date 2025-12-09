from utils.get_db import Base, engine

from models.user_db_model import UserDB
from models.workspaces_db_model import WorkspaceDB
from models.faqs_db import FaqDB
from models.knowledge_base_db import KnowledgeBase
from models.ChatLogDB import ChatLogDB
from models.chatbot_widget_db import ChatbotWidgetDB


def init_db():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created.")

init_db()