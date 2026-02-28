import os
import shutil
import tempfile
from contextlib import asynccontextmanager

import faiss
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.embedding_service import build_faiss_index, get_embeddings, search_index
from services.pdf_processor import chunk_text, extract_text
from services.rag_service import generate_answer

# --------------------------------------------------------------------------- #
#  In-memory session state (single-user; extend to per-session dict if needed) #
# --------------------------------------------------------------------------- #
session: dict = {
    "chunks": [],
    "index": None,
    "pdf_name": None,
}


# --------------------------------------------------------------------------- #
#  App factory                                                                 #
# --------------------------------------------------------------------------- #
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Nothing to pre-load; SentenceTransformer is loaded lazily in embedding_service
    yield


app = FastAPI(title="SemanticPDF RAG API", version="1.0.0", lifespan=lifespan)

# Allow any localhost origin (covers Vite on 5173, 8080, 3000, or any other port)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------------------------------- #
#  Request / Response schemas                                                  #
# --------------------------------------------------------------------------- #
class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    answer: str


class UploadResponse(BaseModel):
    success: bool
    pdf_name: str
    num_chunks: int
    message: str


# --------------------------------------------------------------------------- #
#  Endpoints                                                                   #
# --------------------------------------------------------------------------- #
@app.get("/health")
async def health():
    return {"status": "ok", "pdf_loaded": session["pdf_name"] is not None}


@app.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    """
    Accept a PDF, extract + chunk text, build FAISS index.
    Stores everything in the global session dict.
    """
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    # Save to a temp file so pypdf can read it
    suffix = ".pdf"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        text = extract_text(tmp_path)
        if not text.strip():
            raise HTTPException(status_code=422, detail="Could not extract text from this PDF.")

        chunks = chunk_text(text)
        embeddings = get_embeddings(chunks)
        index = build_faiss_index(embeddings)

        # Store in session
        session["chunks"] = chunks
        session["index"] = index
        session["pdf_name"] = file.filename

    finally:
        os.unlink(tmp_path)

    return UploadResponse(
        success=True,
        pdf_name=file.filename,
        num_chunks=len(chunks),
        message=f"PDF indexed successfully into {len(chunks)} chunks.",
    )


@app.post("/chat", response_model=ChatResponse)
async def chat(body: ChatRequest):
    """
    Accept a user question, retrieve relevant chunks, generate answer with Gemini.
    """
    if not session["index"] or not session["chunks"]:
        raise HTTPException(
            status_code=400,
            detail="No PDF has been uploaded yet. Please upload a PDF first.",
        )

    if not body.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    retrieved = search_index(
        query=body.message,
        chunks=session["chunks"],
        index=session["index"],
        top_k=3,
    )

    answer = generate_answer(query=body.message, retrieved_chunks=retrieved)

    return ChatResponse(answer=answer)
