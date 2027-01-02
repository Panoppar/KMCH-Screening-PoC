# syntax=docker/dockerfile:1
#
# kmch-screening-engine comes from a pinned git tag on GitHub
# (package.json: github:Panoppar/kmch-screening-engine#vX.Y.Z); npm fetches and
# builds it, so nothing else needs to be checked out next to this repo.
FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache git
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .

# Vite reads VITE_* at build time, so these become build args, not runtime env.
ARG VITE_API_BASE_URL
ARG VITE_LIFF_ID
ARG VITE_LINE_OA_URL
ARG VITE_SHOW_PRICES
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_LIFF_ID=$VITE_LIFF_ID \
    VITE_LINE_OA_URL=$VITE_LINE_OA_URL \
    VITE_SHOW_PRICES=$VITE_SHOW_PRICES
# Production build: no mock API and no LINE skip (see the dev branch's Dockerfile.dev).
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
