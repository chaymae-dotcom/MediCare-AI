# 🩺 Medical AI Assistant

![future](images/future.jpg)

## Description

Medical AI Assistant est un chatbot médical intelligent développé dans le cadre d'un projet académique en Génie Logiciel et Intelligence Artificielle.  realiée par Chaymae Faouzi et Douae Mouhajir et encadré par Pr.khamlichi

L'application combine :

- Un modèle de diagnostic médical basé sur Machine Learning.
- Un chatbot conversationnel fine-tuné sur des dialogues médicaux.
- Une API REST développée avec FastAPI.
- Une interface web moderne.
- Un système d'assistance médicale intelligent permettant d'obtenir un diagnostic préliminaire et des conseils médicaux.

⚠️ Ce système ne remplace pas un professionnel de santé. Il fournit uniquement une assistance et une orientation préliminaire.

---

# Fonctionnalités

## 🤖 Chatbot Médical

- Réponses conversationnelles naturelles
- Fine-tuning basé sur des conversations Patient-Médecin
- Génération de réponses contextualisées

## 🩺 Diagnostic Préliminaire

- Analyse des symptômes
- Prédiction de maladies probables
- Classification basée sur Random Forest

## 🌍 Multilingue

- Support du Français
- Support de l'Anglais
- Extensible vers l'Arabe
- Extensible vers la langue coréen 

## 📜 Historique

- Sauvegarde des conversations
- Historique utilisateur

## 🌙 Interface Moderne

- Mode sombre
![interface_chatbot_Mode_sombre](images/interface_chatbot_Mode_sombre.png)
- Mode clair
![interface_chatbot_Mode_claire](images/interface_chatbot_Mode_claire.png)
- Interface conversationnelle type ChatGPT

---

# Architecture

```text
Utilisateur
      │
      ▼
Frontend
(HTML/CSS/JS)
      │
      ▼
FastAPI
      │
 ┌────┴────┐
 │         │
 ▼         ▼
Diagnostic Chatbot
RandomForest TinyLlama LoRA
      │
      ▼
 Réponse Finale
```
![diagramme de séquence](images/diagramme de séquence.jpg)
---

# Technologies Utilisées

## Backend

- Python
- FastAPI
- Uvicorn

## Machine Learning

- Scikit-Learn
- Random Forest
- Label Encoder

## NLP

- Hugging Face Transformers
- PEFT
- LoRA
- TinyLlama

## Data Science

- Pandas
- NumPy
- Matplotlib
- Seaborn

## Frontend

- HTML5
- CSS3
- JavaScript

## Future Improvements

- LangChain
- FAISS
- SQLite
- Speech Recognition
- Text To Speech
- RAG

---

# Structure du Projet

```text
Chatbot-medical-intelligent/
│
├── AI/
│   │
│   ├── datasets/
│   │
│   ├── notebooks/
│   │   ├── 01_exploration_chatbot.ipynb
│   │   ├── 02_preprocessing_chatbot.ipynb
│   │   ├── 03_finetuning_chatbot.ipynb
│   │   ├── 04_diagnostic_model.ipynb
│   │   └── 05_evaluation.ipynb
│   │
│   └── models/
│       ├── chatbot_model/
│       └── diagnostic_model/
│
├── backend/
│   │
│   └── app/
│       ├── main.py
│       ├── chatbot.py
│       ├── diagnosis.py
│       └── schemas.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
└── README.md
```

---

# Dataset Utilisés

## Dataset Chatbot

- Conversations Patient-Médecin
- Nettoyage et prétraitement réalisés
- Dataset utilisé pour le fine-tuning du chatbot

## Dataset Diagnostic

- Symptômes médicaux
- Plus de 200 variables descriptives
- Utilisé pour l'entraînement du modèle de classification

---

# Fine-Tuning du Chatbot

## Modèle

```text
TinyLlama-1.1B-Chat
```

## Méthode

```text
LoRA (Low Rank Adaptation)
```

## Paramètres

```text
r = 8
alpha = 16
dropout = 0.05
```

## Données d'entraînement

```text
10000 conversations médicales
```

---

# Modèle de Diagnostic

## Algorithme

```text
Random Forest Classifier
```

## Entrées

```text
230 symptômes
```

## Sortie

```text
Maladie prédite
```

---

# Installation

## Cloner le projet

```bash
git clone https://github.com/your-repository.git

cd chatbot-medical-intelligent
```

---

## Installer les dépendances

```bash
pip install -r requirements.txt
```

---

# Lancer FastAPI

```bash
cd backend/app

uvicorn main:app --reload
```

Swagger :

```text
http://127.0.0.1:8000/docs
```

---

# API Disponibles

## Chatbot

```http
POST /chat
```

Exemple :

```json
{
  "message": "I have headache and fever"
}
```

---

## Diagnostic

```http
POST /diagnosis
```

Exemple :

```json
{
  "symptoms": [
    "fever",
    "cough",
    "fatigue"
  ]
}
```

---

## Assistant Médical

```http
POST /medical-assistant
```

Ce service combine :

- Diagnostic Random Forest
- Chatbot TinyLlama

---

# Résultats

Le système permet :

✅ L'analyse des symptômes

✅ La prédiction d'une maladie probable

✅ La génération d'une réponse médicale naturelle

✅ Une interaction conversationnelle intuitive

✅ Une architecture modulaire et évolutive

---

# Perspectives

Améliorations futures :

- Intégration de LangChain
- RAG avec documents médicaux PDF
- Mémoire conversationnelle
- Reconnaissance vocale
- Synthèse vocale
- Authentification utilisateur
- Déploiement Cloud

---

# Auteurs

Projet réalisé dans le cadre du cursus :

**Génie Logiciel et Intelligence Artificielle**

Realisée pae :**Chaymae Faouzi** et **Douae Mouhajir**

Encadré par : **Prof.khamlichi**

**ENSA Fès**