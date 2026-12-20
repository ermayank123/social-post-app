# Mini Social Post App (MERN)

React + MUI frontend, Node/Express backend, MongoDB (2 collections: users, posts).

## Features
Signup/Login (JWT) | Create post (text/image/both) | Public feed with infinite scroll | Like (toggle) and comment with instant UI updates | Usernames of likers and commenters stored in the post

## Local setup
### 1. MongoDB Atlas
1. Create account at mongodb.com/atlas, create a free M0 cluster.
2. Database Access > Add user (username + password, read/write).
3. Network Access > Add IP > Allow access from anywhere (0.0.0.0/0).
4. Connect > Drivers > copy the connection string, put the DB name before `?`, e.g. `.../socialapp?retryWrites=true&w=majority`.

### 2. Backend
```
cd backend
cp .env.example .env     # fill MONGO_URI and JWT_SECRET
npm install
npm run dev              # http://localhost:5000
```

### 3. Frontend
```
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
```

## Deployment
### Backend on Render
- New > Web Service > connect GitHub repo
- Root Directory: `backend` | Build: `npm install` | Start: `npm start`
- Environment: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL, set after step below)

### Frontend on Vercel
- Import repo, Root Directory: `frontend`, Framework: Vite
- Environment: `VITE_API_URL` = `https://<your-render-app>.onrender.com/api`
- Deploy, then put the Vercel URL into Render's `CLIENT_URL` and redeploy the backend.

## API
| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/signup | no |
| POST | /api/auth/login | no |
| GET | /api/auth/me | yes |
| GET | /api/posts?page=1&limit=10 | no |
| POST | /api/posts | yes |
| PUT | /api/posts/:id/like | yes |
| POST | /api/posts/:id/comment | yes |
| PUT | /api/posts/:id/comments/:commentId/like | yes |
| POST | /api/posts/:id/comments/:commentId/reply | yes |
| PUT | /api/posts/:id/comments/:commentId/replies/:replyId/like | yes |
| GET | /api/posts/stats/me | yes |
