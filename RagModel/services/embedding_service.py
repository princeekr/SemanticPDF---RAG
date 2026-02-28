from sentence_transformers import SentenceTransformer
import faiss
import numpy as np

# Load the model once at module level (cached for all requests)
_model = SentenceTransformer("all-MiniLM-L6-v2")


def get_embeddings(chunks: list[str]) -> np.ndarray:
    """Encode text chunks into normalized float32 embeddings."""
    embeddings = _model.encode(
        chunks,
        normalize_embeddings=True,
        convert_to_numpy=True,
        show_progress_bar=False,
    )
    return embeddings.astype("float32")


def build_faiss_index(embeddings: np.ndarray) -> faiss.IndexFlatIP:
    """Build an inner-product FAISS index from embeddings."""
    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)
    return index


def search_index(
    query: str,
    chunks: list[str],
    index: faiss.IndexFlatIP,
    top_k: int = 3,
) -> list[dict]:
    """Retrieve the top-k most relevant chunks for a query."""
    query_embedding = _model.encode(
        [query],
        normalize_embeddings=True,
        convert_to_numpy=True,
        show_progress_bar=False,
    ).astype("float32")

    scores, indices = index.search(query_embedding, min(top_k, len(chunks)))

    results = []
    for score, idx in zip(scores[0], indices[0]):
        results.append({"chunk": chunks[idx], "score": float(score)})

    return results
