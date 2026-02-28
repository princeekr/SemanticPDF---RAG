from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
from google import genai
from dotenv import load_dotenv
import unicodedata
import numpy as np
import faiss
import re
import os

# Load environment variables
load_dotenv()

# ---------------- CLEANING ---------------- #

def clean_text(text):
    text = unicodedata.normalize("NFKC", text)

    text = text.replace("’", "'")
    text = text.replace("‘", "'")

    ligature_map = {
        "Ɵ": "ti", "ƫ": "tt",
        "ﬁ": "fi", "ﬂ": "fl", "ﬀ": "ff",
        "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st",
        "\ufb01": "fi", "\ufb02": "fl", "\ufb00": "ff",
        "\ufb03": "ffi", "\ufb04": "ffl",
    }

    for bad, good in ligature_map.items():
        text = text.replace(bad, good)

    text = re.sub(r'-\n(\w)', r'\1', text)
    text = re.sub(r'(?<=[a-z])\n(?=[a-z])', '', text)
    text = re.sub(r'[\x00-\x1f\x7f]', '', text)
    text = re.sub(r'[•→▣▪►◆●]', '', text)
    text = re.sub(r'(?<!\w)\d+\.\s', ' ', text)
    text = re.sub(r'\s+', ' ', text)

    return text.strip()


# ---------------- EXTRACTION ---------------- #

def extract_text(pdf_path):
    reader = PdfReader(pdf_path)
    text = ""

    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"

    return clean_text(text)


# ---------------- CHUNKING ---------------- #

def chunk_text(text):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=150,
        separators=["\n\n", "\n", ". ", "? ", "! ", " ", ""]
    )
    return splitter.split_text(text)


# ---------------- EMBEDDINGS ---------------- #

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

def get_embeddings(chunks):
    embeddings = embedding_model.encode(
        chunks,
        normalize_embeddings=True,
        convert_to_numpy=True
    )
    return embeddings.astype("float32")


# ---------------- FAISS ---------------- #

def build_faiss_index(embeddings):
    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)
    return index


def search(query, chunks, index, top_k=3):
    query_embedding = embedding_model.encode(
        [query],
        normalize_embeddings=True,
        convert_to_numpy=True
    ).astype("float32")

    scores, indices = index.search(query_embedding, min(top_k, len(chunks)))

    results = []
    for score, idx in zip(scores[0], indices[0]):
        results.append({
            "chunk": chunks[idx],
            "score": float(score)
        })

    return results


# ---------------- GEMINI GENERATION ---------------- #

client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY"))

def generate_answer(query, retrieved_chunks):
    context = "\n\n".join([r["chunk"] for r in retrieved_chunks])

    prompt = f"""
You are a helpful AI assistant.

Answer the question using ONLY the context below.
If the answer is not present, say:
"I cannot find the answer in the provided document."

Context:
{context}

Question:
{query}

Answer:
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",  # change if needed
        contents=prompt
    )

    return response.text


# ---------------- MAIN PIPELINE ---------------- #

def main():
    print("\n📄 Loading and indexing PDF...")

    text = extract_text("pdfs/test1.pdf")
    chunks = chunk_text(text)

    embeddings = get_embeddings(chunks)
    index = build_faiss_index(embeddings)

    print("✅ PDF indexed successfully!")
    print("Ask your questions below (type 'exit' to quit)\n")

    while True:
        query = input("🧑 You: ").strip()

        if query.lower() in ["exit", "quit"]:
            print("👋 Exiting RAG system.")
            break

        if not query:
            continue

        retrieved_chunks = search(query, chunks, index, top_k=2)
        final_answer = generate_answer(query, retrieved_chunks)

        print("\n🤖 RAG Answer:\n")
        print(final_answer)
        print("\n" + "-" * 60 + "\n")


if __name__ == "__main__":
    main()