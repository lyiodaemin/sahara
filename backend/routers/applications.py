import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional

from models.database import get_db, Application, AuditLog
from routers.auth import get_current_user

router = APIRouter()


def generate_tracking_number() -> str:
    ts = datetime.utcnow().strftime("%Y%m%d")
    uid = uuid.uuid4().hex[:6].upper()
    return f"SAH-{ts}-{uid}"


# --- Schemas ---
class ApplicationCreate(BaseModel):
    document_type: str
    applicant_nik: str = Field(min_length=16, max_length=16)
    applicant_name: str
    applicant_address: str
    applicant_phone: str
    form_data: dict


class ApplicationStatusUpdate(BaseModel):
    status: str  # pending | processing | approved | rejected
    staff_notes: Optional[str] = None
    rejection_reason: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    tracking_number: str
    document_type: str
    status: str
    applicant_name: str
    applicant_nik: str
    applicant_address: str
    applicant_phone: str
    form_data: str
    staff_notes: Optional[str] = None
    rejection_reason: Optional[str] = None
    document_path: Optional[str] = None
    assigned_to: Optional[str] = None
    created_at: datetime
    processed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- Routes ---
@router.post("/", status_code=201)
async def create_application(
    data: ApplicationCreate,
    db: AsyncSession = Depends(get_db),
):
    app = Application(
        tracking_number=generate_tracking_number(),
        document_type=data.document_type,
        applicant_nik=data.applicant_nik,
        applicant_name=data.applicant_name,
        applicant_address=data.applicant_address,
        applicant_phone=data.applicant_phone,
        form_data=data.form_data.json() if hasattr(data.form_data, 'json') else str(data.form_data),
        status="pending",
    )
    db.add(app)
    await db.commit()
    await db.refresh(app)

    # Audit log
    log = AuditLog(application_id=app.id, action="SUBMIT", details=f"New {data.document_type} application")
    db.add(log)
    await db.commit()

    return {"id": app.id, "tracking_number": app.tracking_number}


@router.get("/{tracking_number}", response_model=ApplicationResponse)
async def get_application(
    tracking_number: str,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Application).where(Application.tracking_number == tracking_number)
    )
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return app


@router.patch("/{tracking_number}")
async def update_application(
    tracking_number: str,
    data: ApplicationStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user),
):
    result = await db.execute(select(Application).where(Application.tracking_number == tracking_number))
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    app.status = data.status
    if data.staff_notes:
        app.staff_notes = data.staff_notes
    if data.rejection_reason:
        app.rejection_reason = data.rejection_reason
    if data.status in ("approved", "rejected"):
        app.processed_at = datetime.utcnow()

    log = AuditLog(
        application_id=app.id,
        user_id=str(current_user.id) if hasattr(current_user, 'id') else None,
        action=f"STATUS_CHANGE:{data.status}",
        details=data.staff_notes or "",
    )
    db.add(log)
    await db.commit()
    return {"ok": True, "status": data.status}


@router.get("/")
async def list_applications(
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user),
):
    query = select(Application).order_by(Application.created_at.desc())
    if status:
        query = query.where(Application.status == status)
    result = await db.execute(query)
    apps = result.scalars().all()
    return [{"id": a.id, "tracking_number": a.tracking_number, "document_type": a.document_type,
             "status": a.status, "applicant_name": a.applicant_name, "created_at": a.created_at}
            for a in apps]


@router.patch("/{id}/status")
async def update_status(
    id: int,
    data: ApplicationStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    result = await db.execute(select(Application).where(Application.id == id))
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    app.status = data.status
    if data.staff_notes:
        app.staff_notes = data.staff_notes
    if data.rejection_reason:
        app.rejection_reason = data.rejection_reason
    if data.status in ("approved", "rejected"):
        app.processed_at = datetime.utcnow()

    log = AuditLog(application_id=id, user_id=current_user.id if hasattr(current_user, 'id') else None,
                   action=f"STATUS_CHANGE:{data.status}", details=data.staff_notes or "")
    db.add(log)
    await db.commit()
    return {"ok": True}