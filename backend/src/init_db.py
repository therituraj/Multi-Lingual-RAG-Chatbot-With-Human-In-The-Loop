"""Create or update the database tables. Same as `alembic upgrade head`."""
from alembic import command
from alembic.config import Config

from config import BACKEND_DIR

if __name__ == "__main__":
    command.upgrade(Config(BACKEND_DIR / "alembic.ini"), "head")
