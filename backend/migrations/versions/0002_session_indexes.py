"""Index interview status, expiration, and session-scoped activity."""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

INDEXES = (
    ("ix_interview_sessions_challenge_id", "interview_sessions", ["challenge_id"]),
    ("ix_interview_sessions_status", "interview_sessions", ["status"]),
    ("ix_interview_sessions_expires_at", "interview_sessions", ["expires_at"]),
    ("ix_workspace_files_session_id", "workspace_files", ["session_id"]),
    ("ix_code_snapshots_session_id", "code_snapshots", ["session_id"]),
    ("ix_code_snapshots_file_id", "code_snapshots", ["file_id"]),
    ("ix_interview_messages_session_id", "interview_messages", ["session_id"]),
    ("ix_events_session_created", "activity_events", ["session_id", "created_at"]),
    ("ix_test_runs_session_id", "test_runs", ["session_id"]),
    ("ix_ai_assistant_logs_session_id", "ai_assistant_logs", ["session_id"]),
)


def upgrade():
    op.execute("ALTER INDEX ix_sessions_candidate RENAME TO ix_interview_sessions_candidate_id")
    for index, table, columns in INDEXES:
        op.create_index(index, table, columns)


def downgrade():
    for index, table, _ in reversed(INDEXES):
        op.drop_index(index, table_name=table)
    op.execute("ALTER INDEX ix_interview_sessions_candidate_id RENAME TO ix_sessions_candidate")
