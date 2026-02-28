from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
import unicodedata
import re


def clean_text(text: str) -> str:
    """Normalize and clean extracted PDF text."""
    text = unicodedata.normalize("NFKC", text)

    text = text.replace("\u2018", "'").replace("\u2019", "'")

    ligature_map = {
        "\u0141": "ti", "\u0192": "tt",
        "\ufb01": "fi", "\ufb02": "fl", "\ufb00": "ff",
        "\ufb03": "ffi", "\ufb04": "ffl", "\ufb05": "st", "\ufb06": "st",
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


def extract_text(pdf_path: str) -> str:
    """Extract and clean all text from a PDF file."""
    reader = PdfReader(pdf_path)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return clean_text(text)


def chunk_text(text: str) -> list[str]:
    """Split text into overlapping chunks for retrieval."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=150,
        separators=["\n\n", "\n", ". ", "? ", "! ", " ", ""]
    )
    return splitter.split_text(text)
