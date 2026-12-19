# Tex Frontend

Tex is a real-time chat web application built with React and Vite. It provides
a device-based identity flow, an online-user directory, private conversations,
and live Socket.IO updates.

## Features

- First-visit identity setup with a display name and UUID
- Device identity stored in browser storage
- Real-time presence updates for online and offline users
- User search and filtering
- REST-backed chat history and user details
- Live incoming messages over Socket.IO
- End-to-end application encryption for message bodies
- Responsive layout with a mobile chat view

## Technology

- React 19
- Vite 8
- TypeScript
- TanStack Router
- TanStack Query
- Socket.IO Client
- Tailwind CSS 4
- Biome
- Docker

## Encryption model

Tex uses a hybrid encryption scheme:

1. Each chat has a random 256-bit AES-GCM key.
2. The application generates a 4096-bit RSA-OAEP key pair for each local device profile.
3. The public JWK is sent to the backend and attached to the chat profile.
4. The private JWK stays in IndexedDB on the device that created it.
5. The chat creator wraps the AES key with the peer's RSA public key.
6. Message text is encrypted with AES-GCM before it is sent over Socket.IO.
7. The recipient unwraps the AES key with its RSA private key and caches the raw AES key locally.

The backend therefore receives:

- The public RSA key for each profile.
- A peer-specific copy of the chat key, RSA-OAEP-wrapped and Base64-encoded.
- AES-GCM ciphertext, plus the IV and ciphertext, encoded together as a JSON string.

The backend never receives the raw AES key or the RSA private JWK from this frontend.
The actual AES key and private JWK are stored in the local IndexedDB database `texdb`.

This is application-level encryption in transit and at rest in the backend message
payload. It is not a complete audited signal protocol: there is no forward secrecy,
key rotation, or signed public-key identity verification yet. IndexedDB is not
protected by an additional application password or envelope encryption, so browser
profile access and device security remain important.

The Web Crypto API is used in `src/lib/crypto/`. A secure context (HTTPS or
`localhost`) is required. The local Vite server enables HTTPS using certificates
from `certs/key.pem` and `certs/cert.pem`. Use the `chmod u+x cert.sh && ./cert.sh <your-host>` to generate certification keys.

## Prerequisites

- Node.js 24 or later
- npm
- A running Tex backend/API, including its REST and Socket.IO endpoints

The Docker build uses Node.js 24.14.0-alpine. npm is the package manager used
by the repository scripts and Dockerfile.

## Environment configuration

Create a local environment file from the example:

```bash
cp .env.example .env
```

Set `VITE_SERVER_URI` to the origin of the backend, without a trailing slash:

```dotenv
VITE_SERVER_URI=http://localhost:3000
```

The variable is consumed in `src/lib/constants.ts` and used for REST requests
and the Socket.IO connection.

Vite exposes `VITE_*` variables at build time. The value is therefore embedded
into the frontend bundle and cannot be changed at container runtime after the
Docker image has been built.

## Local development

Install dependencies and start the development server:

```bash
npm ci
npm run dev
```

The application is available at <http://localhost:5173>. The Vite configuration
allows the development server to listen on all local interfaces.

When starting for the first time, open `/id` and enter a display name. A UUID
is generated for the device and stored in browser storage. Return visits use
that identity automatically.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port 5173 |
| `npm run generate-routes` | Regenerate TanStack Router route types |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run check` | Run all configured Biome checks |
| `npm run lint` | Lint source files with Biome |
| `npm run format` | Format source files with Biome |

Run `npm run check` before submitting changes.

## Application routes

| Route | Purpose |
| --- | --- |
| `/id` | Register the device display name and identity |
| `/` | Search users and view their presence status |
| `/chat/$chatID` | Open a conversation for a user ID |

The `/` and `/chat/$chatID` routes redirect to `/id` or `/` when no valid
device identity is present.

## Backend API

The frontend expects the following backend surfaces:

| Surface | Example |
| --- | --- |
| REST user list | `GET /api/users` |
| REST device details | `GET /api/device/:chatID` |
| REST message history | `GET /api/chat/:chatID/messages` |
| Socket.IO connection | `VITE_SERVER_URI` |

REST requests may include `X-Device-ID` or credentials. Socket.IO requests
authenticate the current device by sending `auth: { id, name }`.

## Real-time behavior

The application creates one Socket.IO client for the active device in
`src/lib/hooks/useSocket.ts`. It registers presence handlers for:

- `connect`
- `disconnect`
- `useronline`
- `useroffline`

The chat context registers a `message` handler for the active conversation.

The socket handlers update TanStack Query cache entries directly, keeping the
user directory and active conversations synchronized without a full page
reload.

The all-users query is enabled when the socket connection context reports
`isConnected`, not by reading `socket.connected` during React render. Socket.IO
connection changes do not independently trigger React renders. Handlers and
the socket connection are cleaned up when the device or page changes.

## Production build

Build the frontend locally:

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`. Vite requires
`VITE_SERVER_URI` before the build starts:

```bash
VITE_SERVER_URI=https://api.example.com npm run build
```

## Docker

Build the image with the backend origin as a build argument:

```bash
docker build --build-arg SERVER_URI=https://api.example.com -t tex-frontend .
```

Run the image:

```bash
docker run --rm -p 5173:5173 tex-frontend
```

The container serves the generated static files from port `5173` using `serve`.
Because `VITE_SERVER_URI` is compiled into the application during
`docker build`, it must be supplied to the build rather than passed only when
the container starts.

## CI/CD deployment

The GitHub Actions workflow in `.github/workflows/deploy.yaml` runs on pushes
to `main` and on manual dispatch. It:

1. Builds `tex-frontend` with `SERVER_URI` from the repository variable
   `SERVER_URI`.
2. Pushes the image to Docker Hub.
3. Connects to the deployment server over SSH.
4. Pulls the image and recreates the Docker Compose stack.

Configure these GitHub secrets and variable before deploying:

| Name | Type | Purpose |
| --- | --- | --- |
| `SERVER_URI` | Repository variable | Backend origin embedded into the bundle |
| `DOCKER_USERNAME` | Secret | Docker Hub username |
| `DOCKER_PASSWORD` | Secret | Docker Hub access token or password |
| `HOST` | Secret | Deployment server hostname |
| `USER` | Secret | SSH username |
| `SSH_KEY` | Secret | SSH private key |
| `SSH_PASSPHRASE` | Secret | SSH key passphrase, if applicable |
| `PORT` | Secret | SSH port |

Never commit backend credentials or deployment keys to the repository.

## Troubleshooting

### No users are displayed

- Confirm `VITE_SERVER_URI` is the correct backend origin.
- Confirm the backend is reachable.
- Confirm Socket.IO can connect and that `/api/users` returns successfully.
- For a local backend, make sure CORS permits `http://localhost:5173`.

### The wrong backend is used after rebuilding

Vite variables are compiled into the bundle. Rebuild the frontend or Docker
image whenever `VITE_SERVER_URI` changes.

### The identity page appears again

Check whether browser storage is disabled or being cleared. The UUID and
display name are saved locally by the browser; different browsers or devices
have separate identities.
