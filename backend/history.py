from fastapi import APIRouter
from data_store import history

router = APIRouter()

@router.get("/api/history")
def get_history():

    return history