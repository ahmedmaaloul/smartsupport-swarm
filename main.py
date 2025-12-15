import os
import sys
from crewai import Crew, Process
from agents import triage_agent, ops_agent, writer_agent
from tasks import triage_task, ops_task, write_task

def main():
    print("## Bienvenue dans le SmartSupport Local Swarm ##")
    print("-----------------------------------------------")

    # Simulation d'un ticket utilisateur
    customer_message = "Bonjour, je suis furieux, ma commande CMD123 n'est toujours pas arrivée !"
    print(f"📥 Nouveau ticket reçu : \"{customer_message}\"\n")

    # Création de la Crew
    support_crew = Crew(
        agents=[triage_agent, ops_agent, writer_agent],
        tasks=[triage_task, ops_task, write_task],
        process=Process.sequential, # Exécution séquentielle
        verbose=True
    )

    # Lancement de la Crew
    print("🚀 Lancement des agents...\n")
    result = support_crew.kickoff(inputs={'customer_message': customer_message})

    print("\n\n################################################")
    print("## ✅ Résultat Final - Réponse Suggérée : ##")
    print("################################################\n")
    print(result)

if __name__ == "__main__":
    main()
