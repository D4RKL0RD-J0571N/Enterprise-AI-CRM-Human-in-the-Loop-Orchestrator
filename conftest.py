import asyncio
import inspect
import os

import pytest
import requests


BASE_URL = os.getenv("TEST_BASE_URL", "http://127.0.0.1:8000")
USERNAME = os.getenv("TEST_USERNAME", "admin")
PASSWORD = os.getenv("TEST_PASSWORD", "admin")


def pytest_configure(config):
    config.addinivalue_line("markers", "asyncio: mark a test as async")


def pytest_pyfunc_call(pyfuncitem):
    testfunction = pyfuncitem.obj
    if inspect.iscoroutinefunction(testfunction):
        kwargs = {name: pyfuncitem.funcargs[name] for name in pyfuncitem._fixtureinfo.argnames}
        asyncio.run(testfunction(**kwargs))
        return True
    return None


@pytest.fixture
def token():
    try:
        response = requests.post(
            f"{BASE_URL}/auth/login",
            data={"username": USERNAME, "password": PASSWORD},
            timeout=5,
        )
    except requests.RequestException:
        pytest.skip("Legacy external product test requires a running local API server.")
    assert response.status_code == 200, response.text
    data = response.json()
    assert "access_token" in data, response.text
    return data["access_token"]
