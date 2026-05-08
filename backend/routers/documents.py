from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel

from models.database import get_db, Application
from routers.auth import get_current_user

router = APIRouter()


class DocumentTypeInfo(BaseModel):
    id: str
    name: str
    fields: list[str]


DOCUMENT_TYPES = {
    "sktm": {
        "id": "sktm",
        "name": "Surat Keterangan Tidak Mampu",
        "description": "Surat untuk kebutuhan bantuan sosial, sekolah, atau kesehatan",
        "fields": ["keperluan", "penghasilan_bulanan", "jumlah_tanggungan", "alasan"],
    },
    "domisili": {
        "id": "domisili",
        "name": "Surat Keterangan Domisili",
        "description": "Surat bukti tinggal di suatu wilayah",
        "fields": ["tujuan", "lama_tinggal"],
    },
    "ktp": {
        "id": "ktp",
        "name": "Surat Pengantar KTP/KK",
        "description": "Surat pengantar untuk pembuatan atau mutasi KTP/KK",
        "fields": ["jenis_permohonan", "alasan"],
    },
    "sku": {
        "id": "sku",
        "name": "Surat Keterangan Usaha",
        "description": "Surat keterangan untuk keperluan usaha",
        "fields": ["nama_usaha", "jenis_usaha", "alamat_usaha", "tahun_berdiri"],
    },
}


@router.get("/types")
async def get_document_types():
    return DOCUMENT_TYPES


@router.get("/{document_type}/fields")
async def get_fields(document_type: str):
    doc = DOCUMENT_TYPES.get(document_type)
    if not doc:
        raise HTTPException(status_code=404, detail="Document type not found")
    return doc