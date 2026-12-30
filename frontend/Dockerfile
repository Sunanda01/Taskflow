# Use Node.js base image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . . 

# Expose application port
EXPOSE 5173

# Start FE
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]