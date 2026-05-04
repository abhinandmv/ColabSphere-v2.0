"""
Shared rate limiter instance to avoid circular imports.
Import this in both main.py and individual route modules.
"""
import os
from slowapi import Limiter
from slowapi.util import get_remote_address

is_test_env = os.getenv("ENVIRONMENT") == "test"
limiter = Limiter(key_func=get_remote_address, enabled=not is_test_env)
