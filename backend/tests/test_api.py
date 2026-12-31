import os
import tempfile
from pathlib import Path

TEST_DIR = Path(tempfile.mkdtemp())
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{(TEST_DIR / 'test.db').as_posix()}"
os.environ["SECRET_KEY"] = "test-secret-key-only-for-automated-tests"
os.environ["GOOGLE_API_KEY"] = "fake-key"

import fitz
import pytest
from fastapi.testclient import TestClient

from app.main import app
import app.routes.documents as documents


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(autouse=True)
def fake_ai_and_uploads(monkeypatch, tmp_path):
    async def fake_embedding(text):
        return [1.0, 0.0]

    monkeypatch.setattr(documents, "generate_summary", lambda text: "A test summary")
    monkeypatch.setattr(documents, "generate_embedding", fake_embedding)
    monkeypatch.setattr(documents, "UPLOAD_DIRECTORY", tmp_path)


def signup(client, name):
    response = client.post("/auth/register", json={
        "username": name,
        "email": f"{name}@example.com",
        "password": "password123",
    })
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def make_pdf(text="Hello from a test document"):
    pdf = fitz.open()
    pdf.new_page().insert_text((50, 50), text)
    return pdf.tobytes()


def upload(client, headers, content):
    return client.post(
        "/documents/upload",
        files={"file": ("sample.pdf", content, "application/pdf")},
        headers=headers,
    )


def test_signup_then_login(client):
    signup(client, "loginuser")
    response = client.post("/auth/login", json={
        "email": "loginuser@example.com", "password": "password123"})
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_wrong_password_is_rejected(client):
    signup(client, "wrongpass")
    response = client.post("/auth/login", json={
        "email": "wrongpass@example.com", "password": "not-the-password"})
    assert response.status_code == 401


def test_duplicate_signup_is_rejected(client):
    signup(client, "duplicate")
    response = client.post("/auth/register", json={
        "username": "duplicate",
        "email": "duplicate@example.com",
        "password": "password123",
    })
    assert response.status_code == 400


def test_documents_require_login(client):
    assert client.get("/documents/").status_code in (401, 403)


def test_user_cannot_access_another_users_document(client):
    owner = signup(client, "owner")
    stranger = signup(client, "stranger")
    document_id = upload(client, owner, make_pdf()).json()["id"]

    assert client.get(f"/documents/{document_id}", headers=stranger).status_code == 404
    assert client.get(f"/chat/{document_id}", headers=stranger).status_code == 404
    assert client.get(f"/documents/{document_id}/download", headers=stranger).status_code == 403
    assert client.delete(f"/documents/{document_id}", headers=stranger).status_code == 404


def test_invalid_uploads_are_rejected(client, tmp_path):
    headers = signup(client, "badupload")
    assert upload(client, headers, b"not a pdf").status_code == 400
    assert upload(client, headers, b"%PDF-" + b"0" * (10 * 1024 * 1024)).status_code == 413
    assert list(tmp_path.iterdir()) == []


def test_ai_failure_leaves_nothing_behind(client, monkeypatch, tmp_path):
    async def broken_embedding(text):
        raise RuntimeError("AI is down")

    monkeypatch.setattr(documents, "generate_embedding", broken_embedding)
    headers = signup(client, "aifailure")

    assert upload(client, headers, make_pdf()).status_code == 502
    assert client.get("/documents/", headers=headers).json() == []
    assert list(tmp_path.iterdir()) == []


def test_delete_removes_record_and_file(client, tmp_path):
    headers = signup(client, "deleter")
    document_id = upload(client, headers, make_pdf()).json()["id"]
    assert len(list(tmp_path.iterdir())) == 1

    assert client.delete(f"/documents/{document_id}", headers=headers).status_code == 200
    assert client.get(f"/documents/{document_id}", headers=headers).status_code == 404
    assert list(tmp_path.iterdir()) == []
