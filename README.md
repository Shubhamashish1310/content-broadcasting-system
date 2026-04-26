# Content Broadcasting System

A backend system that allows teachers to upload content which, once approved by a principal, is broadcasted to students via a public API with subject-based scheduling and rotation.

## Tech Stack
- Node.js + Express
- PostgreSQL
- JWT Authentication
- Multer (file uploads)
- bcryptjs (password hashing)

## Setup Instructions

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd content-broadcasting-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create `.env` file
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=content_broadcasting
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=10485760
```

### 4. Create database
```bash
psql -U postgres -c "CREATE DATABASE content_broadcasting;"
```

### 5. Run migrations
```bash
npm run migrate
```

### 6. Start server
```bash
npm run dev
```

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login user |

### Content (Teacher)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/content/upload | Teacher | Upload content |
| GET | /api/content/my | Teacher | View my uploads |

### Approval (Principal)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/approval/all | Principal | View all content |
| GET | /api/approval/pending | Principal | View pending content |
| PATCH | /api/approval/:id/approve | Principal | Approve content |
| PATCH | /api/approval/:id/reject | Principal | Reject content |

### Broadcasting (Public)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/content/live/:teacherId | Public | Get live content |

## Assumptions
- Content without start_time/end_time is not shown even if approved
- Rotation is calculated dynamically using current time — no cron jobs needed
- Each subject rotates independently per teacher