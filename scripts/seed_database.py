import json
import sys
from pathlib import Path
root = Path(__file__).resolve().parents[1]
backend = root / "backend"
if not backend.exists():
    backend = Path("/app")
sys.path.insert(0, str(backend))
from sqlalchemy import select
from app.core.database import SessionLocal
from app.models import Challenge

challenge_root = root / "challenges/shopping_cart"
if not challenge_root.exists():
    challenge_root = Path("/challenges/shopping_cart")
metadata_path = challenge_root / "challenge.json"
if not metadata_path.is_file():
    metadata_path = challenge_root / "challenge.public.json"
meta = json.loads(metadata_path.read_text(encoding="utf-8"))
files = {p.name: p.read_text() for p in challenge_root.glob("*.py")}
with SessionLocal.begin() as db:
    if not db.scalar(select(Challenge).where(Challenge.title == meta["title"])):
        db.add(Challenge(**meta, starter_files=files, evaluation_rubric={"correctness": 40, "quality": 30, "reasoning": 30}))
        print("Challenge seeded")
    else: print("Challenge already exists")

