# 🍽️ Osio Restaurant

Zamonaviy restoran boshqaruv tizimi — Full-Stack Web Application

## 🏗️ Tech Stack

### Backend
- **FastAPI** — Python async web framework
- **SQLAlchemy** — Async ORM (PostgreSQL / SQLite)
- **JWT Authentication** — Xavfsiz foydalanuvchi autentifikatsiyasi
- **Pydantic** — Ma'lumotlarni validatsiya qilish

### Frontend
- **Next.js 16** — React framework (App Router)
- **TypeScript** — Tip xavfsizligi
- **Tailwind CSS v4** — Zamonaviy UI dizayn
- **Framer Motion** — Animatsiyalar

## 📁 Loyiha Strukturasi

```
osio-restaurant/
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── api/      # API endpoints
│   │   ├── core/     # Config, DB, Security
│   │   ├── models/   # SQLAlchemy models
│   │   ├── schemas/  # Pydantic schemas
│   │   └── services/ # Business logic
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/         # Next.js frontend
│   ├── src/
│   │   ├── app/      # Pages & routes
│   │   ├── components/
│   │   ├── context/  # React contexts
│   │   ├── hooks/    # Custom hooks
│   │   └── lib/      # API client, utils
│   ├── package.json
│   └── next.config.ts
└── render.yaml       # Render deployment config
```

## 🚀 Xususiyatlari

- ✅ Ko'p tilli qo'llab-quvvatlash (UZ / RU / EN)
- ✅ Admin dashboard — Menyu, Kategoriyalar, Bronlar, Xabarlar
- ✅ JWT autentifikatsiya
- ✅ Responsive dizayn
- ✅ Glassmorphism UI
- ✅ Animatsiyalar va micro-interactions

## 🔧 Local Development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Deploy (Render)

1. GitHub repo yarating va push qiling
2. Render.com da **Blueprint** tanlang
3. Repo ni ulang — `render.yaml` dan avtomatik deploy bo'ladi
4. Environment variables ni o'rnating

## 📄 License

MIT
