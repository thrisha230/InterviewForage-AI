"""Store interviewer scores and feedback on submissions."""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("interview_sessions", sa.Column("code_score", sa.Integer(), nullable=True))
    op.add_column("interview_sessions", sa.Column("code_feedback", sa.Text(), nullable=True))
    op.add_column("interview_sessions", sa.Column("code_reviewed_at", sa.DateTime(timezone=True), nullable=True))
    op.create_check_constraint("ck_interview_code_score", "interview_sessions", "code_score BETWEEN 0 AND 100")


def downgrade():
    op.drop_constraint("ck_interview_code_score", "interview_sessions", type_="check")
    for column in ("code_reviewed_at", "code_feedback", "code_score"):
        op.drop_column("interview_sessions", column)
