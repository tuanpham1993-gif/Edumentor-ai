"""Thời lượng học trên đồ thị lộ trình — 2 cột mới của learning_path_graphs (tính năng của Hòa, commit f6996a5;
migration Tuấn viết 29/11/2026 vì model đã thêm cột mà chưa có migration → database CÓ SẴN thiếu cột, trang lộ trình lỗi).

- total_hours_requirement: tổng số giờ cần học (NULL = chưa tính được)
- node_time_requirements:  {"<skill_id>": giờ} cho từng kỹ năng; lộ trình cũ = {} (chưa có số giờ)

An toàn cho database ĐÃ có cột (database mới được create_all từ model rồi mới đóng dấu phiên bản): có rồi thì bỏ qua.

Revision ID: 0010_path_graph_time
Revises: 0009_learning_path_v2
Create Date: 2026-11-29
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0010_path_graph_time"
down_revision: str | Sequence[str] | None = "0009_learning_path_v2"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

TABLE = "learning_path_graphs"
COLUMNS = (
    sa.Column("total_hours_requirement", sa.Float(), nullable=True),
    # server_default để các dòng đã có nhận {} (model chỉ đặt giá trị mặc định ở phía Python)
    sa.Column("node_time_requirements", sa.JSON(), server_default=sa.text("'{}'"), nullable=False),
)


def _existing() -> set[str]:
    return {c["name"] for c in sa.inspect(op.get_bind()).get_columns(TABLE)}


def upgrade() -> None:
    have = _existing()
    for column in COLUMNS:
        if column.name not in have:
            op.add_column(TABLE, column.copy())


def downgrade() -> None:
    have = _existing()
    with op.batch_alter_table(TABLE) as table:
        for column in COLUMNS:
            if column.name in have:
                table.drop_column(column.name)
