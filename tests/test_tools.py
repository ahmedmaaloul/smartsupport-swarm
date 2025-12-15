import pytest
import json
import os
from tools import OrderSearchTool

# Mock data
MOCK_DB = "test_orders_db.json"
MOCK_DATA = [
    {"order_id": "TEST001", "status": "Shipped", "carrier": "FedEx"},
    {"order_id": "TEST002", "status": "Pending", "carrier": "UPS"}
]

@pytest.fixture
def setup_db():
    with open(MOCK_DB, "w") as f:
        json.dump(MOCK_DATA, f)
    yield
    if os.path.exists(MOCK_DB):
        os.remove(MOCK_DB)

def test_order_search_found(setup_db):
    tool = OrderSearchTool(db_path=MOCK_DB)
    result = tool._run("TEST001")
    assert "Shipped" in result
    assert "FedEx" in result

def test_order_search_not_found(setup_db):
    tool = OrderSearchTool(db_path=MOCK_DB)
    result = tool._run("INVALID_ID")
    assert "non trouvée" in result

def test_db_missing():
    tool = OrderSearchTool(db_path="non_existent.json")
    result = tool._run("TEST001")
    assert "Erreur" in result
