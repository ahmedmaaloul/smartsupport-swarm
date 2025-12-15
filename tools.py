import json
import os
from crewai.tools import BaseTool
from pydantic import Field

class OrderSearchTool(BaseTool):
    name: str = "Order Search Tool"
    description: str = (
        "Recherche les détails d'une commande par son ID dans la base de données locale 'orders_db.json'. "
        "L'entrée doit être l'ID de la commande (ex: 'CMD123')."
    )
    db_path: str = Field(default="orders_db.json", description="Chemin vers le fichier JSON de la base de données")

    def _run(self, order_id: str) -> str:
        """Exécute la recherche de la commande."""
        try:
            if not os.path.exists(self.db_path):
                return f"Erreur: Le fichier {self.db_path} est introuvable."
            
            with open(self.db_path, 'r', encoding='utf-8') as f:
                orders = json.load(f)
                
            for order in orders:
                if order.get("order_id") == order_id:
                    return json.dumps(order, ensure_ascii=False, indent=2)
            
            return f"Commande {order_id} non trouvée dans la base de données."
            
        except Exception as e:
            return f"Une erreur s'est produite lors de la lecture de la base de données: {str(e)}"
