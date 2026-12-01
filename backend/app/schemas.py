from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str

class DiagnosisRequest(BaseModel):
    symptoms: list[str]