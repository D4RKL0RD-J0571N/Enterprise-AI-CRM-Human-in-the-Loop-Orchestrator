from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import whatsapp, websocket, conversations, admin, auth, system, ecommerce, clients, notifications, search, dashboard
from database import engine, Base
from logger import setup_logger

import os
import sys

logger = setup_logger("main")

# CORS Configurations
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS", 
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174"
).split(",")

# Create tables
try:
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified/created successfully")
except Exception as e:
    logger.critical(f"Database initialization failed: {e}")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start worker tasks
    import asyncio
    from services.maintenance import cleanup_stale_messages
    from routers.websocket import start_heartbeat
    
    # Run tasks in background
    cleanup_task = asyncio.create_task(cleanup_stale_messages())
    heartbeat_task = asyncio.create_task(start_heartbeat())
    
    logger.info("Lifespan: Maintenance and Heartbeat tasks started")
    
    yield
    
    # Shutdown: Clean up if needed
    cleanup_task.cancel()
    heartbeat_task.cancel()
    logger.info("Lifespan: Worker tasks stopped")

app = FastAPI(title="WhatsApp AI Dashboard", lifespan=lifespan)


from fastapi import Request
from fastapi.responses import JSONResponse
from services.licensing import LicensingService
from sqlalchemy import select
from database import SessionLocal
from models import AIConfig

@app.middleware("http")
async def license_enforcer(request: Request, call_next):
    # Bypass for automated tests
    if os.getenv("TESTING") == "true" or 'pytest' in sys.modules:
        return await call_next(request)

    # Skip license checks for internal/diagnostic/auth routes
    # and crucial admin routes (to upload the license!)
    open_paths = [
        "/auth", 
        "/metrics", 
        "/docs", 
        "/openapi.json", 
        "/admin",   # Allow all admin routes (config, license, branding, etc.)
        "/ws",      # WebSocket connections
        "/system",  # System health/status endpoints
    ]
    
    # Skip OPTIONS requests (CORS preflight)
    if request.method == "OPTIONS":
        return await call_next(request)

    # Root path
    if request.url.path == "/" or request.url.path == "":
        return await call_next(request)
        
    for path in open_paths:
        if request.url.path.startswith(path):
            return await call_next(request)

    # For all other routes, verify license
    try:
        # 0. Bypass if DEV_MODE is active
        if os.getenv("DEV_MODE") == "true":
            return await call_next(request)

        # Retrieve License Key from DB
        with SessionLocal() as db:
            # First, check if the table and column exist to avoid 500 errors during migration lags
            from sqlalchemy import inspect
            inspector = inspect(engine)
            if 'ai_configs' not in inspector.get_table_names():
                return await call_next(request) # Allow setup
                
            columns = [c['name'] for c in inspector.get_columns('ai_configs')]
            if 'license_key' not in columns:
                # Column doesn't exist yet, likely a migration is pending or running
                # We allow the request to proceed to avoid total lockout during startup
                return await call_next(request)

            result = db.execute(select(AIConfig).filter(AIConfig.is_active == True))
            config = result.scalars().first()
            
            if not config or not config.license_key:
                 return JSONResponse(
                    status_code=402, 
                    content={"detail": "No License Key Found. Please activate your product in the Admin Panel."}
                )
            
            # Verify validity
            LicensingService.verify_license(config.license_key)
            
    except Exception as e:
        logger.error(f"License enforcement error: {e}")
        return JSONResponse(
            status_code=402, 
            content={"detail": str(e)}
        )

    return await call_next(request)

app.include_router(auth.router)
app.include_router(whatsapp.router)
app.include_router(websocket.router)
app.include_router(conversations.router)
app.include_router(admin.router)
app.include_router(ecommerce.router)
app.include_router(clients.router)
app.include_router(notifications.router)
app.include_router(search.router)
app.include_router(dashboard.router)
app.include_router(system.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus Metrics — Disabled for demo deployment
# To re-enable: pip install prometheus_client, uncomment below
# from prometheus_client import make_asgi_app
# metrics_app = make_asgi_app()
# app.mount("/metrics", metrics_app)

@app.get("/")
def root():
    logger.debug("Health check endpoint accessed")
    return {"status": "ok", "message": "Backend is running"}
