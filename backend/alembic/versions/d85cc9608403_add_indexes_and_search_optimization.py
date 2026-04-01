"""add_indexes_and_search_optimization

Revision ID: d85cc9608403
Revises: 001
Create Date: 2026-01-24 17:03:10.218214

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd85cc9608403'
down_revision: Union[str, None] = '001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Enable pg_trgm extension for fuzzy search
    op.execute('CREATE EXTENSION IF NOT EXISTS pg_trgm')

    # Add indexes for frequent filters
    op.create_index('ix_projects_difficulty', 'projects', ['difficulty'], unique=False)
    op.create_index('ix_projects_created_at', 'projects', ['created_at'], unique=False)
    
    # Add GIN index for tech_stack array
    op.create_index('ix_projects_tech_stack', 'projects', ['tech_stack'], unique=False, postgresql_using='gin')
    
    # Add GIN Trigram indexes for fuzzy search on title and description
    op.create_index('ix_projects_title_trgm', 'projects', ['title'], unique=False, postgresql_using='gin', postgresql_ops={'title': 'gin_trgm_ops'})
    op.create_index('ix_projects_description_trgm', 'projects', ['description'], unique=False, postgresql_using='gin', postgresql_ops={'description': 'gin_trgm_ops'})
    

def downgrade() -> None:
    # Remove indexes
    op.drop_index('ix_projects_description_trgm', table_name='projects')
    op.drop_index('ix_projects_title_trgm', table_name='projects')
    op.drop_index('ix_projects_tech_stack', table_name='projects')
    op.drop_index('ix_projects_created_at', table_name='projects')
    op.drop_index('ix_projects_difficulty', table_name='projects')
    
    # Disable extension
    op.execute('DROP EXTENSION IF EXISTS pg_trgm')
