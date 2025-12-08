from utils.get_db import Base, engine

from models.user_db_model import UserDB
from models.workspaces_db_model import WorkspaceDB
from models.knowledge_base_db import FaqDB

def init_db():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created.")

init_db()