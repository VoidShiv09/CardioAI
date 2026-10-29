"""
Test SPA Static Serving and API Routing Compatibility
"""

import pytest
import pytest_asyncio
import httpx


@pytest_asyncio.fixture
async def client():
    from app.main import app
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as ac:
        yield ac


@pytest.mark.asyncio
async def test_spa_root_and_routes(client: httpx.AsyncClient):
    # Root should serve index.html
    res = await client.get("/")
    assert res.status_code == 200
    assert "root" in res.text

    # Client-side route like /assessment should also return index.html for React Router
    res_route = await client.get("/assessment")
    assert res_route.status_code == 200
    assert "root" in res_route.text

    # Valid API route should return JSON
    res_api = await client.get("/api/health")
    assert res_api.status_code == 200
    assert res_api.json()["status"] == "ok"

    # Unmatched API route must return 404
    res_404 = await client.get("/api/nonexistent")
    assert res_404.status_code == 404

