"""
Tests: Authorization / Access Control.

Verifies:
  - Object-level authorization (IDOR prevention)
  - Ownership checks on all mutating endpoints
  - Horizontal privilege escalation prevention
  - Only project owners can manage their own projects
  - Only team members can access private project resources
"""
import pytest
import uuid
from tests.conftest import _run
from app.db.models import Project, TeamMember, JoinRequest, Notification, ProjectFile


class TestProjectOwnershipEnforcement:
    def test_only_owner_can_update_project(self, client_b, project_a):
        resp = client_b.put(
            f"/api/projects/{project_a.id}",
            json={"title": "Hijacked Title"},
        )
        assert resp.status_code == 403

    def test_only_owner_can_request_deletion(self, client_b, project_a):
        resp = client_b.post(f"/api/projects/{project_a.id}/deletion-request")
        assert resp.status_code == 403

    def test_only_owner_can_cancel_deletion(self, client_b, project_a):
        resp = client_b.delete(f"/api/projects/{project_a.id}/deletion-request")
        assert resp.status_code == 403

    def test_only_owner_can_view_join_requests(self, client_b, project_a, user_b):
        # First create a join request
        jr = JoinRequest(user_id=user_b.id, project_id=project_a.id, role="Dev")
        _run(jr.insert())

        resp = client_b.get(f"/api/projects/{project_a.id}/join-requests")
        assert resp.status_code == 403

    def test_only_owner_can_remove_team_members(self, client_b, project_a, user_a, user_b):
        # Add user_b to the project
        _run(TeamMember(user_id=user_b.id, project_id=project_a.id, role="Dev").insert())

        resp = client_b.delete(f"/api/projects/{project_a.id}/team/{user_a.id}")
        assert resp.status_code == 403

    def test_owner_can_update_their_own_project(self, client_a, project_a):
        resp = client_a.put(
            f"/api/projects/{project_a.id}",
            json={"title": "Updated Title"},
        )
        assert resp.status_code == 200
        assert resp.json()["title"] == "Updated Title"


class TestTeamMemberAuthorization:
    def test_non_member_cannot_upload_file(self, client_b, project_a, tmp_upload_dir):
        resp = client_b.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("doc.pdf", b"%PDF-1.4 test", "application/pdf")},
        )
        assert resp.status_code == 403

    def test_non_member_cannot_view_files(self, client_b, project_a):
        resp = client_b.get(f"/api/projects/{project_a.id}/files")
        assert resp.status_code == 403

    def test_non_member_cannot_view_chat(self, client_b, project_a):
        resp = client_b.get(f"/api/projects/{project_a.id}/chat")
        assert resp.status_code == 403

    def test_non_member_cannot_send_chat(self, client_b, project_a):
        resp = client_b.post(
            f"/api/projects/{project_a.id}/chat",
            json={"content": "I shouldn't be here"},
        )
        assert resp.status_code == 403

    def test_member_can_upload_file(self, client_a, project_a, tmp_upload_dir):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/files",
            files={"file": ("readme.txt", b"hello world", "text/plain")},
        )
        assert resp.status_code == 201

    def test_member_can_view_chat(self, client_a, project_a):
        resp = client_a.get(f"/api/projects/{project_a.id}/chat")
        assert resp.status_code == 200


class TestIDORPrevention:
    def test_cannot_read_others_notification(self, client_b, user_a):
        # Create notification for user_a
        notif = Notification(
            user_id=user_a.id,
            type="join_request_received",
            title="Test",
            body="Test",
        )
        _run(notif.insert())

        # user_b tries to mark it as read
        resp = client_b.put(f"/api/notifications/{notif.id}/read")
        assert resp.status_code == 403

    def test_can_read_own_notification(self, client_a, user_a):
        notif = Notification(
            user_id=user_a.id,
            type="join_request_received",
            title="Test",
            body="Test",
        )
        _run(notif.insert())

        resp = client_a.put(f"/api/notifications/{notif.id}/read")
        assert resp.status_code == 200

    def test_download_file_requires_project_membership(self, client_b, project_a, user_a, tmp_upload_dir):
        # Create a file record owned by project_a
        import uuid
        stored = f"{uuid.uuid4()}.txt"
        (tmp_upload_dir / stored).write_bytes(b"secret content")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="secret.txt",
            file_path=stored,
            file_size=14,
            mime_type="text/plain",
        )
        _run(pf.insert())

        resp = client_b.get(f"/api/files/{pf.id}/download")
        assert resp.status_code == 403

    def test_only_uploader_or_owner_can_delete_file(self, client_b, project_a, user_a, tmp_upload_dir):
        import uuid
        stored = f"{uuid.uuid4()}.txt"
        (tmp_upload_dir / stored).write_bytes(b"data")
        pf = ProjectFile(
            project_id=project_a.id,
            uploader_id=user_a.id,
            filename="file.txt",
            file_path=stored,
            file_size=4,
        )
        _run(pf.insert())

        resp = client_b.delete(f"/api/files/{pf.id}")
        assert resp.status_code == 403


class TestJoinRequestAuthorization:
    def test_only_owner_can_accept_join_request(self, client_b, project_a, user_b):
        jr = JoinRequest(user_id=user_b.id, project_id=project_a.id, role="Dev")
        _run(jr.insert())

        resp = client_b.put(f"/api/join-requests/{jr.id}/accept")
        assert resp.status_code == 403

    def test_only_owner_can_reject_join_request(self, client_b, project_a, user_b):
        jr = JoinRequest(user_id=user_b.id, project_id=project_a.id, role="Dev")
        _run(jr.insert())

        resp = client_b.put(f"/api/join-requests/{jr.id}/reject")
        assert resp.status_code == 403

    def test_owner_cannot_join_their_own_project(self, client_a, project_a):
        resp = client_a.post(
            f"/api/projects/{project_a.id}/join-requests",
            json={"role": "Dev", "message": ""},
        )
        assert resp.status_code == 400

    def test_user_cannot_join_closed_project(self, client_b, user_a):
        closed = Project(
            owner_id=user_a.id,
            title="Closed Project",
            description="Full",
            difficulty="beginner",
            status="closed",
        )
        _run(closed.insert())

        resp = client_b.post(
            f"/api/projects/{closed.id}/join-requests",
            json={"role": "Dev", "message": ""},
        )
        assert resp.status_code == 400


class TestDeletionVoteAuthorization:
    def test_non_member_cannot_vote_on_deletion(self, client_b, project_a, user_a):
        # Set deletion request
        project_a.deletion_requested_by = user_a.id
        project_a.deletion_votes = [user_a.id]
        _run(project_a.save())

        resp = client_b.post(
            f"/api/projects/{project_a.id}/deletion-vote?approve=true"
        )
        assert resp.status_code == 403
