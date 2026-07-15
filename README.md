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

When the application starts with an empty `slots` collection, it automatically
creates five default slots. Existing slots and bookings are never overwritten.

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

## Deploy to Render with MongoDB Atlas

The included `render.yaml` defines a Render web service. Installing dependencies
also builds the TypeScript application through the `postinstall` script. Render
then starts the compiled server and uses `/health` for health checks.

### 1. Create the Atlas database

1. Create an Atlas project and cluster.
2. Under **Database Access**, create a database user and save its username and
   password.
3. Under **Network Access**, temporarily add the IP range `0.0.0.0/0` for the
   first deployment. Use a strong database password because this permits
   network access from any IP; database authentication is still required.
4. Select **Connect > Drivers > Node.js** and copy the connection string.
5. Replace the username, password, and database name in the URI. The final URI
   should resemble:

   ```text
   mongodb+srv://<username>:<password>@<cluster-host>/slot_booking?retryWrites=true&w=majority
   ```

   Percent-encode special characters in the username or password.

### 2. Create the Render service

1. Push this repository, including `render.yaml`, to GitHub.
2. In Render, select **New > Blueprint** and connect this repository.
3. During Blueprint creation, provide:
   - `MONGODB_URI`: the Atlas connection string from the previous step.
   - `FRONTEND_URL`: the deployed frontend origin, such as
     `https://example.com` (no trailing slash).
4. Create the Blueprint and wait for the first deploy to finish.
5. Open `https://<your-render-service>.onrender.com/health`. A successful
   deployment returns `{ "status": "ok" }`.
6. In the Render service, open **Connect > Outbound** and copy every listed IP
   range. Add those ranges to the Atlas IP access list, verify the service still
   works, and then remove `0.0.0.0/0` from Atlas.

Do not add the production connection string to `.env`, `render.yaml`, or Git.
Render stores values marked `sync: false` in its environment settings.
