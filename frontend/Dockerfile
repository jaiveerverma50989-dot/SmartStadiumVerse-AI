FROM node:18-alpine AS base

# Install dependencies only when needed
WORKDIR /app

# Copy package configurations
COPY package*.json ./
RUN npm ci

# Copy source assets
COPY . .

# Build NextJS production payload
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

EXPOSE 3000

# Start server
CMD ["npm", "run", "start"]
