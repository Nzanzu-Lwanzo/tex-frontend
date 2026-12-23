# =========================================
# Stage 1: Build the React (Vite) Application
# =========================================
ARG NODE_VERSION=24.14.0-alpine

# Read README for more on this (very important !)
ARG SERVER_URI
ARG FIREBASE_API_KEY
ARG FIREBASE_AUTH_DOMAIN
ARG FIREBASE_PROJECT_ID
ARG FIREBASE_STORAGE_BUCKET
ARG FIREBASE_MSG_SENDER_ID
ARG FIREBASE_APP_ID
ARG FIREBASE_MEASUREMENT_ID
ARG FIREBASE_VAPID_PUBLIC_KEY

FROM node:${NODE_VERSION} AS builder

WORKDIR /app

COPY package*.json ./

# Install project dependencies using npm ci (ensures a clean, reproducible install)
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .

# Assign the SERVER_URI variable to the VITE_SERVER_URI env variable
ENV VITE_SERVER_URI=${SERVER_URI}
ENV VITE_FIREBASE_API_KEY=${FIREBASE_API_KEY}
ENV VITE_FIREBASE_AUTH_DOMAIN=${FIREBASE_AUTH_DOMAIN}
ENV VITE_FIREBASE_PROJECT_ID=${FIREBASE_PROJECT_ID}
ENV VITE_FIREBASE_STORAGE_BUCKET=${FIREBASE_STORAGE_BUCKET}
ENV VITE_FIREBASE_MSG_SENDER_ID=${FIREBASE_MSG_SENDER_ID}
ENV VITE_FIREBASE_APP_ID=${FIREBASE_APP_ID}
ENV VITE_FIREBASE_MEASUREMENT_ID=${FIREBASE_MEASUREMENT_ID}
ENV VITE_FIREBASE_VAPID_PUBLIC_KEY=${FIREBASE_VAPID_PUBLIC_KEY}

RUN npm run build

# =========================================
# Stage 2: Serve static files with Node.js + `serve`
# =========================================
FROM node:${NODE_VERSION} AS runner

# Set the environment to production for smaller + optimized installs
ENV NODE_ENV=production

WORKDIR /app

# Copy only the production build output from the builder stage
COPY --link --from=builder /app/dist ./dist

# Install only the `serve` package (no global install, pinned version)
RUN --mount=type=cache,target=/root/.npm npm install serve@^14.2.6 --omit=dev

# Run the container as a non-root user for security best practices
USER node

# Expose port 5173 (the same port configured in "serve -l 5173")
EXPOSE 5173

# Run `serve` directly to serve the built app
CMD ["npx", "serve", "-s", "dist", "-l", "5173"]