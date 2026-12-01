from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from chatbot import generate_response
from diagnosis import predict_disease
from schemas import ChatRequest, DiagnosisRequest

app = FastAPI(title="Medical Chatbot")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/chat")
def chat(request: ChatRequest):
    answer = generate_response(request.message)
    return {"response": answer}


@app.post("/diagnosis")
def diagnosis(request: DiagnosisRequest):
    disease = predict_disease(request.symptoms)
    return {"prediction": disease}


@app.post("/medical-assistant")
def medical_assistant(request: DiagnosisRequest):
    disease = predict_disease(request.symptoms)

    prompt = f"""
The predicted disease is {disease}.
Provide medical advice.
"""
    answer = generate_response(prompt)

    return {
        "disease": disease,
        "response": answer,
    }


@app.get("/")
def home():
    return {
        "message": "Medical Chatbot API",
        "status": "running",
    }