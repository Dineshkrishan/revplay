# RevPlay Application Architecture

This diagram illustrates the modular, layered architecture of the RevPlay application, which positions it for future migration to microservices.

```mermaid
graph TD
    Client[Frontend Client ReactJS + Vite]

    subgraph Backend [FastAPI Application]
        Router[API Routers / Controllers]
        Auth[Auth Middleware / JWT]
        Services[Business Logic Services]
        Models[Pydantic Models / DTOs]
        DBClient[MongoDB Motor Client]
    
        Router --> Auth
        Router --> Services
        Services --> Models
        Services --> DBClient
    end

    Client -- REST API via HTTP/JSON --> Router
    DBClient -- Async TCP --> MongoDB[(MongoDB Instance)]
    
    subgraph Modules [Application Modules]
        AuthModule[Authentication]
        UserModule[User/Artist Profiles]
        MusicModule[Songs & Albums]
        PlaylistModule[Playlists & Collections]
    end
    
    Services --> AuthModule
    Services --> UserModule
    Services --> MusicModule
    Services --> PlaylistModule
```

## Layers Description

1. **Frontend (ReactJS):** The presentation layer that runs in the browser. It communicates with the backend exclusively via RESTful APIs.
2. **API Routers:** The entry point for incoming HTTP requests. They handle request validation (via Pydantic), routing to appropriate service functions, and formatting HTTP responses. Built using FastAPI routing.
3. **Authentication Middleware:** Intercepts requests to protected endpoints to verify JWT tokens and inject the current user context.
4. **Business Logic Services:** Core application logic resides here. This layer is decoupled from the specific web framework and database driver as much as possible to allow easy testing and refactoring.
5. **Models:** Define the data structures for request/response payloads and database records using Pydantic.
6. **Database Client:** Handles the actual interaction with the MongoDB database (CRUD operations) using an asynchronous driver like `motor`.
