from pathlib import Path
import re
import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

# Résolution fiable du chemin vers le dossier racine du projet
BASE_DIR = Path(__file__).resolve().parents[2]
base_model_name = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"
adapter_path = str(BASE_DIR / "AI" / "models" / "chatbot_model")

tokenizer = AutoTokenizer.from_pretrained(base_model_name)

if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token

base_model = AutoModelForCausalLM.from_pretrained(base_model_name)
model = PeftModel.from_pretrained(base_model, adapter_path)
model.eval()

# Historique de conversation en mémoire (liste de tuples : (question, réponse))
conversation_history = []
MAX_HISTORY_TURNS = 4


def clean_generated_text(raw_text: str) -> str:
    cleaned = raw_text

    if "<assistant>" in cleaned:
        cleaned = cleaned.split("<assistant>")[-1]

    if "<user>" in cleaned:
        cleaned = cleaned.split("<user>")[0]

    cleaned = cleaned.replace("<assistant>", "")
    cleaned = cleaned.replace("<user>", "")
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    cleaned = cleaned.strip()

    return cleaned


def build_prompt(question: str, history: list[tuple[str, str]]) -> str:
    parts = []
    for past_q, past_a in history[-MAX_HISTORY_TURNS:]:
        parts.append(f"<user>\n{past_q}\n")
        parts.append(f"<assistant>\n{past_a}\n")

    parts.append(f"<user>\n{question}\n")
    parts.append("<assistant>\n")
    return "\n".join(parts)


def generate_response(question: str, use_history: bool = True) -> str:
    clean_question = question.strip()
    if not clean_question:
        return "Veuillez saisir une question ou décrire vos symptômes."

    greetings = {
        "bonjour",
        "salut",
        "bonsoir",
        "coucou",
        "hello",
        "hi",
    }
    normalized = clean_question.lower().rstrip("!?., ")
    if normalized in greetings:
        greeting_reply = (
            "Bonjour ! Je suis votre assistant médical virtuel. "
            "Comment puis-je vous aider aujourd'hui ? "
            "Décrivez vos symptômes ou posez votre question."
        )
        if use_history:
            conversation_history.append((clean_question, greeting_reply))
        return greeting_reply

    active_history = conversation_history if use_history else []
    prompt = build_prompt(clean_question, active_history)

    inputs = tokenizer(prompt, return_tensors="pt")
    inputs = {key: val.to(model.device) for key, val in inputs.items()}
    input_length = inputs["input_ids"].shape[1]

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=150,
            do_sample=True,
            temperature=0.5,
            top_p=0.9,
            repetition_penalty=1.3,
            no_repeat_ngram_size=3,
            pad_token_id=tokenizer.pad_token_id,
            eos_token_id=tokenizer.eos_token_id,
        )

    generated_tokens = outputs[0][input_length:]
    decoded = tokenizer.decode(generated_tokens, skip_special_tokens=True)
    final_response = clean_generated_text(decoded)

    if not final_response:
        return (
            "Je n'ai pas pu formuler de réponse claire. "
            "Pouvez-vous reformuler votre question ?"
        )

    if use_history:
        conversation_history.append((clean_question, final_response))

    return final_response