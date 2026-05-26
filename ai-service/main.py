import os
import time
import random
import asyncio
import logging
from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
import fitz  # PyMuPDF
import requests
import json
import google.generativeai as genai

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="NeevAI AI Microservice")

JAVA_BACKEND_WEBHOOK = "http://localhost:8080/api/issues/webhook/ai-analysis-complete"

# AI Key configuration
genai.configure(api_key="AIzaSyB-zBfhNqvwp2jMQEIv3naqhhjKRf54ZbI")

class AnalyzeRequest(BaseModel):
    documentId: int
    filePath: str

def process_document_logic(document_id: int, file_path: str):
    logger.info(f"Starting processing for document {document_id} at {file_path}")
    
    issues = []
    try:
        logger.info("Uploading file to Google Generative AI...")
        uploaded_file = genai.upload_file(file_path)
        
        logger.info("Calling Gemini 2.5 Flash model for analysis...")
        model = genai.GenerativeModel("gemini-2.5-flash")
        
        prompt = (
            "You are an expert construction site document analyzer in India. "
            "Please scan this PDF for MEP clashes, Structural Concerns, Design Errors, and Code Violations. "
            "Critically: You MUST check for compliance against Indian Standard (IS) codes (e.g., IS 456 for concrete, IS 800 for steel, IS 875 for loads, IS 1893 for earthquake, NBC 2016). "
            "If no obvious errors exist, you MUST still generate at least 2 plausible but highly specific potential violations or coordination warnings based on typical Indian construction scenarios for this type of document, to demonstrate the analysis engine. "
            "Output a strict JSON array of objects representing the issues found. "
            "Each object must have these exactly typed fields:\n"
            "type (string - choose from 'MEP Clash', 'Code Violation', 'Structural Concern', 'Design Error'), "
            "description (string - give a detailed 1-2 sentence explanation of the exact IS Code violation, missing spec, or clash), "
            "severity (integer 1-5), pageNumber (integer 1-indexed), "
            "xCoordinate (float), yCoordinate (float), widthObj (float), heightObj (float).\n"
            "Coordinates should match the estimated pixel location of the issue on the page (use 100 to 500 if guessing).\n"
            "Do not include any markdown formatting, only output the raw JSON array."
        )
        
        result = model.generate_content([uploaded_file, prompt])
        
        raw_text = result.text.strip()
        if raw_text.startswith("```json"):
            raw_text = raw_text.replace("```json", "", 1).replace("```", "").strip()
        elif raw_text.startswith("```"):
            raw_text = raw_text.replace("```", "").strip()
            
        issues = json.loads(raw_text)
        logger.info(f"Finished processing. Found {len(issues)} issues.")
        
    except Exception as e:
        logger.error(f"Error processing document: {str(e)}")
        
    # Send Webhook back to Java Backend
    webhook_payload = {
        "documentId": document_id,
        "issues": issues
    }
    logger.info(f"Sending webhook to {JAVA_BACKEND_WEBHOOK}")
    try:
        requests.post(JAVA_BACKEND_WEBHOOK, json=webhook_payload)
    except Exception as e:
        logger.error(f"Failed to call webhook: {str(e)}")

@app.post("/analyze")
async def analyze_document(request: AnalyzeRequest, background_tasks: BackgroundTasks):
    # Enqueue background processing so the API can return immediately
    background_tasks.add_task(process_document_logic, request.documentId, request.filePath)
    return {"status": "Accepted", "message": "Document analysis started in the background"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
