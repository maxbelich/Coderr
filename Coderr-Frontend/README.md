# Coderr Frontend

Coderr is a freelance marketplace that connects customers with service
providers. This frontend is built with Angular and is designed to
communicate with the Coderr Django REST API.

The application is currently under development.

## Tech Stack

- Angular 22
- TypeScript
- SCSS
- Angular Router
- Angular Signals
- RxJS
- Vitest
- npm

## Prerequisites

Development environment used for this project:

- Node.js 24.24.0
- npm 11.21.3

## Installation

Clone the repository:

```bash
git clone https://github.com/maxbelich/Coderr.git
```

Navigate to the frontend directory:

```bash
cd Coderr/Coderr-Frontend
```

Install the dependencies:

```bash
npm ci
```

## Development Server

Start the local development server:

```bash
npm start
```

The application is available at:

http://localhost:4200/

The browser opens automatically and reloads when source files change.

## Running Tests

Run unit tests in watch mode:

```bash
npm test
```

Run unit tests once:

```bash
npm test -- --watch=false
```

## Production Build

Create an optimized production build:

```bash
npm run build
```

The generated browser files are located in:

```text
dist/coderr-frontend/browser/
```

## Fonts

This project uses locally hosted Inter Regular (400) and Bold (700)
in WOFF2 format.

- Source: [Inter 4.1](https://github.com/rsms/inter/releases/tag/v4.1)
- Copyright: © 2016 The Inter Project Authors
- License: [SIL Open Font License 1.1](https://github.com/rsms/inter/blob/v4.1/LICENSE.txt)

## Backend

The Django REST API is located in the
[Coderr Backend](../Coderr-Backend/README.md) directory.

The local API base URL is:

```text
http://127.0.0.1:8000/api/
```
