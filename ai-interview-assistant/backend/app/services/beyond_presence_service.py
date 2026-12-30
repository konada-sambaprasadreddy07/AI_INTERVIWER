import httpx
from app.core.config import settings


async def list_managed_agents() -> dict:
    if not settings.beyond_presence_api_key:
        return {
            "available": False,
            "message": "Beyond Presence API key is not configured. Use text interview mode.",
            "agents": [],
        }

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(
                f"{settings.beyond_presence_base_url.rstrip('/')}/v1/agents",
                headers={"x-api-key": settings.beyond_presence_api_key},
                params={"limit": 50},
            )
            response.raise_for_status()
    except httpx.HTTPStatusError as error:
        try:
            detail = error.response.json().get("detail", "Request was rejected")
        except ValueError:
            detail = "Request was rejected"
        return {
            "available": False,
            "message": f"Beyond Presence returned an error: {detail}",
            "agents": [],
        }
    except httpx.HTTPError as error:
        return {
            "available": False,
            "message": f"Could not connect to Beyond Presence: {error}",
            "agents": [],
        }

    payload = response.json()
    agents = payload.get("data")
    if not isinstance(agents, list):
        raise ValueError("Beyond Presence returned an unexpected agent list")

    mapped_agents = []
    for agent in agents:
        agent_id = agent.get("id")
        if not isinstance(agent_id, str) or not agent_id:
            continue
        mapped_agents.append({
            "id": agent_id,
            "name": agent.get("name") or "AI Interviewer",
            "url": f"https://bey.chat/{agent_id}",
        })

    if not mapped_agents:
        return {
            "available": False,
            "message": "No Beyond Presence agents found. Create a Managed Agent in Studio, then try again.",
            "agents": [],
        }

    return {"available": True, "message": "", "agents": mapped_agents}
