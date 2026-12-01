from langchain_core.chat_history import InMemoryChatMessageHistory
from langchain_core.messages import AIMessage, HumanMessage

# Historique de conversation en mémoire
chat_history = InMemoryChatMessageHistory()
MAX_HISTORY_TURNS = 4


def add_exchange(user_message: str, assistant_message: str) -> None:
    """Ajoute un tour de parole (question / réponse) à l'historique."""
    chat_history.add_user_message(user_message)
    chat_history.add_ai_message(assistant_message)

    # Limite le nombre de messages conservés (2 messages par tour)
    max_messages = MAX_HISTORY_TURNS * 2
    if len(chat_history.messages) > max_messages:
        chat_history.messages = chat_history.messages[-max_messages:]


def get_formatted_history() -> str:
    """Formate l'historique sous forme de texte lisible pour le prompt."""
    lines = []
    for msg in chat_history.messages:
        if isinstance(msg, HumanMessage):
            lines.append(f"<user>\n{msg.content}\n")
        elif isinstance(msg, AIMessage):
            lines.append(f"<assistant>\n{msg.content}\n")
    return "\n".join(lines)


def clear_history() -> None:
    """Réinitialise l'historique de conversation."""
    chat_history.clear()