"""
seed.py – Creates the default user and verifies the database is ready.
Run once: python seed.py
"""
from database import SessionLocal, create_tables
from models import User


def seed():
    create_tables()
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.id == 1).first()
        if not existing:
            default_user = User(id=1, name="Student", avatar="owl", points=0, level=1, streak=0)
            db.add(default_user)
            db.commit()
            print("✅ Default user created (id=1)")
        else:
            print("ℹ️  Default user already exists")
        print("✅ Database ready")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
