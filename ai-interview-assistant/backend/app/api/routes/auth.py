from fastapi import APIRouter, Depends

from app.core.auth import get_current_user, revoke_user_sessions

router = APIRouter()


@router.post("/auth/logout")
def logout(current_user=Depends(get_current_user)):
    revoke_user_sessions(current_user["uid"])
    return {"message": "You have been logged out successfully."}
