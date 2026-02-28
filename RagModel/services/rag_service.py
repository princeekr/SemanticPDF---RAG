import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

# Lazily initialized — avoids crashing at import time if the key isn't set yet
_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GOOGLE_API_KEY is not set. "
                "Create a RagModel/.env file with: GOOGLE_API_KEY=your_key_here"
            )
        _client = genai.Client(api_key=api_key)
    return _client


def generate_answer(query: str, retrieved_chunks: list[dict]) -> str:
    """Generate an answer using Gemini given a query and retrieved context chunks."""
    context = "\n\n".join([r["chunk"] for r in retrieved_chunks])

    prompt = f"""You are a helpful AI assistant specializing in answering questions about documents.

Answer the question using ONLY the context provided below.
If the answer is not present in the context, respond with:
"I cannot find the answer in the provided document."

Context:
{context}

Question:
{query}

Answer:"""

    response = _get_client().models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    )

    return response.text
