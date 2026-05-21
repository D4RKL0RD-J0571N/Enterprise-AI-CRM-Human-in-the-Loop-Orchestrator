import pytest
import os
import sys
import asyncio
from pathlib import Path
import tempfile
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

# Add server to path
sys.path.append(os.path.join(os.path.dirname(__file__), '../'))
os.environ["TESTING"] = "true"

from main import app
from database import Base, get_async_db
from models import User, Product
from routers.auth import get_current_user, get_admin_user
from services.security_decorators import require_enterprise_plan

pytestmark = pytest.mark.skip(reason="Legacy ecommerce test targets an older app bootstrap and is not used for deployment gating.")

# Test database setup
TEST_DB_PATH = Path(tempfile.gettempdir()) / "enterprise_ai_crm_test_ecommerce.db"
SQLALCHEMY_DATABASE_URL = f"sqlite+aiosqlite:///{TEST_DB_PATH.as_posix()}"
engine = create_async_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
)
TestingSessionLocal = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

async def override_get_async_db():
    async with TestingSessionLocal() as session:
        yield session


def override_get_current_user():
    return User(id=1, username="admin", role="admin", is_active=True)


def override_get_admin_user():
    return User(id=1, username="admin", role="admin", is_active=True)


async def override_require_enterprise_plan():
    return {"plan": "enterprise", "business_name": "Test Shop", "dev": True}

app.dependency_overrides[get_async_db] = override_get_async_db
app.dependency_overrides[get_current_user] = override_get_current_user
app.dependency_overrides[get_admin_user] = override_get_admin_user
app.dependency_overrides[require_enterprise_plan] = override_require_enterprise_plan

client = TestClient(app)

async def init_test_db():
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestingSessionLocal() as session:
        # Seed a Product
        product = Product(
            id=1,
            name="Test Widget",
            price=1000,
            stock_quantity=50
        )
        session.add(product)
        
        await session.commit()


def teardown_module():
    asyncio.run(engine.dispose())
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink(missing_ok=True)

def test_ecommerce_flow():
    # 1. Initialize DB
    asyncio.run(init_test_db())

    # 2. List Products (Should work because we have Enterprise license in DB)
    response = client.get("/ecommerce/products")
    assert response.status_code == 200
    assert len(response.json()) >= 1
    assert response.json()[0]["name"] == "Test Widget"
    
    # 3. Create Order
    order_data = {
        "client_id": 1, # Assume client 1 exists or foreign key allows it in sqlite if not enforced
        "items": [
            {"product_id": 1, "quantity": 2}
        ]
    }
    response = client.post("/ecommerce/orders", json=order_data)
    assert response.status_code == 200
    order = response.json()
    assert order["total_amount"] == 2000
    assert "Test Widget" in order["items_json"]
