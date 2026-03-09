# 🚀 Real-Time Collaborative Code Editor & Mobile App

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![NestJS](https://img.shields.io/badge/backend-NestJS-red.svg)](https://nestjs.com/)
[![React](https://img.shields.io/badge/frontend-React-blue.svg)](https://reactjs.org/)
[![Expo](https://img.shields.io/badge/mobile-Expo-informational.svg)](https://expo.dev/)
[![Docker](https://img.shields.io/badge/deployment-Docker-blue.svg)](https://www.docker.com/)

A full-stack, production-ready ecosystem for real-time collaborative code editing. This project features a robust **NestJS** backend, a modern **Next.js** web dashboard, and a premium **React Native (Expo)** mobile application.

Multiple developers can code together, see live cursors, track line authorship, chat with a premium UI, and execute code in isolated Docker sandboxes.

---

## 🏗 Project Ecosystem

The project is split into three main components:

| Module | Technology | Description |
| :--- | :--- | :--- |
| **Backend** | NestJS, PostgreSQL, Redis, RabbitMQ | Unified API & WebSocket gateway for coordination |
| **Web** | Next.js, Monaco Editor, Zustand | Feature-rich browser editor with desktop-class tools |
| **Mobile** | React Native, Expo, MVVM | Native app experience with real-time sync & chat |

---

## ✨ Features

### 💻 Collaborative Editing
- **Real-Time Sync**: Multi-user editing powered by Socket.IO.
- **Presence & Cursors**: See exactly where everyone is typing and what they select.
- **Line Authorship**: Track who wrote which line of code with visual markers.
- **Version History**: Automatic snapshots every 30s saved via RabbitMQ workers.

### 🔐 Security & Auth
- **JWT Authentication**: Secure login, registration, and refresh token cycles.
- **Auth Caching**: Seamless persistent sessions on both web and mobile.
- **Role Management**: Room owners can manage members and delete rooms.

### 💬 Real-Time Chat
- **Premium UI**: Modern dark-mode chat interface in both web and mobile.
- **Typing Indicators**: Real-time "Alice is typing..." feedback.
- **Message History**: Persistent chat logs per room.

### ⚙️ Code Execution
- **Sandboxed Execution**: Run code in secure, isolated Docker containers using **Dockerode**.
- **Multi-Language Support**: Currently supports JavaScript, TypeScript, and Python.
- **Broadcast Results**: Execution results are broadcasted to all room members instantly.

### 📱 Mobile Experience
- **Animated Splash**: Custom elastic pop animation on startup.
- **Onboarding Flow**: Guided tour for new users (cached after first use).
- **Native Navigation**: Smooth transitions between Dashboard and Room screens.

---

## 🛠 Tech Stack Details

### Backend (NestJS)
- **PostgreSQL + Prisma**: Persistent storage for users, rooms, and documents.
- **Redis**: High-speed presence tracking, document caching, and ephemeral data.
- **RabbitMQ**: Reliable background worker queue for document versioning.
- **Dockerode**: Native integration with Docker socket for code sandboxing.

### Web (Next.js)
- **Monaco Editor**: The industry-standard editor powering VS Code.
- **Zustand**: Lightweight, scalable state management.
- **Tailwind CSS**: Utility-first CSS for a premium design system.
- **Lucide React**: Modern, scalable icon library.

### Mobile (React Native)
- **Expo**: Modern framework for universal React apps.
- **React Navigation**: Flexible and extensible navigation for mobile.
- **Zustand**: Shared state management patterns similar to web.

---

## 📁 Project Structure

```bash
real-time-collaborative-code-editor/
├── backend/            # NestJS API & WebSocket Gateway
│   ├── src/auth        # JWT & Guard logic
│   ├── src/socket      # Real-time coordination (Socket.IO)
│   ├── src/execution   # Docker sandbox service
│   └── src/workers     # RabbitMQ background tasks
├── frontend/           # Next.js Web Application
│   ├── app/            # App Router (Pages & Layouts)
│   ├── components/     # UI, Editor, and Chat components
│   └── stores/         # Zustand state management
└── mobile/             # React Native App (Expo)
    ├── src/viewmodels  # MVVM state logic
    └── src/views       # Navigation & Screens
```

---

## 📡 System Architecture

```mermaid
graph TD
    UserA[Web User] <--> WS[Socket.IO Gateway]
    UserB[Mobile User] <--> WS
    WS <--> Redis[(Redis Cache/Presence)]
    WS <--> PG[(PostgreSQL/Prisma)]
    WS --> RMQ[RabbitMQ]
    RMQ --> Worker[Version Worker]
    Worker --> PG
    WS <--> Sandbox[Docker Sandboxes]
```

---

## 🚀 Deployment

### 1. Docker Compose (Local Development)
```bash
docker-compose up -d  # Start all services
```

### 2. Kubernetes (Production)

#### Prerequisites
- A running Kubernetes cluster (Minikube, Kind, or Cloud-based).
- `kubectl` configured to point to your cluster.
- An Ingress Controller installed.

#### Deployment Steps
```bash
# 1. Create the namespace and foundation
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml

# 2. Deploy stateful services
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/rabbitmq.yaml

# 3. Deploy the application
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml

# 4. Configure external access
kubectl apply -f k8s/ingress.yaml
```

> [!NOTE]
> Ensure you update `k8s/secrets.yaml` with your actual production credentials before applying.

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | User login (returns JWT) |
| `GET` | `/auth/me` | Validate session & get profile |
| `POST` | `/rooms` | Create a new collaborative room |
| `GET` | `/documents/:id/versions` | Browse version history |
| `POST` | `/execution/run` | Trigger sandboxed code run |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
