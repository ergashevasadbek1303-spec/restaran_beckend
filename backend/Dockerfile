FROM python:3.12-slim

# Non-root user yaratish (xavfsizlik)
RUN adduser --disabled-password --gecos '' appuser

WORKDIR /app

# Dependencies o'rnatish
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Loyiha fayllarini ko'chirish
COPY . .

# Non-root user sifatida ishga tushirish
USER appuser

# Port
EXPOSE 8000

# Uvicorn bilan ishga tushirish
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
