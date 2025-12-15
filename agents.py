from crewai import Agent, LLM
from langchain_community.chat_models import ChatOllama
from tools import OrderSearchTool

# Configuration simplifiée pour utiliser Ollama via LangChain/CrewAI
# Note: Les versions récentes de CrewAI gerent bien les LLM via la classe LLM ou directement les objets LangChain.
# Ici on utilisera l'objet LLM de CrewAI pour une compatibilité maximale avec la dernière version,
# ou un objet ChatOllama si besoin. Pour CrewAI récent, l'objet LLM wrapper est recommandé.

local_llm = LLM(
    model="ollama/mistral",
    base_url="http://localhost:11434"
)

# --- Agents ---

# Agent 1 : Le Trieur (Triage Agent)
triage_agent = Agent(
    role="Trieur de Support Client",
    goal="Analyser le sentiment du client et catégoriser la demande (Logistique, Technique, Autre).",
    backstory=(
        "Tu es la première ligne de défense du service client. "
        "Ton empathie te permet de détecter immédiatement si un client est en colère. "
        "Ta rigueur te permet de bien classer chaque ticket pour qu'il soit traité par la bonne personne."
    ),
    verbose=True,
    allow_delegation=False,
    llm=local_llm
)

# Agent 2 : L'Enquêteur (Ops Researcher)
ops_agent = Agent(
    role="Enquêteur Opérationnel",
    goal="Vérifier le statut précis d'une commande dans la base de données.",
    backstory=(
        "Tu es méticuleux et factuel. Tu ne supposes rien, tu verifies tout. "
        "Tu as accès aux bases de données logistiques et tu trouves l'information exacte."
    ),
    tools=[OrderSearchTool()],
    verbose=True,
    allow_delegation=False,
    llm=local_llm
)

# Agent 3 : Le Rédacteur (Support Writer)
writer_agent = Agent(
    role="Rédacteur Service Client",
    goal="Rédiger une réponse complète, empathique et professionnelle au client.",
    backstory=(
        "Tu as une plume excellente. Tu sais transformer des faits bruts et parfois décevants "
        "en une réponse qui rassure le client et lui montre qu'il est écouté. "
        "Tu utilises les informations fournies par tes collègues pour construire ta réponse."
    ),
    verbose=True,
    allow_delegation=False,
    llm=local_llm
)
