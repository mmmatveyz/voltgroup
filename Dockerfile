FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY server.py db.py ./
COPY tools/backup.py tools/migrate_sheets_to_sqlite.py tools/

RUN mkdir -p /app/data /app/logs /app/backups

EXPOSE 8000

CMD ["gunicorn", "-w", "1", "-k", "gthread", "--threads", "8", "--bind", "0.0.0.0:8000", "--access-logfile", "-", "server:app"]
