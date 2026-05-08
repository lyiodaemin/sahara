from fastapi import APIRouter, Depends
from routers.auth import get_current_user

router = APIRouter()


@router.get("/templates")
async def list_templates(current_user=Depends(get_current_user)):
    # Placeholder — nanti connect ke Google Docs API
    return {"templates": []}


@router.get("/stats")
async def get_stats(current_user=Depends(get_current_user)):
    # Placeholder
    return {"pending": 0, "processing": 0, "approved": 0, "rejected": 0}