from fastapi import FastAPI

from app.api import health

app = FastAPI(title="Paisa Vasool")

app.include_router(health.router, prefix="/api")
