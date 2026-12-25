"""Keeps the tests away from the real database. Runs before the app reads backend/.env."""

import os

os.environ["MONGODB_URI"] = ""
