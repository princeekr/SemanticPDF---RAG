# SemanticPDF

SemanticPDF is a full-stack Retrieval-Augmented Generation (RAG) application that enables users to upload PDF documents and ask natural language questions grounded strictly in the uploaded content.

The system combines semantic search using vector embeddings with large language model generation to produce accurate, context-aware answers.

---

## Overview

SemanticPDF allows users to:

- Create an account and log in securely
- Upload any PDF document
- Ask questions about the uploaded document
- Receive grounded answers generated using a RAG pipeline
- Interact through a modern ChatGPT-style interface

The application is built with a modular frontend and backend architecture, ensuring scalability and clean separation of concerns.

---

## Architecture

### Frontend
- React (Vite)
- TailwindCSS
- Modern chat-style UI
- Authentication interface
- File upload and chat interaction

### Backend
- Python
- FastAPI
- SentenceTransformers (MiniLM)
- FAISS (Vector similarity search)
- Gemini API (LLM generation)
- PDF parsing and preprocessing pipeline

---

## RAG Pipeline

The system follows a complete Retrieval-Augmented Generation workflow:

1. PDF Ingestion  
   Extracts text from uploaded PDF files.

2. Cleaning & Normalization  
   Fixes encoding issues, removes artifacts, and standardizes text.

3. Chunking  
   Splits document into overlapping segments for semantic retrieval.

4. Embedding Generation  
   Converts chunks into 384-dimensional normalized vectors using SentenceTransformer.

5. Vector Indexing  
   Stores embeddings inside FAISS using cosine similarity (IndexFlatIP).

6. Retrieval  
   Converts user query into embedding and retrieves top relevant chunks.

7. Generation  
   Injects retrieved context into Gemini to generate grounded answers.

---

## User Interface

### Authentication

Login and Signup interface with a clean, modern layout.

![Login Page](src/assets/ragPdf-login.png)

---

### Dashboard Greeting & Upload

Time-based greeting and PDF upload interface.

![Greeting Screen](src/assets/ragPdf-home.png)

---

### Chat Interface

ChatGPT-style conversation layout with uploaded PDF context.

![Chat Interface](src/assets/ragPdf-op.png)

---

## Author

Prince
