import io

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
)
from sqlalchemy.orm import Session
from pypdf import PdfReader
from docx import Document

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.resume import Resume
from app.schemas.resume import ResumeCreate, ResumeUpdate, ResumeOut
from app.services.resume_ai import review_resume

router = APIRouter(prefix="/resumes", tags=["resumes"])

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


def extract_resume_text(filename: str, file_content: bytes) -> str:
    extension = filename.lower().rsplit(".", 1)[-1]

    try:
        if extension == "pdf":
            reader = PdfReader(io.BytesIO(file_content))
            text = "\n".join(
                page.extract_text() or "" for page in reader.pages
            )

        elif extension == "docx":
            document = Document(io.BytesIO(file_content))

            paragraphs = [p.text for p in document.paragraphs]

            tables = [
                " | ".join(cell.text for cell in row.cells)
                for table in document.tables
                for row in table.rows
            ]

            text = "\n".join(paragraphs + tables)

        else:
            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX files are supported."
            )

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not read this file. Please upload a valid PDF or DOCX."
        )

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found. Scanned PDFs are not supported."
        )

    return text.strip()

@router.post("/upload", response_model=ResumeOut, status_code=201)
def upload_resume(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not title.strip():
        raise HTTPException(
            status_code=400,
            detail="Resume title cannot be empty."
        )

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Please select a file."
        )

    extension = file.filename.lower().rsplit(".", 1)[-1]

    if extension not in {"pdf", "docx"}:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    file_content = file.file.read(MAX_FILE_SIZE + 1)

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Maximum file size is 5 MB."
        )

    extracted_text = extract_resume_text(
        file.filename,
        file_content
    )

    resume = Resume(
        title=title.strip(),
        content=extracted_text,
        owner_id=current_user.id,
    )

    try:
        db.add(resume)
        db.commit()
        db.refresh(resume)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save the uploaded resume."
        )

    return resume


@router.post("/", response_model=ResumeOut, status_code=201)
def create_resume(
    payload: ResumeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = Resume(title=payload.title, content=payload.content, owner_id=current_user.id)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("/", response_model=list[ResumeOut])
def list_resumes(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return db.query(Resume).filter(Resume.owner_id == current_user.id).all()


def _get_owned_resume(resume_id: int, db: Session, current_user: User) -> Resume:
    resume = db.get(Resume, resume_id)
    if not resume or resume.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_owned_resume(resume_id, db, current_user)


@router.put("/{resume_id}", response_model=ResumeOut)
def update_resume(
    resume_id: int,
    payload: ResumeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = _get_owned_resume(resume_id, db, current_user)
    if payload.title is not None:
        resume.title = payload.title
    if payload.content is not None:
        resume.content = payload.content
    db.commit()
    db.refresh(resume)
    return resume


@router.delete("/{resume_id}", status_code=204)
def delete_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = _get_owned_resume(resume_id, db, current_user)
    db.delete(resume)
    db.commit()


@router.post("/{resume_id}/review", response_model=ResumeOut)
def review_resume_endpoint(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Calls the AI provider to generate feedback and stores it on the resume."""
    resume = _get_owned_resume(resume_id, db, current_user)
    feedback = review_resume(resume.content)
    resume.ai_feedback = feedback
    db.commit()
    db.refresh(resume)
    return resume
