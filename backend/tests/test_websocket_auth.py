"""
Tests: WebSocket authentication and authorization.

Verifies:
  - WS connection without ?token= is rejected (1008)
  - WS connection with invalid token is rejected (1008)
  - WS connection with valid token but non-member is rejected (1008)
  - WS connection with valid token and membership is accepted
"""
import pytest
import jwt as pyjwt
from unittest.mock import patch
from starlette.testclient import WebSocketDisconnect
from tests.conftest import _run
from app.db.models import TeamMember


class TestWebSocketNoToken:
    def test_ws_no_token_is_rejected(self, client, project_a):
        """WebSocket must be closed (code 1008) when no token is provided."""
        with pytest.raises(WebSocketDisconnect) as exc_info:
            with client.websocket_connect(f"/api/projects/{project_a.id}/chat/ws"):
                pass
        assert exc_info.value.code == 1008

    def test_ws_empty_token_is_rejected(self, client, project_a):
        with pytest.raises(WebSocketDisconnect) as exc_info:
            with client.websocket_connect(f"/api/projects/{project_a.id}/chat/ws?token="):
                pass
        assert exc_info.value.code == 1008


class TestWebSocketInvalidToken:
    def test_ws_invalid_jwt_is_rejected(self, client, project_a):
        with patch("app.api.routes.chat.verify_clerk_token", side_effect=pyjwt.InvalidTokenError("bad")):
            with pytest.raises(WebSocketDisconnect) as exc_info:
                with client.websocket_connect(
                    f"/api/projects/{project_a.id}/chat/ws?token=not-a-jwt"
                ):
                    pass
        assert exc_info.value.code == 1008

    def test_ws_expired_token_is_rejected(self, client, project_a):
        with patch("app.api.routes.chat.verify_clerk_token", side_effect=pyjwt.ExpiredSignatureError):
            with pytest.raises(WebSocketDisconnect) as exc_info:
                with client.websocket_connect(
                    f"/api/projects/{project_a.id}/chat/ws?token=expired.jwt.token"
                ):
                    pass
        assert exc_info.value.code == 1008


class TestWebSocketNonMember:
    def test_ws_valid_token_but_not_member_is_rejected(self, client, project_a, user_b):
        """user_b is not a member of project_a — connection must be refused."""
        with patch("app.api.routes.chat.verify_clerk_token",
                   return_value={"sub": user_b.clerk_user_id}):
            with pytest.raises(WebSocketDisconnect) as exc_info:
                with client.websocket_connect(
                    f"/api/projects/{project_a.id}/chat/ws?token=valid.jwt.for.b"
                ):
                    pass
        assert exc_info.value.code == 1008


class TestWebSocketValidMember:
    def test_ws_valid_member_connection_accepted(self, client, project_a, user_a):
        """user_a is the owner/member — connection must succeed."""
        with patch("app.api.routes.chat.verify_clerk_token",
                   return_value={"sub": user_a.clerk_user_id}):
            # Connection should be accepted; we immediately close it
            with client.websocket_connect(
                f"/api/projects/{project_a.id}/chat/ws?token=valid.jwt.for.a"
            ) as ws:
                # Just verifying the connection was accepted (no exception raised)
                pass

    def test_ws_nonexistent_project_is_rejected(self, client, user_a):
        """Connecting to a non-existent project must fail — user won't be a member."""
        with patch("app.api.routes.chat.verify_clerk_token",
                   return_value={"sub": user_a.clerk_user_id}):
            with pytest.raises(WebSocketDisconnect) as exc_info:
                with client.websocket_connect(
                    "/api/projects/nonexistent-project-id/chat/ws?token=valid.jwt"
                ):
                    pass
        assert exc_info.value.code == 1008
