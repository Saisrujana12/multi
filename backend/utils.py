import os
import shutil
from fastapi import UploadFile

UPLOAD_DIR = "./uploads"

def save_upload_file(upload_file: UploadFile, destination_path: str) -> str:
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
        
    try:
        with open(destination_path, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
    finally:
        upload_file.file.close()
    return destination_path

def extract_text_from_file(file_path: str, content_type: str) -> str:
    # A placeholder for future text extraction logic based on file type
    # (e.g., PyPDF2 for PDFs, Whisper for Audio, OCR for Images)
    # For now, if it's text, we read it. Otherwise, we just return a description.
    
    if content_type.startswith("text/"):
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        except Exception as e:
            return f"Error reading text file: {str(e)}"
    
    return f"File of type {content_type} uploaded. Text extraction pending external API integration."

def generate_summary(text: str, filename: str) -> str:
    # TODO: Replace with actual LLM API call (e.g., OpenAI or Gemini)
    # prompt = f"Summarize the following document concisely:\n\n{text[:2000]}"
    return f"This is an AI-generated summary for {filename}. It contains information about {text[:50]}..."

def generate_chat_response(query: str, context: list) -> str:
    # TODO: Replace with actual LLM API call
    # prompt = f"Answer the query: {query}\n\nContext: {context}"
    if not context:
        return "I couldn't find any relevant documents to answer your question."
        
    context_preview = context[0][:100] + "..." if len(context[0]) > 100 else context[0]
    return f"Based on your documents (which mention: '{context_preview}'), here is a mock answer to your question: '{query}'. Please add your API key to get real answers!"
