import chromadb
from chromadb.config import Settings
import os

CHROMA_DATA_PATH = "./chroma_data"

def get_chroma_client():
    if not os.path.exists(CHROMA_DATA_PATH):
        os.makedirs(CHROMA_DATA_PATH)
    
    client = chromadb.PersistentClient(path=CHROMA_DATA_PATH)
    return client

def get_collection(collection_name="documents"):
    client = get_chroma_client()
    # We will use the default embedding function provided by Chroma (all-MiniLM-L6-v2)
    # until an external API is integrated.
    collection = client.get_or_create_collection(name=collection_name)
    return collection
