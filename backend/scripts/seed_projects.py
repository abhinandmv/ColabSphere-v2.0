"""
Community starter projects seeder.

Creates:
  1. The ghost "ColabSphere Community" user that owns starter projects.
  2. Eight open starter projects across difficulties and tech stacks.

Semantics (idempotent + adoption-safe):
  - Missing starter projects are created (owned by the ghost account).
  - Seed projects still owned by the ghost account are refreshed with the
    latest copy; anything else is left untouched.
  - Seed projects ALREADY adopted by a real user are never modified.

Usage (from the backend/ directory):
  MONGODB_URL="mongodb+srv://..." python -m scripts.seed_projects
"""

import asyncio
import sys

from beanie.operators import In

from app.core.config import settings
from app.db.models import Project, User
from app.db.session import init_db, close_db


GHOST_EMAIL = "community@colabsphere.internal"
GHOST_NAME = "ColabSphere Community"

GHOST_BIO = (
    "Transparent community account that plants starter projects. "
    "The first person to join one becomes its owner."
)

STARTER_PROJECTS: list[dict] = [
    {
        "title": "AI Writing Assistant",
        "description": (
            "Build an open-source writing companion powered by LLMs: grammar and tone "
            "suggestions, a clean editor UI, and a streaming inference API. Great first "
            "project for anyone curious about shipping AI features end to end."
        ),
        "tech_stack": ["React", "TypeScript", "Python", "FastAPI"],
        "roles_needed": ["Frontend Dev", "Backend Dev", "AI Engineer"],
        "difficulty": "intermediate",
        "duration": "2-3 months",
        "max_team_size": 4,
        "is_beginner_friendly": False,
    },
    {
        "title": "Developer Portfolio Generator",
        "description": (
            "A tool that turns a GitHub username into a beautiful one-page portfolio: "
            "repo highlights, contribution stats, and tech badges. Perfect first "
            "open-source contribution — small scope, instant visual results."
        ),
        "tech_stack": ["Next.js", "TailwindCSS", "GitHub API"],
        "roles_needed": ["React Developer", "UI Designer"],
        "difficulty": "beginner",
        "duration": "2-4 weeks",
        "max_team_size": 3,
        "is_beginner_friendly": True,
    },
    {
        "title": "Habit Tracker with Streaks",
        "description": (
            "Track daily habits, build streaks, and get gentle reminders. Classic CRUD "
            "app with just enough challenge: charts, offline support, and a polished "
            "mobile-first UI. Ideal for your first team project."
        ),
        "tech_stack": ["React", "Node.js", "MongoDB"],
        "roles_needed": ["Frontend Dev", "Backend Dev", "Designer"],
        "difficulty": "beginner",
        "duration": "1-2 months",
        "max_team_size": 4,
        "is_beginner_friendly": True,
    },
    {
        "title": "Realtime Team Chat",
        "description": (
            "A lightweight Slack alternative: channels, direct messages, typing "
            "indicators, and presence. You'll learn WebSockets, optimistic UI updates, "
            "and message pagination the right way."
        ),
        "tech_stack": ["React", "Socket.IO", "Node.js", "Redis"],
        "roles_needed": ["Frontend Dev", "Backend Dev", "DevOps"],
        "difficulty": "intermediate",
        "duration": "2 months",
        "max_team_size": 5,
        "is_beginner_friendly": False,
    },
    {
        "title": "E-commerce Storefront",
        "description": (
            "A minimal but complete storefront: product catalog, cart, checkout flow, "
            "and an order dashboard. Strong portfolio piece covering auth, payments "
            "integration patterns, and state management."
        ),
        "tech_stack": ["React", "TypeScript", "Node.js", "Stripe"],
        "roles_needed": ["Frontend Dev", "Backend Dev", "UI Designer"],
        "difficulty": "intermediate",
        "duration": "2-3 months",
        "max_team_size": 5,
        "is_beginner_friendly": False,
    },
    {
        "title": "Open Source Dev Blog",
        "description": (
            "A markdown-first publishing platform for developers: syntax highlighting, "
            "tags, RSS, and reading time estimates. Relaxed pace — great for folks "
            "balancing a job while contributing."
        ),
        "tech_stack": ["Astro", "Markdown", "TailwindCSS"],
        "roles_needed": ["Frontend Dev", "Content Writer", "UI Designer"],
        "difficulty": "beginner",
        "duration": "3-4 weeks",
        "max_team_size": 3,
        "is_beginner_friendly": True,
    },
    {
        "title": "ML Model Playground",
        "description": (
            "A web UI where people can poke at classic ML models (sentiment, "
            "classifier, image tagging) without installing anything. You'll ship a "
            "queue-backed inference service and a snappy results dashboard."
        ),
        "tech_stack": ["Python", "FastAPI", "React", "Docker"],
        "roles_needed": ["ML Engineer", "Backend Dev", "Frontend Dev"],
        "difficulty": "advanced",
        "duration": "3 months",
        "max_team_size": 4,
        "is_beginner_friendly": False,
    },
    {
        "title": "Browser Extension Starter",
        "description": (
            "A cross-browser extension (Chrome + Firefox) that adds quick actions to "
            "GitHub issues: saved replies, issue templates, and a stats popup. Small "
            "codebase, very visible impact, and a great introduction to extension APIs."
        ),
        "tech_stack": ["TypeScript", "WebExtensions API", "Vite"],
        "roles_needed": ["Frontend Dev", "UI Designer"],
        "difficulty": "beginner",
        "duration": "3-4 weeks",
        "max_team_size": 3,
        "is_beginner_friendly": True,
    },
]


async def ensure_ghost_user() -> User:
    """Find or create the transparent community account."""
    ghost = await User.find_one(User.id == settings.GHOST_COMMUNITY_ID)
    if ghost:
        changed = False
        if not ghost.is_ghost:
            ghost.is_ghost = True
            changed = True
        if ghost.name != GHOST_NAME:
            ghost.name = GHOST_NAME
            changed = True
        if ghost.bio != GHOST_BIO:
            ghost.bio = GHOST_BIO
            changed = True
        if changed:
            await ghost.save()
            print(f"  refreshed ghost user  {ghost.id}")
        else:
            print(f"  ghost user OK         {ghost.id}")
        return ghost

    ghost = User(
        id=settings.GHOST_COMMUNITY_ID,
        clerk_user_id=settings.GHOST_COMMUNITY_ID,  # unique index requires a value
        email=GHOST_EMAIL,
        name=GHOST_NAME,
        bio=GHOST_BIO,
        is_ghost=True,
        onboarding_completed=True,
        terms_accepted_at=None,
        privacy_accepted_at=None,
    )
    await ghost.insert()
    print(f"  created ghost user    {ghost.id}")
    return ghost


async def seed_starter_projects(ghost: User, emit=None) -> dict:
    """Create missing starters; refresh unclaimed ones; never touch adopted ones."""
    emit = emit or (lambda *a, **k: None)
    titles = [p["title"] for p in STARTER_PROJECTS]
    existing = await Project.find(In(Project.title, titles)).to_list()
    by_title = {p.title: p for p in existing}

    created = refreshed = adopted = 0

    for spec in STARTER_PROJECTS:
        project = by_title.get(spec["title"])

        if project is None:
            project = Project(
                owner_id=ghost.id,
                team_size=1,
                status="open",
                **spec,
            )
            await project.insert()
            created += 1
            emit("  created  starter      %s", project.title)
            continue

        if project.owner_id == ghost.id:
            # Still unclaimed — keep the copy fresh.
            for field, value in spec.items():
                setattr(project, field, value)
            project.is_seed = True
            if project.status == "closed":
                project.status = "open"
            await project.save()
            refreshed += 1
            emit("  refreshed starter     %s", project.title)
        else:
            adopted += 1
            emit("  adopted (skipped)     %s  owner=%s", project.title, project.owner_id)

    summary = {
        "created": created,
        "refreshed": refreshed,
        "adopted": adopted,
    }
    emit(
        "\nStarter projects: %d created, %d refreshed, %d already adopted (untouched)",
        created,
        refreshed,
        adopted,
    )
    return summary


async def seed_all(log=None) -> dict:
    """
    Ensure the ghost user and all starter projects exist.

    Idempotent and adoption-safe — called both by the CLI entrypoint below and
    automatically on FastAPI startup (app.main lifespan), so a fresh database
    is populated without any manual step.

    Returns a small summary dict: {"created": n, "refreshed": n, "adopted": n}.
    """
    emit = log or (lambda *a, **k: None)
    # When invoked from the app lifespan, Beanie is already initialized — reuse
    # that connection and NEVER close it (closing would kill the running app's
    # DB access). Only the standalone CLI path opens and closes its own client.
    owns_connection = False
    try:
        Project.get_pymongo_collection()
    except Exception:
        await init_db(settings.MONGODB_URL)
        owns_connection = True
    try:
        ghost = await ensure_ghost_user()
        emit("Ghost community user ready: %s", ghost.id)
        return await seed_starter_projects(ghost, emit)
    finally:
        if owns_connection:
            await close_db()


async def main() -> None:
    print("Seeding ColabSphere community starter projects…")

    def _print(msg, *args):
        print(msg % args if args else msg)

    summary = await seed_all(log=_print)
    print(
        f"Done. Starters: {summary['created']} created, "
        f"{summary['refreshed']} refreshed, {summary['adopted']} already adopted."
    )


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        sys.exit(130)
