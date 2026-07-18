# Lahore Fries CRUD Logger API

REST API for logging the best fries in Lahore. Users register/login with JWT, create fries logs with photos, and browse a shared public timeline.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT_SECRET
npm run dev
```

Server defaults to `http://localhost:5000`.

## Env vars

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |

## Endpoints

### Auth

- `POST /api/auth/register` — body: `{ username, email, password }`
- `POST /api/auth/login` — body: `{ email, password }`

### Fries (writes require `Authorization: Bearer <token>`)

- `POST /api/fries` — multipart form: fields + `image` file
- `GET /api/fries/mine` — your logs
- `GET /api/fries/:id` — single log (public)
- `PUT /api/fries/:id` — update own log (optional new `image`)
- `DELETE /api/fries/:id` — delete own log

### Timeline (public)

- `GET /api/timeline?page=1&limit=10` — newest-first feed with `username` + `imageUrl`

### Fries log fields

| Field | Required | Notes |
|-------|----------|-------|
| `spotName` | yes | Shop / stall name |
| `area` | yes | Lahore neighborhood |
| `friesType` | yes | e.g. shoestring, wedges, masala |
| `spiceLevel` | yes | `mild` \| `medium` \| `hot` \| `extra_hot` |
| `crispiness` | yes | `soft` \| `medium` \| `crispy` \| `extra_crispy` |
| `rating` | yes | 1–5 |
| `pricePkr` | no | Price in PKR |
| `sauce` | no | e.g. chili garlic |
| `notes` | no | Free text |
| `image` | yes on create | Image file (jpeg/png/gif/webp, max 5MB) |

Uploaded images are served under `/uploads/fries/...`.

## Example curl

```bash
# Register
curl -s -X POST http://localhost:5000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"saif","email":"saif@example.com","password":"secret12"}'

# Login (save the token)
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"saif@example.com","password":"secret12"}' | jq -r .token)

# Create a fries log
curl -s -X POST http://localhost:5000/api/fries \
  -H "Authorization: Bearer $TOKEN" \
  -F spotName='Salt\\'n Pepper' \
  -F area=Gulberg \
  -F friesType=masala \
  -F spiceLevel=hot \
  -F crispiness=extra_crispy \
  -F rating=5 \
  -F pricePkr=450 \
  -F sauce='chili garlic' \
  -F notes='Best late-night fries' \
  -F image=@./fries.jpg

# Your logs
curl -s http://localhost:5000/api/fries/mine \
  -H "Authorization: Bearer $TOKEN"

# Public timeline (no token)
curl -s 'http://localhost:5000/api/timeline?page=1&limit=10'
```
