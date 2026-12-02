# =========================================
# Stage 1: Build the React (Vite) Application
# =========================================
ARG NODE_VERSION=24.14.0-alpine

FROM node:${NODE_VERSION} AS builder

WORKDIR /app

COPY package*.json ./

# Install project dependencies using npm ci (ensures a clean, reproducible install)
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .

# VITE_SERVER_URI is needed at build time because when Vite builds a React project
# it replaces all the VITE_* env variables with their values.
# So, these must be available at build time.
# We store the SERVER_URI in the Github variables of the repository
# then, when building the image in the pipeline, we reference it the following way :
# --build-arg VITE_SERVER_URI=${{ vars.SERVER_URI }}
# it thus gets passed as an argument and from here to add it as an env variable
# so import.meta.env.VITE_SERVER_URI finds a value
ARG VITE_SERVER_URI
ENV VITE_SERVER_URI=${VITE_SERVER_URI}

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