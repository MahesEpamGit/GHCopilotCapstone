# Architecture Design Skill

## Purpose

Design scalable, secure, resilient, maintainable, and cost-effective system architectures that satisfy functional requirements and measurable quality attributes.

## Capabilities

- Technology stack selection
- System and component design
- Data architecture and database design
- API and integration design
- Security architecture
- Scalability and performance planning
- Availability and disaster recovery planning
- Deployment and environment design
- Observability and operations planning
- Architecture decision documentation
- Requirements and architecture traceability

## Techniques

### 1. Layered Architecture Pattern

Use explicit layers to enforce separation of concerns:

- Presentation or UI
- API or controller
- Application or business logic
- Domain or data-independent rules
- Data access or persistence
- Infrastructure and external integrations

Keep dependencies directed toward stable abstractions. Avoid exposing database or framework types across every boundary unless the project size and conventions justify the coupling.

Example:

```text
React UI -> Express API -> Application Service -> Repository -> PostgreSQL
```

### 2. Microservices vs Monolithic Evaluation

Start with the simplest architecture that satisfies the requirements. Prefer a modular monolith when bounded contexts are still evolving or when operational complexity would outweigh independent scaling benefits.

Evaluate:

- Team and organizational boundaries
- Independent deployment needs
- Scaling differences
- Transaction and consistency requirements
- Network failure modes
- Operational maturity
- Cost and observability overhead

Example decision:

```text
Use a modular monolith for a small team and an initial CRUD workload.
Use microservices only for a bounded context with independently required scaling,
release cycles, ownership, or availability characteristics.
```

### 3. Database Schema Design

Apply:

- Normalization to reduce update anomalies
- Controlled denormalization for measured read or reporting needs
- Primary, foreign, unique, and check constraints
- Indexes for proven access patterns
- Optimistic or pessimistic concurrency controls
- Explicit transaction boundaries
- Data retention, archival, and deletion strategies
- Migration and rollback planning

Example:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(320) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX sessions_user_id_idx ON sessions(user_id);
CREATE INDEX sessions_expires_at_idx ON sessions(expires_at);
```

Indexes should follow measured query plans and access patterns rather than be added to every column.

### 4. RESTful API Design Principles

Use:

- Resource-oriented URLs
- Standard HTTP methods and status codes
- Consistent JSON shapes
- API versioning
- Pagination and filtering
- Request validation
- Idempotency for retry-safe operations
- Structured errors
- Authentication and authorization on every protected route
- Rate limiting and request-size limits
- Timeouts and cancellation propagation

Example endpoint contract:

| Method | Endpoint | Purpose | Success | Common Errors |
|---|---|---|---|---|
| `POST` | `/v1/orders` | Create an order | `201` | `400`, `401`, `409` |
| `GET` | `/v1/orders/{id}` | Retrieve an order | `200` | `401`, `403`, `404` |
| `GET` | `/v1/orders?limit=20&cursor=...` | List orders | `200` | `400`, `401` |

Example error response:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid fields.",
    "details": [
      {
        "field": "email",
        "message": "Must be a valid email address."
      }
    ]
  }
}
```

### 5. Authentication and Authorization

Choose authentication and authorization mechanisms based on trust boundaries and usage:

- JWT access tokens for stateless API authentication
- Short-lived access tokens with secure refresh or session rotation
- OAuth 2.0/OpenID Connect for delegated identity
- RBAC or ABAC for authorization rules
- Resource-level checks for tenant or object ownership
- Centralized middleware for coarse policy and domain checks in services

Architecture rules:

- Authenticate at the system boundary
- Authorize every protected action
- Do not authorize from client-controlled values
- Use server-side permissions
- Fail closed
- Apply least privilege
- Rotate signing keys and secrets

Example JWT middleware flow:

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Auth as Auth Service
    participant Resource

    Client->>API: Request + Bearer token
    API->>Auth: Validate signature and claims
    Auth-->>API: Identity and claims
    API->>Resource: Authorized operation
    Resource-->>API: Result
    API-->>Client: Response
```

### 6. Caching Strategies

Select caching based on data volatility and correctness:

- In-process cache for local, low-cost data
- Distributed cache for shared, horizontally scaled state
- CDN caching for public static or immutable content
- Query-result caching only with explicit invalidation
- Negative caching with bounded lifetime
- Cache stampede protection
- Stale-while-revalidate when acceptable

Always define:

- Cache key
- TTL
- Invalidation owner
- Data consistency behavior
- Failure behavior
- Memory and eviction limits

Example cache flow:

```mermaid
flowchart LR
    Request --> Cache{Cache hit?}
    Cache -->|Yes| Response
    Cache -->|No| Database
    Database --> CacheWrite[Store with TTL]
    CacheWrite --> Response
```

### 7. Load Balancing and Horizontal Scaling

Design stateless application instances where possible and externalize session or durable state.

Address:

- Health and readiness checks
- Graceful shutdown
- Connection pool limits
- Sticky sessions only for justified compatibility
- Autoscaling signals
- Database connection bottlenecks
- Backpressure and rate limiting
- Multi-zone deployment
- Regional failover if required

Example deployment:

```mermaid
flowchart LR
    Client --> LB[Load Balancer]
    LB --> App1[App Instance 1]
    LB --> App2[App Instance 2]
    App1 --> DB[(PostgreSQL)]
    App2 --> DB
    App1 --> Cache[(Redis)]
    App2 --> Cache
```

### 8. CI/CD Pipeline Design

An architecture-aligned pipeline should include:

1. Source and dependency validation
2. Static analysis and secret scanning
3. Unit and integration tests
4. Build and artifact packaging
5. Container or artifact vulnerability scanning
6. Staging deployment
7. Smoke and end-to-end tests
8. Approval and production deployment
9. Health checks and rollback
10. Post-deployment verification

## Architecture Patterns

### MVC

Use when the framework and application benefit from separate models, views, and controllers.

```mermaid
flowchart LR
    View --> Controller
    Controller --> Model
    Model --> Database
    Model --> View
```

### Three-Tier Architecture

- Presentation tier
- Application tier
- Data tier

Suitable for clear web application boundaries and operational simplicity.

### Event-Driven Architecture

Use for asynchronous workflows, decoupling, integration, and scalable event processing. Define event ownership, schemas, delivery semantics, retries, idempotency, ordering, and dead-letter handling.

```mermaid
flowchart LR
    Producer --> Broker[(Event Broker)]
    Broker --> Consumer1
    Broker --> Consumer2
    Consumer1 --> Store[(Read Store)]
```

### API Gateway Pattern

Use an API gateway for cross-cutting concerns such as authentication, routing, rate limiting, TLS termination, and protocol aggregation. Avoid turning the gateway into a business-logic monolith.

### Repository Pattern

Use repositories to isolate persistence operations and keep business logic independent of database APIs. Define whether repositories expose domain entities, aggregate boundaries, or specific read models.

```mermaid
flowchart LR
    Service --> Repository
    Repository --> PostgreSQL
    Repository --> Adapter[(Data Access Implementation)]
```

## Considerations

### Scalability

- Identify the primary bottleneck
- Define capacity assumptions and target load
- Separate read and write models only when justified
- Use queues or asynchronous processing for bursty or long-running work
- Scale stateful and stateless components differently
- Test failover and resource limits

Consider both horizontal and vertical scaling, including their cost, limits, and operational trade-offs.

### Performance

- Define measurable latency and throughput targets
- Optimize only after profiling or load evidence
- Use indexes and caching intentionally
- Minimize round trips and payload sizes
- Apply pagination and bounded queries
- Use connection pools and timeouts
- Prevent backpressure and retry amplification

### Security

Address OWASP Top 10 and applicable threat classes:

- Broken access control
- Cryptographic failures
- Injection
- Insecure design
- Security misconfiguration
- Vulnerable components
- Authentication failures
- Integrity failures
- Security logging failures
- Server-side request forgery

Apply threat modeling, least privilege, secure configuration, input validation, output encoding, encryption, secret management, dependency scanning, and audit logging.

### Maintainability

- Prefer understandable boundaries over speculative abstraction
- Keep modules focused and dependencies explicit
- Document operational and domain constraints
- Automate configuration and migrations
- Use conventions and standard libraries
- Include architecture and runbook documentation

### Cost Efficiency

- Match infrastructure to measured demand
- Prefer managed services only when operating benefits justify cost
- Use autoscaling and budgets
- Avoid redundant environments and idle capacity
- Track data volume, transfer, compute, and retention costs
- Include support and operational labor in estimates

### Technology Maturity

Assess:

- Community and vendor support
- Security update history
- Licensing
- Skill availability
- Compatibility
- Migration and lock-in risk
- Production evidence and operational tooling

## Deliverables

### Architecture Diagrams

Use Mermaid for:

- System context and component diagrams
- Sequence diagrams
- Entity relationship diagrams
- Deployment diagrams
- Data flows

Example system context:

```mermaid
flowchart LR
    User --> Frontend
    Frontend --> API
    API --> PostgreSQL
    API --> External[External Service]
```

### Component Specifications

For each component document:

- Responsibility
- Inputs and outputs
- Interfaces
- Data ownership
- Dependencies
- Scaling behavior
- Failure behavior
- Security controls
- Related requirements

### API Contracts

Document methods, paths, authentication, schemas, status codes, validation rules, idempotency, pagination, versioning, and errors.

### Database Schemas

Document entities, fields, constraints, relationships, keys, indexes, migrations, retention, and representative access patterns.

### Deployment Diagrams

Document environments, nodes, network boundaries, load balancing, storage, secrets, observability, backup, and recovery.

### Architecture Decision Records

Use the following structure:

```markdown
### ADR-001: <Decision Title>

- Status: Proposed / Accepted / Superseded
- Context: ...
- Decision: ...
- Rationale: ...
- Alternatives considered: ...
- Consequences: ...
- Requirements addressed: ...
- Revisit triggers: ...
```

An ADR should explain why the decision is appropriate now and what evidence or change would justify revisiting it.
