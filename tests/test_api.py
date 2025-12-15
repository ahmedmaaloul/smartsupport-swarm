from fastapi.testclient import TestClient
from api import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    # It returns index.html, so we check headers or content type
    assert "text/html" in response.headers["content-type"]

def test_websocket_connection():
    with client.websocket_connect("/ws") as websocket:
        # We can test sending a message, but since the crew requires Ollama and can be slow,
        # we might just check connection is accepted.
        # Sending a message might trigger the whole flow which we don't want in a unit test 
        # unless we mock the crew.
        pass
    # If no exception, connection worked
