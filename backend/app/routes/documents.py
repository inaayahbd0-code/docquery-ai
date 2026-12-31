from pathlib import Path
import uuid
import logging
from fastapi.concurrency import run_in_threadpool
from app.services.chunk_service import split_text
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import get_current_user
from app.db.database import get_db
from app.models.chunks import DocumentChunk
from app.models.document import Document
from app.models.user import User
from app.schemas.document import DocumentResponse
from app.services.ai import generate_summary
from app.services.pdf_service import extract_text_from_pdf
from app.services.embedding_service import generate_embedding

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

UPLOAD_DIRECTORY = Path("app/uploads")



logger = logging.getLogger(__name__)
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type != "application/pdf":
        raise HTTPException(400, "Only PDF files are allowed.")

    contents = await file.read(MAX_FILE_SIZE + 1)
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(413, "File must be 10 MB or smaller.")
    if not contents.startswith(b"%PDF-"):
        raise HTTPException(400, "This is not a valid PDF.")

    UPLOAD_DIRECTORY.mkdir(parents=True, exist_ok=True)
    unique_filename = f"{uuid.uuid4()}.pdf"
    destination = UPLOAD_DIRECTORY / unique_filename
    destination.write_bytes(contents)

    saved = False
    try:
        try:
            text = await run_in_threadpool(extract_text_from_pdf, destination)
        except Exception:
            raise HTTPException(400, "Could not read this PDF.")

        if not text.strip():
            raise HTTPException(422, "No text found. Scanned PDFs aren't supported.")

        try:
            summary = await run_in_threadpool(generate_summary, text)
            chunks = [
                DocumentChunk(chunk_text=part, embedding=await generate_embedding(part))
                for part in split_text(text)
            ]
        except Exception:
            logger.exception("AI processing failed")
            raise HTTPException(502, "AI processing failed. Please try again.")

        new_document = Document(
            filename=file.filename,
            stored_filename=unique_filename,
            filepath=str(destination),
            content_type=file.content_type,
            file_size=len(contents),
            extracted_text=text,
            summary=summary,
            status="completed",
            user_id=current_user.id,
            chunks=chunks,
        )
        db.add(new_document)
        await db.commit()  # document and chunks are saved together
        saved = True
    finally:
        if not saved:
            destination.unlink(missing_ok=True)

    return new_document


@router.get("/", response_model=list[DocumentResponse])
async def get_documents(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    result = await db.execute(
        select(Document).where(
            Document.user_id == current_user.id
        )
    )

    documents = result.scalars().all()

    return documents

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Document).where(
            Document.id == document_id,
            Document.user_id == current_user.id,
        )
    )

    document = result.scalar_one_or_none()

    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")

    return document


@router.get("/{document_id}/download")
async def download_document(
    document_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    result = await db.execute(
        select(Document).where(
            Document.id == document_id
        )
    )

    document = result.scalar_one_or_none()

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    if document.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )
    if not Path(document.filepath).exists():
        raise HTTPException(404, "The original file is no longer available.")

    return FileResponse(
        path=document.filepath,
        filename=document.filename,
    )


@router.delete("/{document_id}")
async def delete_document(
    document_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Document).where(Document.id == document_id, Document.user_id == current_user.id))
    document = result.scalar_one_or_none()
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found. ")
    
    file_path = Path(document.filepath)

    await db.delete(document)
    await db.commit()

    try:
        file_path.unlink(missing_ok=True)
    except OSError:
        logger.exception("Could not remove file for document %s", document_id)

    return {
        "message": "Document deleted successfully."
    }