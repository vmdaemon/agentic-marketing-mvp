from __future__ import annotations

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from auth import load_auth_config, require_csrf

import uuid
from request_context import request_id_ctx


class CsrfMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        # Enforce on state-changing requests when session cookie exists.
        if request.method.upper() in ("POST", "PUT", "PATCH", "DELETE"):
            # Allow login endpoint without CSRF (no session yet).
            if request.url.path == "/api/auth/login":
                return await call_next(request)

            cfg = load_auth_config()
            require_csrf(request, cfg)

        return await call_next(request)


class RequestIdMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        rid = request.headers.get("X-Request-Id") or str(uuid.uuid4())
        token = request_id_ctx.set(rid)
        try:
            resp = await call_next(request)
        finally:
            request_id_ctx.reset(token)
        resp.headers["X-Request-Id"] = rid
        return resp
