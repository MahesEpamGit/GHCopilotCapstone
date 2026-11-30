# Requirements Extraction Skill

## Purpose

Extract clear, complete, testable, and traceable requirements from user stories, feature descriptions, JIRA items, Confluence pages, conversations, and other business source material.

## Capabilities

- Identify and classify functional requirements
- Extract measurable non-functional requirements
- Define observable acceptance criteria
- Ask focused clarifying questions
- Simulate reasonable context assumptions only when stakeholder answers are unavailable
- Identify happy paths, failure paths, boundaries, and edge cases
- Document assumptions, constraints, dependencies, and unresolved decisions
- Determine explicit and implicit out-of-scope items
- Prioritize requirements using MoSCoW
- Create end-to-end requirements traceability

## Techniques

### 1. 5W1H Analysis

Analyze each story using:

- **Who:** Users, administrators, external services, and other actors
- **What:** User-visible behavior and system responsibilities
- **When:** Triggers, schedules, sessions, and timing conditions
- **Where:** Channels, regions, environments, devices, and system boundaries
- **Why:** Business objective, user value, and intended outcome
- **How:** Supported workflows, integrations, rules, and success measures

Record gaps when the source does not establish an answer.

### 2. User Story Decomposition

Break the story into:

- Actor goals and personas
- Preconditions and postconditions
- Main and alternative flows
- Validation rules and business rules
- Data inputs and outputs
- Permissions and role restrictions
- External integrations
- Exception and recovery behavior

Convert related behavior into independently verifiable requirement statements.

### 3. Acceptance Criteria Definition

Express acceptance criteria using Given-When-Then when this format improves clarity:

- **Given:** Initial state or precondition
- **When:** User or system action
- **Then:** Observable and testable result

Use precise values, states, timing, permissions, and error outcomes rather than subjective language.

### 4. Requirements Prioritization

Classify requirements using MoSCoW:

- **Must:** Required for a viable release
- **Should:** Important but potentially deferrable
- **Could:** Desirable enhancement
- **Won't:** Explicitly excluded or deferred for the stated scope

Preserve source priority and surface conflicts between MoSCoW priority and technical or compliance dependencies.

### 5. Edge Case Identification

Consider, as applicable:

- Missing, malformed, duplicate, expired, or conflicting data
- Unauthorized, deactivated, or unauthenticated users
- Boundary values and oversized inputs
- Partial failures and external-service outages
- Empty states and first-use workflows
- Concurrency and duplicate submissions
- Time zones, daylight-saving changes, and timeouts
- Pagination, sorting, filtering, and large result sets
- Rate limiting, retries, idempotency, and recovery
- Accessibility and assistive-technology use

### 6. Dependency Mapping

Identify:

- Internal system dependencies
- External APIs and third-party services
- Data stores and data owners
- Identity and authorization providers
- Configuration and feature flags
- Infrastructure and deployment dependencies
- Regulatory, contractual, or organizational constraints

Map each dependency to affected requirements and assess what happens when it is unavailable.

## Requirements Writing Rules

### Functional Requirements

Number functional requirements as `FR-1`, `FR-2`, and so on.

Use a consistent pattern:

`The [system/actor] shall [observable behavior] [under condition] [producing result].`

Do not combine unrelated behaviors in a single requirement.

### Non-Functional Requirements

Number non-functional requirements as `NFR-1`, `NFR-2`, and so on.

Where possible, include measurable targets:

- Response time and throughput
- Availability and recovery objectives
- Maximum error rates
- Capacity and concurrency
- Security controls
- Accessibility conformance
- Retention and recovery limits

Avoid vague targets such as "fast," "secure," or "highly available" unless context provides a defensible threshold.

### Acceptance Criteria

Number acceptance criteria as `AC-1`, `AC-2`, and so on.

Each criterion should:

- Test one behavior or condition
- Have deterministic expected results
- Link to one or more requirement IDs
- Include relevant permissions and states
- Define error outcomes and boundary conditions

## Clarifying Questions

Ask 5-10 questions only when they materially affect scope, behavior, security, data, or delivery. Cover applicable areas such as:

- Authentication and authorization
- Data sources, ownership, retention, and privacy
- Performance, scale, and availability
- Security and audit expectations
- Integration behavior and failure handling
- UX, accessibility, and compatibility
- Validation, concurrency, and edge cases

Present simulated answers as assumptions rather than confirmed facts when stakeholder input is unavailable.

## Output Format

### Requirements Document Structure

- Summary
- Clarifying Questions and Answers
- Functional Requirements
- Non-Functional Requirements
- Acceptance Criteria
- Assumptions
- Out of Scope
- Requirements Traceability Matrix

### Functional and Non-Functional Table

| ID | Requirement | Priority | Source/Notes |
|---|---|---|---|
| FR-1 | The system shall ... | Must | User story step 1 |
| NFR-1 | The system shall complete 95% of ... within ... seconds under ... load. | Must | Non-functional context |

### Acceptance Criteria Table

| ID | Linked Requirement | Scenario | Given | When | Then |
|---|---|---|---|---|---|
| AC-1 | FR-1 | Valid request | ... | ... | ... |

### Requirements Traceability Matrix

| Requirement ID | User-Story Goal/Rule | Acceptance Criteria | Test Case | Status |
|---|---|---|---|---|
| FR-1 | ... | AC-1 | TBD | Proposed |

## Best Practices

- Make requirements specific, measurable, achievable, relevant, and time-bound (SMART)
- Use consistent, domain-specific terminology
- Avoid ambiguous modal terms and subjective adjectives
- Define each acronym and external term
- Link requirements to story goals, rules, or source passages
- Separate facts, assumptions, and stakeholder decisions
- Preserve the source's level of certainty
- Consider security, privacy, performance, usability, accessibility, and reliability
- Keep requirements implementation-independent unless a constraint is explicitly required
- Mark unresolved questions and their delivery impact
- Include negative requirements and error behavior where they affect safety or correctness
- Review each requirement for testability and independent implementation
