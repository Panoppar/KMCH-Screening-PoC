# syntax=docker/dockerfile:1
#
# kmch-screening-engine is a sibling-checkout `file:` dependency (see its own
# README), not an npm-registry package, so it has to be built inside the image
# too. The "engine-src" build context is the sibling repo on the host; see
# docker-compose.yml's `additional_contexts` for how it's wired in.
FROM node:22-alpine AS engine-build
WORKDIR /workspace/kmch-screening-engine
COPY --from=engine-src . .
RUN npm install

FROM node:22-alpine AS build
WORKDIR /workspace/kmch-screening-frontend
COPY --from=engine-build /workspace/kmch-screening-engine /workspace/kmch-screening-engine
COPY package.json package-lock.json* .npmrc* ./
RUN npm install
COPY . .

# Vite reads VITE_* at build time, so these become build args, not runtime env.
ARG VITE_API_BASE_URL
ARG VITE_LIFF_ID
ARG VITE_LINE_OA_URL
ARG VITE_SHOW_PRICES
ARG VITE_USE_MOCK_API
ARG VITE_SKIP_LINE_AUTH
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_LIFF_ID=$VITE_LIFF_ID \
    VITE_LINE_OA_URL=$VITE_LINE_OA_URL \
    VITE_SHOW_PRICES=$VITE_SHOW_PRICES \
    VITE_USE_MOCK_API=$VITE_USE_MOCK_API \
    VITE_SKIP_LINE_AUTH=$VITE_SKIP_LINE_AUTH
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /workspace/kmch-screening-frontend/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
