# =========================================
# Stage 1: Build the React (Vite) Application
# =========================================
ARG NODE_VERSION=24.14.0-alpine

# Read README for more on this (very important !)
ARG SERVER_URI

FROM node:${NODE_VERSION} AS builder

WORKDIR /app

COPY package*.json ./

# Install project dependencies using npm ci (ensures a clean, reproducible install)
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .

# Assign the SERVER_URI variable to the VITE_SERVER_URI env variable
ENV VITE_SERVER_URI=${SERVER_URI}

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