FROM node:20-alpine

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@10.4.1

# Copy package files
COPY package.json ./

# Install dependencies — no lockfile required
RUN pnpm install --no-frozen-lockfile

# Copy all source files
COPY . .

# Build the app
RUN pnpm run build

# Expose port
EXPOSE 3000

# Start the app
CMD ["pnpm", "run", "start"]
