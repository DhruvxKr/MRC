# Stage 1: Build the application
FROM node:22.11.0-alpine AS builder
 
WORKDIR /app

# Copy dependencies and install
COPY package.json package-lock.json ./
RUN npm install
 
# Copy the rest of the app
COPY . .
 
# Cognito environment variables at build time
ARG NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID
ARG NEXT_PUBLIC_AWS_COGNITO_REGION
ARG NEXT_PUBLIC_AWS_PROJECT_REGION
ARG NEXT_PUBLIC_AWS_USER_POOLS_ID
ARG NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID
 
# Required to build the docker image
ENV NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID=$NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID
ENV NEXT_PUBLIC_AWS_COGNITO_REGION=$NEXT_PUBLIC_AWS_COGNITO_REGION
ENV NEXT_PUBLIC_AWS_PROJECT_REGION=$NEXT_PUBLIC_AWS_PROJECT_REGION
ENV NEXT_PUBLIC_AWS_USER_POOLS_ID=$NEXT_PUBLIC_AWS_USER_POOLS_ID
ENV NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID=$NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID
 
RUN npm run build
 
# The stage 2 will create a separate production image that does not have any development source code
# this allows us to keep the production image small, avoiding unnecessary files.
# Stage 2: Create the production image
 
FROM node:22.11.0-alpine
 
WORKDIR /app

# Installing git for build-time dependencies
RUN apk add --no-cache git
 
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public
 
# Install only production dependencies
RUN npm install --production --verbose
 
# Expose the default Next.js port
EXPOSE 3000
 
# Command to run the application
CMD ["npm", "start"]
 