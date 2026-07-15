## Requirements

- Node.js 18+
- MongoDB

The API runs at `http://localhost:5000` by default.

## Environment variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/slot_booking
FRONTEND_URL=http://localhost:3000
API_URL=http://localhost:5000
CONCURRENCY_SLOT_ID=
```

`CONCURRENCY_SLOT_ID` is only needed when running the concurrency test.

## API endpoints

| Method | Endpoint               | Description                             |
| ------ | ---------------------- | --------------------------------------- |
| `GET`  | `/health`              | Check API health                        |
| `GET`  | `/slots`               | List all slots                          |
| `POST` | `/slots/:id/book`      | Book a slot using `{ "userId": "..." }` |
| `GET`  | `/bookings?userId=...` | List a user's bookings                  |

## Commands

```bash
npm run dev              # Start in development mode
npm run build            # Compile TypeScript
npm start                # Run the compiled API
```
