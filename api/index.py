"""
Vercel Serverless Function entrypoint for FastAPI.

Vercel will route requests (via vercel.json rewrites) to this module.
"""

from backend.server import app

