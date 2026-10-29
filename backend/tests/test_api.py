"""
CardioAI API — pytest test suite.
"""

from __future__ import annotations
import io
import pytest
import pytest_asyncio
import httpx

@pytest_asyncio.fixture
async def client():
    """Async test client wrapping the FastAPI app."""
    from app.main import app

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as ac:
        yield ac


_VALID_INPUT = {
    "age": 54,
    "sex": 1,
    "cp": 4,
    "trestbps": 140,
    "chol": 239,
    "fbs": 0,
    "restecg": 0,
    "thalach": 160,
    "exang": 0,
    "oldpeak": 1.2,
    "slope": 1,
    "ca": 0,
    "thal": 3,
}


@pytest.mark.asyncio
async def test_health_endpoint(client: httpx.AsyncClient) -> None:
    resp = await client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["service"] == "CardioAI API"


@pytest.mark.asyncio
async def test_predict_valid_input(client: httpx.AsyncClient) -> None:
    resp = await client.post("/api/predict", json=_VALID_INPUT)
    assert resp.status_code in (200, 503)
    if resp.status_code == 200:
        body = resp.json()
        assert "prediction" in body
        assert body["prediction"] in (0, 1)
        assert "risk_category" in body
        assert "probability_positive" in body


@pytest.mark.asyncio
async def test_predict_invalid_age(client: httpx.AsyncClient) -> None:
    bad_input = {**_VALID_INPUT, "age": 200}
    resp = await client.post("/api/predict", json=bad_input)
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_predict_missing_field(client: httpx.AsyncClient) -> None:
    incomplete = {k: v for k, v in _VALID_INPUT.items() if k != "chol"}
    resp = await client.post("/api/predict", json=incomplete)
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_model_info_endpoint(client: httpx.AsyncClient) -> None:
    resp = await client.get("/api/model-info")
    assert resp.status_code == 200
    body = resp.json()
    assert "model_name" in body
    assert len(body["feature_names"]) == 13


@pytest.mark.asyncio
async def test_statistics_endpoint(client: httpx.AsyncClient) -> None:
    resp = await client.get("/api/statistics")
    assert resp.status_code == 200
    body = resp.json()
    assert "global_cvd_deaths_annual" in body
    assert "india_cvd_deaths_annual" in body


@pytest.mark.asyncio
async def test_report_upload_wrong_type(client: httpx.AsyncClient) -> None:
    txt_content = b"This is a plain text file, not a PDF or image."
    resp = await client.post(
        "/api/reports/extract",
        files={"files": ("report.txt", io.BytesIO(txt_content), "text/plain")},
    )
    assert resp.status_code in (400, 422)


@pytest.mark.asyncio
async def test_otp_authentication_flow(client: httpx.AsyncClient) -> None:
    """Test full Phone OTP send -> verify flow."""
    test_phone = "+919876543210"
    
    # 1. Send OTP
    send_resp = await client.post("/api/auth/otp/send", json={"phone": test_phone})
    assert send_resp.status_code == 200
    send_data = send_resp.json()
    assert send_data["status"] == "success"
    assert "dev_otp" in send_data
    dev_otp = send_data["dev_otp"]
    
    # 2. Verify with invalid OTP
    bad_resp = await client.post("/api/auth/otp/verify", json={"phone": test_phone, "otp": "000000"})
    assert bad_resp.status_code == 400
    
    # 3. Verify with valid OTP
    good_resp = await client.post("/api/auth/otp/verify", json={"phone": test_phone, "otp": dev_otp})
    assert good_resp.status_code == 200
    token_data = good_resp.json()
    assert "access_token" in token_data
    token = token_data["access_token"]
    
    # 4. Check protected profile
    me_resp = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    me_data = me_resp.json()
    assert me_data["phone"] == test_phone
