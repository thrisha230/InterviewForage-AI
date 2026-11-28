from collections.abc import Generator

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings


class Base(DeclarativeBase):
    pass


_settings = get_settings()
url = make_url(
    _settings.database_url
    or "postgresql+psycopg://unconfigured:unconfigured@127.0.0.1/unconfigured"
)
if url.get_backend_name() != "postgresql":
    raise ValueError("DATABASE_URL must point to PostgreSQL")
if "sslmode" not in url.query:
    url = url.update_query_dict({"sslmode": "require"})

engine = create_engine(
    url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=5,
)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    if not _settings.database_url:
        raise HTTPException(503, "PostgreSQL is not configured. Set DATABASE_URL in backend/.env and restart the backend.")
    db = SessionLocal()
    try:
        yield db
    except OperationalError as exc:
        raise HTTPException(503, "PostgreSQL is unavailable. Check the connection settings and try again.") from exc
    finally:
        db.close()

