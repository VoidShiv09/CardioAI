"""
FastAPI router — medical & ECG report extraction and PDF export endpoints.

Routes:
  POST /api/reports/extract  → ExtractionResponse
  POST /api/reports/pdf      → Downloadable PDF binary
"""

from __future__ import annotations
import io
import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse

from app.schemas.report import ExtractionResponse, ReportPDFRequest
from app.services import report_service, pdf_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Reports"])

_MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB per file
_ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg",
    "application/octet-stream",
}

@router.post(
    "/reports/extract",
    response_model=ExtractionResponse,
    summary="Extract clinical & ECG values from medical documents",
    description=(
        "Upload one or more medical reports and/or ECG recordings at once (PDF, JPG, PNG). "
        "The service extracts lab parameters (BP, cholesterol, glucose, age) and reads ECG "
        "findings using on-device OCR and document analysis."
    ),
)
async def extract_reports(
    files: Optional[List[UploadFile]] = File(default=None),
    file: Optional[UploadFile] = File(default=None),
) -> ExtractionResponse:
    """
    Accepts single or multi-file uploads (e.g. 1 blood test PDF + 1 ECG image).
    """
    uploaded_list: List[UploadFile] = []
    if files:
        uploaded_list.extend(files)
    if file and file not in uploaded_list:
        uploaded_list.append(file)

    if not uploaded_list:
        raise HTTPException(
            status_code=400,
            detail="No files provided. Please upload at least one medical report or ECG document.",
        )

    file_items: list[tuple[str, bytes, str]] = []

    for f in uploaded_list:
        filename = f.filename or "uploaded_document"
        content_type = f.content_type or ""
        ext = filename.lower().split(".")[-1] if "." in filename else ""

        is_supported = (
            content_type in _ALLOWED_CONTENT_TYPES or
            ext in {"pdf", "jpg", "jpeg", "png", "webp"}
        )
        if not is_supported:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type for '{filename}'. Accepted formats: PDF, JPEG, PNG, WEBP.",
            )

        try:
            f_bytes = await f.read()
        except Exception as exc:
            raise HTTPException(
                status_code=500, detail=f"Failed to read file '{filename}': {exc}"
            ) from exc

        if len(f_bytes) > _MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File '{filename}' exceeds maximum allowed size of 15 MB.",
            )

        file_items.append((filename, f_bytes, content_type))

    try:
        response = await report_service.extract_from_multiple_files(file_items)
        return response
    except Exception as exc:
        logger.exception("Error processing uploaded documents")
        raise HTTPException(
            status_code=500, detail=f"Document analysis failed: {exc}"
        ) from exc


@router.post(
    "/reports/pdf",
    summary="Generate a downloadable PDF health report",
    description=(
        "Generates a downloadable PDF report based on assessment findings. "
        "Strictly enforces medical rules: manual assessments and non-ECG uploads "
        "never contain an ECG analysis section."
    ),
)
async def generate_pdf_report(request: ReportPDFRequest):
    try:
        pdf_bytes = pdf_service.generate_cardioai_pdf(request.model_dump())
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=CardioAI_Health_Report.pdf"
            },
        )
    except Exception as exc:
        logger.exception("Error generating PDF report")
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {exc}") from exc
