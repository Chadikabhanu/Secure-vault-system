FROM node:20-alpine

WORKDIR /app

# Copy dependency definitions
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy the rest of the project files
COPY . .

# Make the entrypoint script executable
RUN chmod +x ./docker/entrypoint.sh

# This script runs when the container starts
ENTRYPOINT ["./docker/entrypoint.sh"]