from pathlib import Path
import joblib

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_DIR = BASE_DIR / "AI" / "models" / "diagnostic_model"

model = joblib.load(MODEL_DIR / "random_forest.pkl")
encoder = joblib.load(MODEL_DIR / "label_encoder.pkl")
feature_names = joblib.load(MODEL_DIR / "feature_names.pkl")

# Table de correspondance normalisée (insensible à la casse et aux espaces/underscores)
_normalized_features = {
    str(name).strip().lower().replace(" ", "_"): idx
    for idx, name in enumerate(feature_names)
}

# Mapping FR/AR courants vers les noms standards de symptômes si besoin
_COMMON_SYMPTOM_ALIASES = {
    "fièvre": "fever",
    "fievre": "fever",
    "toux_sèche": "dry_cough",
    "toux": "cough",
    "fatigue_intense": "fatigue",
    "fatigue": "fatigue",
    "maux_de_tête": "headache",
    "maux_de_tete": "headache",
    "maux_de_gorge": "throat_irritation",
    "nausées": "nausea",
    "nausees": "nausea",
    "douleurs_musculaires": "muscle_pain",
    "essoufflement": "breathlessness",
    "حمى": "fever",
    "سعال": "cough",
    "صداع": "headache",
    "غثيان": "nausea",
}


def predict_disease(symptom_names: list[str]) -> str:
    vector = [0] * len(feature_names)

    for symptom in symptom_names:
        norm = str(symptom).strip().lower().replace(" ", "_")
        mapped = _COMMON_SYMPTOM_ALIASES.get(norm, norm)

        if mapped in _normalized_features:
            vector[_normalized_features[mapped]] = 1
        elif norm in _normalized_features:
            vector[_normalized_features[norm]] = 1

    prediction = model.predict([vector])
    disease = encoder.inverse_transform(prediction)
    return str(disease[0])