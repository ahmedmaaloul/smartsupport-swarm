from crewai import Task
from agents import triage_agent, ops_agent, writer_agent

# Tâche 1 : Analyse et Triage
triage_task = Task(
    description=(
        "Analyser le message du client suivant : '{customer_message}'. "
        "1. Identifier le sentiment du client (Neutre, Inquiet, En colere, Furieux). "
        "2. Identifier la catégorie du problème (Logistique, Produit défectueux, Demande d'info, Autre). "
        "3. Extraire le numéro de commande s'il est présent."
        "Le résultat doit être un résumé clair pour l'équipe."
    ),
    expected_output="Un rapport de triage contenant le sentiment, la catégorie, et le numéro de commande identifié.",
    agent=triage_agent
)

# Tâche 2 : Recherche d'informations
ops_task = Task(
    description=(
        "Utiliser le numéro de commande extrait par l'agent précédent pour rechercher le statut "
        "de la commande dans la base de données. "
        "Si aucun numéro de commande n'a été trouvé, noter cette information."
        "Il est CRUCIAL d'utiliser l'outil OrderSearchTool pour cette étape."
    ),
    expected_output="Les détails techniques complets de la commande (Statut, Transporteur, Dates) ou une mention d'absence de commande.",
    agent=ops_agent,
    context=[triage_task] # Dépend du résultat du triage
)

# Tâche 3 : Rédaction de la réponse
write_task = Task(
    description=(
        "Rédiger une réponse finale au client basée sur : "
        "1. Le sentiment et la catégorie identifiés par le trieur. "
        "2. Les faits techniques trouvés par l'enquêteur. "
        "La réponse doit être empathique, professionnelle et apporter une solution concrète ou une explication claire. "
        "Si le client est en colère, il faut désamorcer la situation."
    ),
    expected_output="Une réponse email complète prête à être envoyée au client.",
    agent=writer_agent,
    context=[triage_task, ops_task]
)
