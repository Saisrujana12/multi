from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import uuid
from typing import List

from pydantic import BaseModel

from database import get_collection
from utils import save_upload_file, extract_text_from_file, generate_summary, generate_chat_response, UPLOAD_DIR

app = FastAPI(title="Multi-Modal Document API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Multi-Modal Document API"}

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    
    # Generate unique ID for the file
    doc_id = str(uuid.uuid4())
    file_ext = os.path.splitext(file.filename)[1]
    saved_filename = f"{doc_id}{file_ext}"
    saved_path = os.path.join(UPLOAD_DIR, saved_filename)
    
    # Save file locally
    save_upload_file(file, saved_path)
    
    # Extract text/metadata
    content_type = file.content_type
    extracted_text = extract_text_from_file(saved_path, content_type)
    
    # Store in ChromaDB
    collection = get_collection()
    
    # Generate Summary
    summary = generate_summary(extracted_text, file.filename)
    
    metadata = {
        "filename": file.filename,
        "content_type": content_type,
        "saved_path": saved_path,
        "summary": summary
    }
    
    try:
        collection.add(
            documents=[extracted_text],
            metadatas=[metadata],
            ids=[doc_id]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to store in database: {str(e)}")
    
    return {
        "message": "File uploaded successfully",
        "id": doc_id,
        "filename": file.filename,
        "content_type": content_type,
        "summary": summary
    }

class ChatRequest(BaseModel):
    query: str

@app.post("/chat")
def chat(request: ChatRequest):
    collection = get_collection()
    try:
        # Query ChromaDB for top 3 relevant chunks
        results = collection.query(
            query_texts=[request.query],
            n_results=3
        )
        
        context_docs = results["documents"][0] if results["documents"] else []
        
        # Generate Answer
        answer = generate_chat_response(request.query, context_docs)
        
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/documents")
def list_documents():
    collection = get_collection()
    try:
        # Get all documents
        results = collection.get()
        documents = []
        
        for i in range(len(results["ids"])):
            documents.append({
                "id": results["ids"][i],
                "metadata": results["metadatas"][i],
                "text_snippet": results["documents"][i][:100] + "..." if len(results["documents"][i]) > 100 else results["documents"][i]
            })
            
        return {"documents": documents}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/documents/{doc_id}")
def delete_document(doc_id: str):
    collection = get_collection()
    try:
        results = collection.get(ids=[doc_id])
        if results and results["metadatas"] and len(results["metadatas"]) > 0:
            metadata = results["metadatas"][0]
            if "saved_path" in metadata and os.path.exists(metadata["saved_path"]):
                try:
                    os.remove(metadata["saved_path"])
                except Exception:
                    pass
        
        collection.delete(ids=[doc_id])
        return {"message": "Document deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
