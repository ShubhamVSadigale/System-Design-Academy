// ==========================================================================
// System Design Academy — Complete 12-Module Curriculum Registry
// Honest status tracking: only fully authored chapters are marked 'ready'.
// ==========================================================================

export const CURRICULUM = [
  {
    id: 'fundamentals',
    phase: 1,
    buildPhase: 2,
    title: 'Fundamentals',
    fullTitle: 'System Design Fundamentals',
    description: 'Core engineering vocabulary, quality attributes, scaling models, architectural styles, and how requests flow over the network.',
    chapters: [
      { id: 'fundamentals/what-is-system-design', title: 'What is System Design?', file: 'pages/fundamentals/what-is-system-design.html', status: 'ready', level: 'Beginner', readTime: '12 min', summary: 'How software architecture turns business goals into reliable, scalable, maintainable systems.' },
      { id: 'fundamentals/why-system-design', title: 'Why Do We Need System Design?', file: 'pages/fundamentals/why-system-design.html', status: 'ready', level: 'Beginner', readTime: '11 min', summary: 'The hidden cost of skipping design: outages, runaway cloud bills, rewrites, and hiring bottlenecks.' },
      { id: 'fundamentals/dev-vs-design', title: 'Software Development vs Software Design', file: 'pages/fundamentals/dev-vs-design.html', status: 'ready', level: 'Beginner', readTime: '10 min', summary: 'Comparing writing working code today versus shaping systems that evolve safely over years.' },
      { id: 'fundamentals/lld-vs-hld', title: 'LLD vs HLD', file: 'pages/fundamentals/lld-vs-hld.html', status: 'ready', level: 'Beginner', readTime: '12 min', summary: 'Blueprints vs wiring: zooming smoothly between distributed systems architecture and Java classes.' },
      { id: 'fundamentals/functional-requirements', title: 'Functional Requirements', file: 'pages/fundamentals/functional-requirements.html', status: 'ready', level: 'Beginner', readTime: '11 min', summary: 'Defining what a system must do, writing crisp use cases, scoping MVPs, and asking clarifying questions.' },
      { id: 'fundamentals/non-functional-requirements', title: 'Non-Functional Requirements', file: 'pages/fundamentals/non-functional-requirements.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '13 min', summary: 'Quality attributes that actually dictate your architecture: scale, latency, durability, security, and cost.' },
      { id: 'fundamentals/scalability', title: 'Scalability', file: 'pages/fundamentals/scalability.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '14 min', summary: 'Handling 10× and 100× growth in users, data, and traffic without redesigning the system from scratch.' },
      { id: 'fundamentals/availability', title: 'Availability & SLAs', file: 'pages/fundamentals/availability.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'The Nines (99.9%–99.999%), downtime math, series vs parallel failure, SLI/SLO/SLA, and error budgets.' },
      { id: 'fundamentals/reliability', title: 'Reliability', file: 'pages/fundamentals/reliability.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Probability of operating correctly under faults — MTBF, MTTR, redundancy, and why available ≠ reliable.' },
      { id: 'fundamentals/maintainability', title: 'Maintainability', file: 'pages/fundamentals/maintainability.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Operability, simplicity, and evolvability so teams ship confidently years after launch.' },
      { id: 'fundamentals/performance', title: 'Performance', file: 'pages/fundamentals/performance.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'Profiling bottlenecks, response time budgets, CPU/memory/I/O limits, and why performance ≠ scalability.' },
      { id: 'fundamentals/latency', title: 'Latency & Percentiles', file: 'pages/fundamentals/latency.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Why averages lie, P50/P95/P99 tail latency, latency numbers every engineer should know, and amplification.' },
      { id: 'fundamentals/throughput', title: 'Throughput', file: 'pages/fundamentals/throughput.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'RPS/QPS/TPS, Little’s Law (L = λW), bandwidth limits, and saturation cliffs.' },
      { id: 'fundamentals/latency-vs-throughput', title: 'Latency vs Throughput', file: 'pages/fundamentals/latency-vs-throughput.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'The highway analogy, batching trade-offs, and optimizing for the metric your users actually feel.' },
      { id: 'fundamentals/horizontal-scaling', title: 'Horizontal Scaling', file: 'pages/fundamentals/horizontal-scaling.html', status: 'ready', level: 'Beginner → Advanced', readTime: '16 min', summary: 'Scale-out architecture plus complete interactive evolution from 1 server to 1,000,000+ users.' },
      { id: 'fundamentals/vertical-scaling', title: 'Vertical Scaling', file: 'pages/fundamentals/vertical-scaling.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '12 min', summary: 'Scale-up hardware limits, when bigger machines beat distributed clusters, and migration triggers.' },
      { id: 'fundamentals/stateless-vs-stateful', title: 'Stateless vs Stateful Applications', file: 'pages/fundamentals/stateless-vs-stateful.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Animated session trap, Redis externalization, JWT trade-offs, and stateful databases/WebSockets.' },
      { id: 'fundamentals/monolithic-architecture', title: 'Monolithic Architecture', file: 'pages/fundamentals/monolithic-architecture.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '13 min', summary: 'Why monoliths are underrated for early teams, deployment anatomy, strengths, and scaling ceilings.' },
      { id: 'fundamentals/modular-monolith', title: 'Modular Monolith', file: 'pages/fundamentals/modular-monolith.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'The pragmatic sweet spot: strict internal module boundaries with single-process simplicity in Spring Boot.' },
      { id: 'fundamentals/microservices-architecture', title: 'Microservices Architecture', file: 'pages/fundamentals/microservices-architecture.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '15 min', summary: 'Independent deployment, team autonomy, distributed-system tax, and knowing when NOT to split.' },
      { id: 'fundamentals/client-server-architecture', title: 'Client-Server Architecture', file: 'pages/fundamentals/client-server-architecture.html', status: 'ready', level: 'Beginner', readTime: '12 min', summary: '2-tier vs 3-tier vs N-tier, thin vs thick clients, REST/HTTP contracts, and trust boundaries.' },
      { id: 'fundamentals/request-response-lifecycle', title: 'Request-Response Lifecycle', file: 'pages/fundamentals/request-response-lifecycle.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '15 min', summary: 'Animated hop-by-hop trace from browser URL bar through DNS, TCP, TLS, LB, Spring Boot, Redis & MySQL.' },
      { id: 'fundamentals/sync-vs-async', title: 'Synchronous vs Asynchronous Communication', file: 'pages/fundamentals/sync-vs-async.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Animated thread blocking vs message queue decoupling, temporal coupling, retries, and backpressure.' },
      { id: 'fundamentals/cap-theorem-intro', title: 'CAP Theorem Introduction', file: 'pages/fundamentals/cap-theorem-intro.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Beginner-friendly primer on Consistency, Availability, Partition Tolerance, CP vs AP, and banking vs social feeds.' },
      { id: 'fundamentals/single-point-of-failure', title: 'Single Point of Failure (SPOF)', file: 'pages/fundamentals/single-point-of-failure.html', status: 'ready', level: 'Beginner → Advanced', readTime: '14 min', summary: 'Auditing every architecture tier for hidden SPOFs, eliminating them systematically, and redundancy trade-offs.' }
    ]
  },
  {
    id: 'oop',
    phase: 2,
    buildPhase: 2,
    title: 'OOP',
    fullTitle: 'Object-Oriented Programming (Java)',
    description: 'Deep Java-grounded mastery of object modeling, relationships, coupling, cohesion, and composition over inheritance.',
    chapters: [
      { id: 'oop/classes-and-objects', title: 'Classes and Objects', file: 'pages/oop/classes-and-objects.html', status: 'ready', level: 'Beginner', readTime: '14 min', summary: 'Blueprints vs heap instances, JVM memory model (stack vs heap), identity vs equality, and collaborating objects animation.' },
      { id: 'oop/constructors', title: 'Constructors', file: 'pages/oop/constructors.html', status: 'ready', level: 'Beginner', readTime: '12 min', summary: 'Default, parameterized, copy constructors, constructor chaining with this()/super(), invariants, and static factories.' },
      { id: 'oop/encapsulation', title: 'Encapsulation', file: 'pages/oop/encapsulation.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '13 min', summary: 'Information hiding, private state behind invariant-enforcing methods, defensive copies, and interactive gatekeeper animation.' },
      { id: 'oop/abstraction', title: 'Abstraction', file: 'pages/oop/abstraction.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '12 min', summary: 'Modeling essential behavior while hiding messy mechanics — and the exact difference from Encapsulation.' },
      { id: 'oop/inheritance', title: 'Inheritance', file: 'pages/oop/inheritance.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '14 min', summary: 'IS-A hierarchies, super(), method lookup chain animation, fragile base class problem, and single inheritance in Java.' },
      { id: 'oop/polymorphism', title: 'Polymorphism', file: 'pages/oop/polymorphism.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Compile-time vs runtime dynamic dispatch, vtable intuition, animated PaymentMethod switching, and eliminating if/else chains.' },
      { id: 'oop/method-overloading', title: 'Method Overloading', file: 'pages/oop/method-overloading.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '11 min', summary: 'Compile-time signature resolution, promotion/autoboxing traps, varargs ambiguity, and overloading vs overriding table.' },
      { id: 'oop/method-overriding', title: 'Method Overriding', file: 'pages/oop/method-overriding.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: '@Override safety, covariant return types, checked exceptions, static hiding trap, and overloading vs overriding.' },
      { id: 'oop/interfaces', title: 'Interfaces', file: 'pages/oop/interfaces.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'Pure capability contracts, Java 8+ default/static/private methods, multiple implementation, and diamond conflict resolution.' },
      { id: 'oop/abstract-classes', title: 'Abstract Classes', file: 'pages/oop/abstract-classes.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'Partial implementations sharing state and template workflows — plus complete Interface vs Abstract Class comparison.' },
      { id: 'oop/association', title: 'Association', file: 'pages/oop/association.html', status: 'ready', level: 'Intermediate', readTime: '11 min', summary: 'Independent objects collaborating via references (1:1, 1:N, M:N), multiplicity, and UML arrows.' },
      { id: 'oop/aggregation', title: 'Aggregation', file: 'pages/oop/aggregation.html', status: 'ready', level: 'Intermediate', readTime: '11 min', summary: 'Weak HAS-A whole-part relationships where parts survive container deletion (hollow diamond UML).' },
      { id: 'oop/composition', title: 'Composition', file: 'pages/oop/composition.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'Strong lifecycle ownership (filled diamond UML), LEGO-block animation, and preventing leaked mutable references.' },
      { id: 'oop/dependency', title: 'Dependency', file: 'pages/oop/dependency.html', status: 'ready', level: 'Intermediate', readTime: '11 min', summary: 'Temporary USES-A relationships (method parameters, return types, locals) and dashed UML arrows.' },
      { id: 'oop/coupling', title: 'Coupling', file: 'pages/oop/coupling.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '14 min', summary: 'Tight vs loose coupling animation, types of coupling, blast radius, and decoupling via interfaces & DI.' },
      { id: 'oop/cohesion', title: 'Cohesion', file: 'pages/oop/cohesion.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '12 min', summary: 'Low vs high cohesion, how god classes emerge, and pairing high cohesion with low coupling.' },
      { id: 'oop/composition-vs-inheritance', title: 'Composition vs Inheritance', file: 'pages/oop/composition-vs-inheritance.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '15 min', summary: 'Why Effective Java favors composition: subclass explosion math, fragile base classes, and clean delegation refactors.' }
    ]
  },
  {
    id: 'solid',
    phase: 3,
    buildPhase: 2,
    title: 'SOLID',
    fullTitle: 'SOLID Principles & Payment Mini-Project',
    description: 'Before/after Java & Spring Boot refactorings for all 5 SOLID principles, synthesis walkthrough, and a complete Payment Processing mini-project.',
    chapters: [
      { id: 'solid/srp', title: 'Single Responsibility Principle (SRP)', file: 'pages/solid/srp.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'One reason to change, animated god-class split, PaymentService refactoring, UML, Spring Boot services & interview Q&A.' },
      { id: 'solid/ocp', title: 'Open/Closed Principle (OCP)', file: 'pages/solid/ocp.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'Open for extension, closed for modification: adding Crypto without editing core logic, Strategy map & Spring auto-discovery.' },
      { id: 'solid/lsp', title: 'Liskov Substitution Principle (LSP)', file: 'pages/solid/lsp.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '16 min', summary: 'Behavioral subtyping, valid vs invalid substitution animation, GiftVoucher/Square traps, and honest contracts.' },
      { id: 'solid/isp', title: 'Interface Segregation Principle (ISP)', file: 'pages/solid/isp.html', status: 'ready', level: 'Intermediate', readTime: '15 min', summary: 'Splitting fat interfaces into lean role contracts (Chargeable, Refundable, RecurringBillable) with interactive animation.' },
      { id: 'solid/dip', title: 'Dependency Inversion Principle (DIP)', file: 'pages/solid/dip.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '16 min', summary: 'Inverting source dependencies via abstractions, constructor injection animation, IoC containers & Spring Boot testing.' },
      { id: 'solid/solid-together', title: 'How All 5 SOLID Principles Work Together', file: 'pages/solid/solid-together.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '18 min', summary: 'End-to-end synthesis showing SRP, OCP, LSP, ISP & DIP reinforcing each other in a production Payment Processing platform.' },
      { id: 'solid/payment-processing-project', title: 'Mini-Project: Java Payment Processing System', file: 'pages/solid/payment-processing-project.html', status: 'ready', level: 'Hands-On Project', readTime: '28 min', summary: 'Complete runnable Java Payment Processing System uniting OOP, SOLID & Strategy Pattern: requirements, UML, full code, output, tests & upgrades.' }
    ]
  },
  {
    id: 'lld',
    phase: 4,
    buildPhase: 3,
    title: 'LLD Fundamentals',
    fullTitle: 'Low-Level Design Fundamentals & Process',
    description: '20 core LLD design chapters from requirements and entities to extensibility, plus the interactive 15-step LLD interview workflow.',
    chapters: [
      { id: 'lld/what-is-lld', title: 'What is Low-Level Design?', file: 'pages/lld/fundamentals/what-is-lld.html', status: 'ready', level: 'Beginner', readTime: '12 min', summary: 'Translating architectural boxes into clean, extensible, thread-safe Java classes and contracts.' },
      { id: 'lld/lld-vs-hld', title: 'LLD vs HLD (Design Lens)', file: 'pages/lld/fundamentals/lld-vs-hld.html', status: 'ready', level: 'Beginner', readTime: '11 min', summary: 'Exact interview expectations, artifacts, and how LLD decisions affect HLD scale.' },
      { id: 'lld/when-lld-required', title: 'When is LLD Required?', file: 'pages/lld/fundamentals/when-lld-required.html', status: 'ready', level: 'Beginner', readTime: '10 min', summary: 'Balancing YAGNI against real complexity across MVPs, libraries, domains, and machine-coding rounds.' },
      { id: 'lld/requirements-gathering', title: 'Requirements Gathering for LLD', file: 'pages/lld/fundamentals/requirements-gathering.html', status: 'ready', level: 'Beginner', readTime: '12 min', summary: 'Asking crisp clarifying questions, bounding scope, and uncovering hidden rules in 5 minutes.' },
      { id: 'lld/functional-non-functional', title: 'Functional & Non-Functional Requirements', file: 'pages/lld/fundamentals/functional-non-functional.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '12 min', summary: 'LLD-specific NFRs: concurrency, thread safety, extensibility, testability, and latency budgets.' },
      { id: 'lld/entities-responsibilities', title: 'Identifying Entities & Responsibilities', file: 'pages/lld/fundamentals/entities-responsibilities.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '13 min', summary: 'Noun/verb analysis, CRC cards, separating data holders from orchestrators and policies.' },
      { id: 'lld/classes-objects-lld', title: 'Identifying Classes & Objects', file: 'pages/lld/fundamentals/classes-objects-lld.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '13 min', summary: 'Modeling domain objects, value objects, services, repositories, and object lifecycles in Java 17.' },
      { id: 'lld/attributes-methods', title: 'Defining Attributes & Methods', file: 'pages/lld/fundamentals/attributes-methods.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Rich domain models vs anemic models, immutability, tell-don’t-ask, and clean method signatures.' },
      { id: 'lld/class-relationships', title: 'Class Relationships Overview', file: 'pages/lld/fundamentals/class-relationships.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Interactive Relationship Explorer mapping UML notation to Java code and coupling strength.' },
      { id: 'lld/association-lld', title: 'Association in LLD', file: 'pages/lld/fundamentals/association-lld.html', status: 'ready', level: 'Intermediate', readTime: '11 min', summary: 'Multiplicity, directionality, and association classes in real LLD domains (Booking, Enrollment).' },
      { id: 'lld/aggregation-lld', title: 'Aggregation in LLD', file: 'pages/lld/fundamentals/aggregation-lld.html', status: 'ready', level: 'Intermediate', readTime: '11 min', summary: 'Modeling shared, independently surviving collections across LLD systems.' },
      { id: 'lld/composition-lld', title: 'Composition in LLD', file: 'pages/lld/fundamentals/composition-lld.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Strong lifecycle ownership, invariant protection, and cascade deletion in domain aggregates.' },
      { id: 'lld/inheritance-lld', title: 'Inheritance in LLD', file: 'pages/lld/fundamentals/inheritance-lld.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'When hierarchies help (sealed Java 17 ADTs, skeletal bases) and when they trap LLD solutions.' },
      { id: 'lld/dependency-lld', title: 'Dependency in LLD', file: 'pages/lld/fundamentals/dependency-lld.html', status: 'ready', level: 'Intermediate', readTime: '11 min', summary: 'Keeping transient method-level dependencies clean and acyclic in layered Java designs.' },
      { id: 'lld/coupling-cohesion-lld', title: 'Coupling & Cohesion in LLD', file: 'pages/lld/fundamentals/coupling-cohesion-lld.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'Practical refactorings turning tangled god classes into cohesive, loosely coupled packages.' },
      { id: 'lld/encapsulation-abstraction-lld', title: 'Encapsulation & Abstraction in LLD', file: 'pages/lld/fundamentals/encapsulation-abstraction-lld.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Hiding volatile mechanics (pricing, locking, gateways) behind stable domain abstractions.' },
      { id: 'lld/interfaces-vs-abstract-lld', title: 'Interfaces vs Abstract Classes in LLD', file: 'pages/lld/fundamentals/interfaces-vs-abstract-lld.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Choosing capability contracts vs shared Template Method bases in real interview systems.' },
      { id: 'lld/composition-vs-inheritance-lld', title: 'Composition vs Inheritance in LLD', file: 'pages/lld/fundamentals/composition-vs-inheritance-lld.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '14 min', summary: 'Animated explosion vs delegation comparison applied to Parking Lot, Pricing & Notifications.' },
      { id: 'lld/extensible-systems', title: 'Designing Extensible Systems', file: 'pages/lld/fundamentals/extensible-systems.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '14 min', summary: 'Seam identification, Strategy/Factory registries, feature flags, and evolving APIs without rewrites.' },
      { id: 'lld/uml-importance', title: 'UML Diagrams & Their Importance', file: 'pages/lld/fundamentals/uml-importance.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '12 min', summary: 'Why lightweight UML accelerates design reviews, interviews, and catching coupling before coding.' },
      { id: 'lld/15-step-lld-process', title: '15-Step LLD Design Process (Workspace)', file: 'pages/lld/process/15-step-lld-process.html', status: 'ready', level: 'Core Playbook', readTime: '22 min', summary: 'Interactive 15-step interview workspace with Parking Lot running example from prompt to trade-offs.' }
    ]
  },
  {
    id: 'uml',
    phase: 5,
    buildPhase: 3,
    title: 'UML Diagrams',
    fullTitle: 'UML Diagrams — Complete Visual Module',
    description: 'Interactive guides to all 7 UML diagram types: notation, symbols, realistic examples, animations, and reading walkthroughs.',
    chapters: [
      { id: 'uml/class-diagrams', title: 'UML Class Diagrams', file: 'pages/lld/uml/class-diagrams.html', status: 'ready', level: 'Beginner → Advanced', readTime: '15 min', summary: 'Visibility, stereotypes, multiplicity, all 6 arrows, and interactive clickable Class Inspector.' },
      { id: 'uml/object-diagrams', title: 'UML Object Diagrams', file: 'pages/lld/uml/object-diagrams.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Runtime heap snapshots, instance links, and Stack/Heap object lifecycle animation.' },
      { id: 'uml/sequence-diagrams', title: 'UML Sequence Diagrams', file: 'pages/lld/uml/sequence-diagrams.html', status: 'ready', level: 'Intermediate', readTime: '14 min', summary: 'Lifelines, activation bars, sync/async/return arrows, alt/opt/loop frames + animated execution!' },
      { id: 'uml/activity-diagrams', title: 'UML Activity Diagrams', file: 'pages/lld/uml/activity-diagrams.html', status: 'ready', level: 'Intermediate', readTime: '12 min', summary: 'Workflow control flow, decision diamonds, fork/join concurrency bars, and swimlanes.' },
      { id: 'uml/state-diagrams', title: 'UML State Diagrams', file: 'pages/lld/uml/state-diagrams.html', status: 'ready', level: 'Intermediate', readTime: '13 min', summary: 'States, events, guards, entry/exit actions, and order/vending/ride finite state machines.' },
      { id: 'uml/use-case-diagrams', title: 'UML Use-Case Diagrams', file: 'pages/lld/uml/use-case-diagrams.html', status: 'ready', level: 'Beginner', readTime: '11 min', summary: 'Actors, system boundaries, «include» vs «extend» relationships, and scoping interviews.' },
      { id: 'uml/component-diagrams', title: 'UML Component Diagrams', file: 'pages/lld/uml/component-diagrams.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '12 min', summary: 'Provided/required lollipop interfaces, deployable Spring Boot modules, and clean boundaries.' }
    ]
  },
  {
    id: 'lld-cases',
    phase: 6,
    buildPhase: 3,
    title: 'LLD Case Studies',
    fullTitle: '20 Complete Java 17 LLD Case Studies',
    description: 'End-to-end 16-section LLD chapters (A–P) from Beginner to Advanced with interactive UML inspectors, simulations, and Java 17 code.',
    chapters: [
      { id: 'lld-cases/parking-lot', title: 'Beginner: Parking Lot', file: 'pages/lld/case-studies/parking-lot.html', status: 'ready', level: 'Beginner', readTime: '28 min', summary: 'Multi-floor lot, vehicle/spot compatibility, gates, tickets, dynamic pricing, concurrent entry + live simulator.' },
      { id: 'lld-cases/library-management', title: 'Beginner: Library Management System', file: 'pages/lld/case-studies/library-management.html', status: 'ready', level: 'Beginner', readTime: '25 min', summary: 'Books/copies, member lending limits, reservations, overdue fines, search indexing & clean Java 17.' },
      { id: 'lld-cases/vending-machine', title: 'Beginner: Vending Machine', file: 'pages/lld/case-studies/vending-machine.html', status: 'ready', level: 'Beginner', readTime: '24 min', summary: 'Full State Pattern FSM, inventory/coin change management, invalid transition guards + live simulator.' },
      { id: 'lld-cases/atm', title: 'Beginner: ATM Machine', file: 'pages/lld/case-studies/atm.html', status: 'ready', level: 'Beginner', readTime: '24 min', summary: 'State Pattern + Chain of Responsibility cash dispenser, PIN auth, transactions & rollback safety.' },
      { id: 'lld-cases/tic-tac-toe', title: 'Beginner: Tic-Tac-Toe', file: 'pages/lld/case-studies/tic-tac-toe.html', status: 'ready', level: 'Beginner', readTime: '22 min', summary: 'Extensible N×N board, O(1) win detection, pluggable AI/Human players, undo & clean game loop.' },
      { id: 'lld-cases/elevator-system', title: 'Intermediate: Elevator System', file: 'pages/lld/case-studies/elevator-system.html', status: 'ready', level: 'Intermediate', readTime: '28 min', summary: 'Multi-elevator dispatcher, LOOK vs Nearest scheduling, directions, maintenance state + live simulator.' },
      { id: 'lld-cases/movie-ticket-booking', title: 'Intermediate: Movie Ticket Booking', file: 'pages/lld/case-studies/movie-ticket-booking.html', status: 'ready', level: 'Intermediate', readTime: '28 min', summary: 'Theatres, screens, showtimes, TTL seat locking, double-booking guard, booking FSM + live simulator.' },
      { id: 'lld-cases/hotel-booking', title: 'Intermediate: Hotel Booking System', status: 'planned' },
      { id: 'lld-cases/food-ordering', title: 'Intermediate: Food Ordering System', status: 'planned' },
      { id: 'lld-cases/splitwise', title: 'Intermediate: Splitwise / Expense Sharing', status: 'planned' },
      { id: 'lld-cases/notification-service', title: 'Intermediate: Notification Service', file: 'pages/lld/case-studies/notification-service.html', status: 'ready', level: 'Intermediate', readTime: '26 min', summary: 'Email/SMS/Push channels, multi-provider failover, templates, preferences, retries + live simulator.' },
      { id: 'lld-cases/logging-framework', title: 'Intermediate: Logging Framework', file: 'pages/lld/case-studies/logging-framework.html', status: 'ready', level: 'Intermediate', readTime: '25 min', summary: 'Log levels, Chain of Responsibility appenders (Console/File/Async), formatters & thread-safe ring buffer.' },
      { id: 'lld-cases/rate-limiter', title: 'Intermediate: Rate Limiter', status: 'planned' },
      { id: 'lld-cases/cache-implementation', title: 'Intermediate: Cache Implementation (LRU/LFU)', status: 'planned' },
      { id: 'lld-cases/ride-booking', title: 'Advanced: Ride Booking System (Uber-like)', status: 'planned' },
      { id: 'lld-cases/chess-game', title: 'Advanced: Chess Game', status: 'planned' },
      { id: 'lld-cases/online-shopping', title: 'Advanced: Online Shopping / E-commerce', status: 'planned' },
      { id: 'lld-cases/payment-processing', title: 'Advanced: Payment Processing System', status: 'planned' },
      { id: 'lld-cases/meeting-room-booking', title: 'Advanced: Meeting Room Booking System', status: 'planned' },
      { id: 'lld-cases/airline-reservation', title: 'Advanced: Airline Reservation System', status: 'planned' }
    ]
  },
  {
    id: 'design-patterns',
    phase: 5,
    buildPhase: 4,
    title: 'Design Patterns',
    fullTitle: 'Gang of Four Design Patterns (All 23 + Projects)',
    description: 'Intro, all 23 GoF patterns in Java 17 with UML & animations, 16 comparisons, Java/Spring usage, interactive explorer, exercises & 5 practical projects.',
    chapters: [
      { id: 'design-patterns/intro', title: 'Introduction to Design Patterns', file: 'pages/design-patterns/intro.html', status: 'ready', level: 'Beginner', readTime: '18 min', summary: 'GoF history, patterns vs algorithms/architecture/SOLID, overengineering guards & how to choose patterns.' },
      { id: 'design-patterns/explorer', title: 'Interactive Design Pattern Explorer', file: 'pages/design-patterns/explorer.html', status: 'ready', level: 'Interactive Tool', readTime: '10 min', summary: 'Browse, filter, search & compare all 23 GoF patterns with relationship mapping and direct lesson links.' },
      { id: 'design-patterns/singleton', title: 'Creational: Singleton', file: 'pages/design-patterns/singleton.html', status: 'ready', level: 'Beginner → Advanced', readTime: '18 min', summary: 'Eager, lazy, thread-safe DCL, enum singleton, reflection/serialization defenses & DI trade-offs.' },
      { id: 'design-patterns/factory-method', title: 'Creational: Factory Method', file: 'pages/design-patterns/factory-method.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '16 min', summary: 'Simple Factory vs Factory Method, Creator/Product roles, OCP & deferred subclass instantiation.' },
      { id: 'design-patterns/abstract-factory', title: 'Creational: Abstract Factory', file: 'pages/design-patterns/abstract-factory.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'Cohesive product families, regional Stripe/Razorpay factories & comparison with Factory Method.' },
      { id: 'design-patterns/builder', title: 'Creational: Builder', file: 'pages/design-patterns/builder.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '16 min', summary: 'Telescoping constructors, fluent immutable Java 17 builders, invariant validation & Builder vs Factory.' },
      { id: 'design-patterns/prototype', title: 'Creational: Prototype', file: 'pages/design-patterns/prototype.html', status: 'ready', level: 'Intermediate', readTime: '15 min', summary: 'Object cloning, shallow vs deep copy, Cloneable pitfalls & prototype registry.' },
      { id: 'design-patterns/adapter', title: 'Structural: Adapter', file: 'pages/design-patterns/adapter.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '16 min', summary: 'Object vs class adapters, third-party SDK & legacy XML system integration in Java 17.' },
      { id: 'design-patterns/bridge', title: 'Structural: Bridge', file: 'pages/design-patterns/bridge.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '16 min', summary: 'Decoupling two independent axes of change upfront & Bridge vs Adapter comparison.' },
      { id: 'design-patterns/composite', title: 'Structural: Composite', file: 'pages/design-patterns/composite.html', status: 'ready', level: 'Intermediate', readTime: '15 min', summary: 'Recursive file-system tree structures treating Leaf and Composite nodes uniformly.' },
      { id: 'design-patterns/decorator', title: 'Structural: Decorator', file: 'pages/design-patterns/decorator.html', status: 'ready', level: 'Intermediate', readTime: '17 min', summary: 'Runtime wrapper composition (DataSource/Notifications/Coffee) vs static inheritance explosion.' },
      { id: 'design-patterns/facade', title: 'Structural: Facade', file: 'pages/design-patterns/facade.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '14 min', summary: 'Simplifying multi-service checkout subsystems behind clean APIs & Facade vs Adapter.' },
      { id: 'design-patterns/flyweight', title: 'Structural: Flyweight', file: 'pages/design-patterns/flyweight.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '15 min', summary: 'Intrinsic vs extrinsic state, object pooling & RAM reduction in text editors/games.' },
      { id: 'design-patterns/proxy', title: 'Structural: Proxy', file: 'pages/design-patterns/proxy.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '17 min', summary: 'Virtual, Protection, Remote & Caching proxies + Proxy vs Decorator comparison.' },
      { id: 'design-patterns/chain-of-responsibility', title: 'Behavioral: Chain of Responsibility', file: 'pages/design-patterns/chain-of-responsibility.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'Auth/validation request pipelines, handler chaining & early short-circuiting.' },
      { id: 'design-patterns/command', title: 'Behavioral: Command', file: 'pages/design-patterns/command.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'Encapsulating actions with execute()/undo()/redo(), invoker/receiver & job queues.' },
      { id: 'design-patterns/interpreter', title: 'Behavioral: Interpreter', file: 'pages/design-patterns/interpreter.html', status: 'ready', level: 'Advanced', readTime: '15 min', summary: 'Terminal & non-terminal expressions, simple rule evaluator & when to use real parsers.' },
      { id: 'design-patterns/iterator', title: 'Behavioral: Iterator', file: 'pages/design-patterns/iterator.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '14 min', summary: 'Iterable/Iterator contracts, internal vs external iteration & custom paginated traversal.' },
      { id: 'design-patterns/mediator', title: 'Behavioral: Mediator', file: 'pages/design-patterns/mediator.html', status: 'ready', level: 'Intermediate', readTime: '15 min', summary: 'Chat-room hub reducing N-to-N dependencies & Mediator vs Observer.' },
      { id: 'design-patterns/memento', title: 'Behavioral: Memento', file: 'pages/design-patterns/memento.html', status: 'ready', level: 'Intermediate', readTime: '15 min', summary: 'Originator/Memento/Caretaker opaque snapshots preserving encapsulation for undo.' },
      { id: 'design-patterns/observer', title: 'Behavioral: Observer', file: 'pages/design-patterns/observer.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '16 min', summary: 'One-to-many notifications, push vs pull models & Observer vs Pub/Sub brokers.' },
      { id: 'design-patterns/state', title: 'Behavioral: State', file: 'pages/design-patterns/state.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'Replacing giant conditionals with cohesive FSM state objects (Vending/Order).' },
      { id: 'design-patterns/strategy', title: 'Behavioral: Strategy', file: 'pages/design-patterns/strategy.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '16 min', summary: 'Swappable payment/pricing algorithms at runtime & Strategy vs inheritance.' },
      { id: 'design-patterns/template-method', title: 'Behavioral: Template Method', file: 'pages/design-patterns/template-method.html', status: 'ready', level: 'Intermediate', readTime: '15 min', summary: 'Locked algorithm skeleton with customizable steps/hooks & Template Method vs Strategy.' },
      { id: 'design-patterns/visitor', title: 'Behavioral: Visitor', file: 'pages/design-patterns/visitor.html', status: 'ready', level: 'Advanced', readTime: '17 min', summary: 'Double dispatch for adding new operations to stable trees & Element-change trade-offs.' },
      { id: 'design-patterns/comparisons', title: '16 Pattern Comparisons (Interactive)', file: 'pages/design-patterns/comparisons.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '22 min', summary: 'Side-by-side differences, Java snippets & interview scenarios for all 16 commonly confused pairs.' },
      { id: 'design-patterns/java-spring-real-world', title: 'Patterns in Java JDK & Spring Boot', file: 'pages/design-patterns/java-spring-real-world.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '20 min', summary: 'Accurate mechanisms behind Spring DI/IoC, AOP proxies, JdbcTemplate, JDK streams, Runtime, Iterator & enterprise apps.' },
      { id: 'design-patterns/interview-exercises', title: 'Question Bank & Refactoring Exercises', file: 'pages/design-patterns/interview-exercises.html', status: 'ready', level: 'Interview Prep', readTime: '24 min', summary: 'MCQ, output prediction, identify-the-pattern, scenario Q&As & reveal-on-demand Java refactoring challenges.' },
      { id: 'design-patterns/project-payment-processing', title: 'Project 1: Extensible Payment System', file: 'pages/design-patterns/projects/project-payment-processing.html', status: 'ready', level: 'Project', readTime: '24 min', summary: 'Strategy + Factory Method + Adapter + Decorator + State + Observer cooperating in Java 17.' },
      { id: 'design-patterns/project-notification-framework', title: 'Project 2: Notification Framework', file: 'pages/design-patterns/projects/project-notification-framework.html', status: 'ready', level: 'Project', readTime: '22 min', summary: 'Email/SMS/Push with Strategy, Factory, Adapter, Observer, Decorator & Chain of Responsibility.' },
      { id: 'design-patterns/project-ecommerce-order', title: 'Project 3: E-commerce Order Management', file: 'pages/design-patterns/projects/project-ecommerce-order.html', status: 'ready', level: 'Project', readTime: '24 min', summary: 'State, Strategy, Observer, Command, Factory & Chain of Responsibility across order lifecycle.' },
      { id: 'design-patterns/project-logging-framework', title: 'Project 4: Logging Framework', file: 'pages/design-patterns/projects/project-logging-framework.html', status: 'ready', level: 'Project', readTime: '20 min', summary: 'Chain of Responsibility, Strategy, Factory & Decorator for multi-sink configurable logging.' },
      { id: 'design-patterns/project-file-storage', title: 'Project 5: File Storage Integration', file: 'pages/design-patterns/projects/project-file-storage.html', status: 'ready', level: 'Project', readTime: '20 min', summary: 'Adapter, Strategy, Factory, Proxy & Decorator unifying Local, S3 & GCS storage.' }
    ]
  },
  {
    id: 'database-design',
    phase: 6,
    buildPhase: 5,
    title: 'Database Design',
    fullTitle: 'Database Design & Internals (MySQL 8+, PostgreSQL, MongoDB, Redis)',
    description: '21 deep chapters from SQL fundamentals & 40+ problems through B+Trees, InnoDB internals, ACID, isolation, replication, sharding, NoSQL, 10 case studies, 5 SQL projects & 100+ interview Q&As.',
    chapters: [
      { id: 'database-design/db-fundamentals', title: 'Database Fundamentals & Keys', file: 'pages/database-design/db-fundamentals.html', status: 'ready', level: 'Beginner', readTime: '18 min', summary: 'DB vs DBMS, RDBMS vs NoSQL, data types, PK/FK/Candidate/Composite keys, constraints & e-commerce relationships.' },
      { id: 'database-design/sql-fundamentals', title: 'SQL Fundamentals, Operators & Aggregates', file: 'pages/database-design/sql-fundamentals.html', status: 'ready', level: 'Beginner', readTime: '18 min', summary: 'DDL/DML, NULL handling, operators, COUNT/SUM/AVG/MIN/MAX, GROUP BY & WHERE vs HAVING.' },
      { id: 'database-design/sql-joins-subqueries', title: 'SQL Joins & Subqueries (Interactive)', file: 'pages/database-design/sql-joins-subqueries.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '22 min', summary: 'All 8 JOIN types with interactive JOIN Visualizer, scalar/correlated subqueries, EXISTS vs IN & JOINs.' },
      { id: 'database-design/sql-advanced', title: 'Advanced SQL: CTEs, Windows, Views & Triggers', file: 'pages/database-design/sql-advanced.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '22 min', summary: 'CTEs, recursive CTEs, ROW_NUMBER/RANK/DENSE_RANK/LEAD/LAG, CASE, UNION, Views, Procs, Triggers & Temp Tables.' },
      { id: 'database-design/sql-lab', title: 'Interactive SQL Practice Lab', file: 'pages/database-design/sql-lab.html', status: 'ready', level: 'Interactive Lab', readTime: '15 min', summary: 'Run educational SQL queries against preloaded HR & Order tables (clearly labeled simulator).' },
      { id: 'database-design/sql-interview-40', title: '40+ SQL Interview Problems & Solutions', file: 'pages/database-design/sql-interview-40.html', status: 'ready', level: 'Interview Prep', readTime: '40 min', summary: 'Nth salary, duplicates, managers, top-N per group, consecutive rows, running totals, retention & order analytics.' },
      { id: 'database-design/normalization', title: 'Normalization (1NF–5NF), BCNF & Denormalization', file: 'pages/database-design/normalization.html', status: 'ready', level: 'Intermediate', readTime: '22 min', summary: 'Anomalies, functional/partial/transitive dependencies, interactive simulator & read/write trade-offs.' },
      { id: 'database-design/er-modeling', title: 'ER Modeling & 6 Interactive ER Diagrams', file: 'pages/database-design/er-modeling.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '22 min', summary: 'Entities, cardinality, weak/associative entities + clickable ER diagrams for 6 domains.' },
      { id: 'database-design/indexing-internals', title: 'Indexing & B+ Tree Internals', file: 'pages/database-design/indexing-internals.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '26 min', summary: 'Clustered/secondary, B-Tree/B+Tree, composite/covering/hash/full-text, leftmost-prefix, EXPLAIN & animations.' },
      { id: 'database-design/query-optimization', title: 'Query Execution & Optimization', file: 'pages/database-design/query-optimization.html', status: 'ready', level: 'Advanced', readTime: '22 min', summary: 'Parse/optimize/execute pipeline, join algorithms, pushdowns, N+1, LIKE wildcards & keyset vs OFFSET pagination.' },
      { id: 'database-design/storage-engine-innodb', title: 'Storage Engines & MySQL InnoDB Internals', file: 'pages/database-design/storage-engine-innodb.html', status: 'ready', level: 'Advanced', readTime: '24 min', summary: 'Pages, Buffer Pool, Redo/Undo/Binlog, change & doublewrite buffers, WAL crash recovery & animations.' },
      { id: 'database-design/transactions-acid', title: 'Transactions & ACID (Bank Simulator)', file: 'pages/database-design/transactions-acid.html', status: 'ready', level: 'Intermediate', readTime: '18 min', summary: 'BEGIN/COMMIT/ROLLBACK/SAVEPOINT, bank transfer ACID guarantees & interactive simulator.' },
      { id: 'database-design/concurrency-isolation', title: 'Concurrency, Isolation Levels & Locking', file: 'pages/database-design/concurrency-isolation.html', status: 'ready', level: 'Advanced', readTime: '26 min', summary: 'Anomalies, ANSI levels (MySQL InnoDB vs PostgreSQL), MVCC, OCC/PCC, gap/next-key locks, deadlocks & sims.' },
      { id: 'database-design/replication-ha', title: 'Replication & High Availability', file: 'pages/database-design/replication-ha.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '22 min', summary: 'Primary-replica, sync/async/semi-sync, lag, failover, split-brain, PITR, RPO/RTO & animations.' },
      { id: 'database-design/sharding-partitioning', title: 'Partitioning & Database Sharding', file: 'pages/database-design/sharding-partitioning.html', status: 'ready', level: 'Advanced', readTime: '22 min', summary: 'Horizontal/vertical partitioning vs sharding, shard keys, hotspots, cross-shard queries & simulator.' },
      { id: 'database-design/nosql-databases', title: 'NoSQL: MongoDB, Redis, Cassandra & Graph', file: 'pages/database-design/nosql-databases.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '26 min', summary: 'SQL vs NoSQL, BSON/embed-vs-ref, Redis TTL/persistence, Cassandra LSM/tombstones & Graph DBs.' },
      { id: 'database-design/db-case-studies-1', title: 'DB Case Studies (1–5): E-com, Bank, Social, Food, Ride', file: 'pages/database-design/db-case-studies-1.html', status: 'ready', level: 'Applied Design', readTime: '32 min', summary: 'Full schemas, ER diagrams, constraints, indexes, SQL queries, scaling & trade-offs for 5 real apps.' },
      { id: 'database-design/db-case-studies-2', title: 'DB Case Studies (6–10): Library, Hospital, HR, Ticket, Chat', file: 'pages/database-design/db-case-studies-2.html', status: 'ready', level: 'Applied Design', readTime: '32 min', summary: 'Full schemas, ER diagrams, constraints, indexes, SQL queries, scaling & trade-offs for 5 more real apps.' },
      { id: 'database-design/production-engineering', title: 'Production DB Engineering & Spring Boot', file: 'pages/database-design/production-engineering.html', status: 'ready', level: 'Production', readTime: '22 min', summary: 'HikariCP sizing, Redis caching patterns, invalidation, slow query logs, Flyway/Liquibase & zero-downtime migrations.' },
      { id: 'database-design/db-projects', title: '5 Practical SQL Database Projects', file: 'pages/database-design/db-projects.html', status: 'ready', level: 'Hands-On Projects', readTime: '35 min', summary: 'Complete MySQL 8+ DDL, seed INSERTs, business queries, indexes & txns for E-com, Bank, Social, Food & Inventory.' },
      { id: 'database-design/db-interview-100', title: '100+ Database Interview Questions & Answers', file: 'pages/database-design/db-interview-100.html', status: 'ready', level: 'Interview Prep', readTime: '40 min', summary: '100+ categorized Q&As (Beginner → Advanced) across all 18 DB areas plus 8 deep scenario-based architecture questions.' }
    ]
  },
  {
    id: 'hld',
    phase: 7,
    buildPhase: 6,
    title: 'HLD',
    fullTitle: 'High-Level Design (Complete Architecture Module)',
    description: '17 deep HLD chapters: fundamentals, estimation calculator, communication, load balancing, gateway, caching, CDN, DB scaling, Kafka/RabbitMQ, microservices, resilience, rate limiting, storage, search, real-time, playground & 100+ Q&As.',
    chapters: [
      { id: 'hld/hld-intro', title: 'Introduction to High-Level Design', file: 'pages/hld/hld-intro.html', status: 'ready', level: 'Beginner', readTime: '18 min', summary: 'All 21 HLD qualities, HLD vs LLD vs architecture, turning business requirements into technical decisions.' },
      { id: 'hld/approach-estimation', title: 'HLD Approach & Capacity Estimation', file: 'pages/hld/approach-estimation.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '22 min', summary: '18-step interview workflow, back-of-the-envelope math, worked 10M-user example & live calculator.' },
      { id: 'hld/client-server-communication', title: 'Client-Server & Communication Models', file: 'pages/hld/client-server-communication.html', status: 'ready', level: 'Beginner → Intermediate', readTime: '20 min', summary: '2/3/N-tier, monolith vs micro, sync/async, polling/SSE/WS, REST/gRPC/GraphQL & 3-tier animation.' },
      {
        id: 'hld/load-balancing',
        title: 'Load Balancing',
        file: 'pages/hld/load-balancing.html',
        status: 'ready',
        level: 'Beginner → Advanced',
        readTime: '35 min',
        summary: 'Flagship masterclass: L4 vs L7, 8 algorithms, Consistent Hashing, Java Strategy implementation, Spring Boot/Nginx configs, interactive failover animation, live simulator, quiz & flashcards.',
        tags: ['L4/L7', 'Nginx', 'Envoy', 'Consistent Hashing', 'Java', 'Simulator'],
        prerequisites: ['Client-Server Architecture', 'HTTP/TCP Basics', 'Horizontal Scaling'],
        hasSimulation: true,
        hasQuiz: true,
        hasFlashcards: true
      },
      { id: 'hld/proxy-api-gateway-edge', title: 'Proxy, API Gateway & Edge Architecture', file: 'pages/hld/proxy-api-gateway-edge.html', status: 'ready', level: 'Intermediate', readTime: '20 min', summary: 'Forward/reverse proxy vs API Gateway, auth, routing, TLS termination, Nginx & Spring Cloud Gateway.' },
      { id: 'hld/caching-architecture', title: 'Caching Architecture & Redis', file: 'pages/hld/caching-architecture.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '24 min', summary: '5 caching strategies, LRU/LFU/FIFO/TTL, Redis internals, Spring Boot integration & live cache simulator.' },
      { id: 'hld/cdn-architecture', title: 'Content Delivery Networks (CDN)', file: 'pages/hld/cdn-architecture.html', status: 'ready', level: 'Intermediate', readTime: '16 min', summary: 'Origin vs Edge PoPs, cache-control, invalidation, dynamic acceleration, DNS & DDoS protection.' },
      { id: 'hld/database-architecture-hld', title: 'Database Architecture in HLD', file: 'pages/hld/database-architecture-hld.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '20 min', summary: 'Selecting SQL/NoSQL, replication, sharding, read/write splitting & read/write/txn/analytics architectures.' },
      { id: 'hld/message-queues-event-driven', title: 'Message Queues, Kafka & RabbitMQ', file: 'pages/hld/message-queues-event-driven.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '26 min', summary: 'Partitions, offsets, consumer groups, delivery guarantees, DLQ, Kafka vs RabbitMQ & Spring Boot examples.' },
      { id: 'hld/microservices-intro', title: 'Microservices Architecture', file: 'pages/hld/microservices-intro.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '22 min', summary: 'Monolith vs modular monolith vs microservices, DDD bounded contexts, DB-per-service, tracing & fault isolation.' },
      { id: 'hld/distributed-reliability', title: 'Distributed Communication & Reliability', file: 'pages/hld/distributed-reliability.html', status: 'ready', level: 'Advanced', readTime: '24 min', summary: 'Timeouts, retries/backoff/jitter, circuit breakers, bulkheads, load shedding, idempotency & 4 animations.' },
      { id: 'hld/rate-limiting-architecture', title: 'Rate Limiting Architecture', file: 'pages/hld/rate-limiting-architecture.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '20 min', summary: 'Fixed/Sliding/Token/Leaky bucket, distributed Redis limiting, headers, Spring Boot code & live simulator.' },
      { id: 'hld/file-object-storage', title: 'File Storage & Object Storage', file: 'pages/hld/file-object-storage.html', status: 'ready', level: 'Intermediate', readTime: '18 min', summary: 'Local/NAS/DFS/S3 object storage, presigned URLs, multipart uploads, ACL, CDN & lifecycle rules.' },
      { id: 'hld/search-architecture', title: 'Search Architecture & Inverted Indexes', file: 'pages/hld/search-architecture.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '20 min', summary: 'Full-text search, inverted index, analyzers, BM25, facets, autocomplete & Elasticsearch/OpenSearch.' },
      { id: 'hld/realtime-communication', title: 'Real-Time Communication & WebSockets', file: 'pages/hld/realtime-communication.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '20 min', summary: 'Polling vs Long Polling vs SSE vs WebSockets, heartbeats, scaling WS gateways & presence.' },
      { id: 'hld/architecture-playground', title: 'Interactive Architecture Playground', file: 'pages/hld/architecture-playground.html', status: 'ready', level: 'Interactive Lab', readTime: '15 min', summary: 'Build architectures interactively, connect nodes, simulate failures & spot bottlenecks.' },
      { id: 'hld/hld-interview-100', title: '100+ HLD Interview Questions & Follow-Ups', file: 'pages/hld/hld-interview-100.html', status: 'ready', level: 'Interview Prep', readTime: '45 min', summary: '100+ Beginner/Intermediate/Advanced HLD questions with hints, components, trade-offs & follow-ups.' }
    ]
  },
  {
    id: 'distributed-systems',
    phase: 8,
    buildPhase: 5,
    title: 'Distributed Systems',
    fullTitle: 'Distributed Systems',
    description: 'CAP theorem, consistency models, distributed transactions, consensus (Raft), resilience patterns, and delivery guarantees.',
    chapters: [
      { id: 'distributed-systems/intro', title: 'Why Distributed Systems Exist', status: 'planned' },
      { id: 'distributed-systems/cap-theorem', title: 'CAP Theorem Deep Dive', status: 'planned' },
      { id: 'distributed-systems/consistency-models', title: 'Strong, Eventual & Read-Your-Writes Consistency', status: 'planned' },
      { id: 'distributed-systems/distributed-transactions', title: 'Two-Phase Commit (2PC) & Saga Pattern', status: 'planned' },
      { id: 'distributed-systems/locks-leader-election', title: 'Distributed Locks & Leader Election', status: 'planned' },
      { id: 'distributed-systems/consensus-raft', title: 'Consensus & Raft Algorithm', status: 'planned' },
      { id: 'distributed-systems/idempotency-retries', title: 'Idempotency, Retries & Exponential Backoff', status: 'planned' },
      { id: 'distributed-systems/circuit-breaker-bulkhead', title: 'Circuit Breaker, Bulkhead & DLQ', status: 'planned' },
      { id: 'distributed-systems/delivery-guarantees', title: 'At-Most-Once, At-Least-Once & Exactly-Once', status: 'planned' },
      { id: 'distributed-systems/replication-lag-clocks', title: 'Replication Lag, Clocks, Split Brain & Quorums', status: 'planned' }
    ]
  },
  {
    id: 'scalability',
    phase: 9,
    buildPhase: 5,
    title: 'Scalability',
    fullTitle: 'Scalability & Performance',
    description: 'Deep interactive labs on scaling laws, load balancing algorithms, consistent hashing, caching eviction, rate limiters, and backpressure.',
    chapters: [
      { id: 'scalability/scaling-strategies', title: 'Vertical vs Horizontal Scaling Lab', status: 'planned' },
      { id: 'scalability/lb-algorithms-lab', title: 'Load Balancing Algorithms & P2C', status: 'planned' },
      { id: 'scalability/consistent-hashing', title: 'Consistent Hashing Deep Dive', status: 'planned' },
      { id: 'scalability/caching-strategies', title: 'Cache Aside, Write-Through, Write-Behind & Eviction (LRU/LFU)', status: 'planned' },
      { id: 'scalability/rate-limiting-algorithms', title: 'Token Bucket & Leaky Bucket', status: 'planned' },
      { id: 'scalability/backpressure-load-leveling', title: 'Bottlenecks, Backpressure & Queue-Based Load Leveling', status: 'planned' }
    ]
  },
  {
    id: 'microservices',
    phase: 10,
    buildPhase: 5,
    title: 'Microservices',
    fullTitle: 'Microservices Architecture (Spring Boot)',
    description: 'DDD bounded contexts, decomposing monoliths, service communication, Docker, Kubernetes, CI/CD, and progressive delivery.',
    chapters: [
      { id: 'microservices/monolith-to-microservices', title: 'Evolving Monolith → Modular Monolith → Microservices', status: 'planned' },
      { id: 'microservices/ddd-bounded-contexts', title: 'Service Boundaries, DDD & Bounded Contexts', status: 'planned' },
      { id: 'microservices/inter-service-comm', title: 'Sync/Async Communication, Gateway & Discovery', status: 'planned' },
      { id: 'microservices/config-observability', title: 'Centralized Config, Tracing, Logging & Monitoring', status: 'planned' },
      { id: 'microservices/docker-kubernetes', title: 'Docker, Containerization & Kubernetes Intro', status: 'planned' },
      { id: 'microservices/cicd-deployments', title: 'CI/CD, Blue-Green & Canary Deployments', status: 'planned' },
      { id: 'microservices/db-per-service-saga', title: 'Database per Service & Event-Driven Sagas', status: 'planned' }
    ]
  },
  {
    id: 'case-studies',
    phase: 11,
    buildPhase: 6,
    title: 'Case Studies',
    fullTitle: '15 Real-World HLD System Design Case Studies',
    description: 'End-to-end 13-section (A–M) architecture chapters with deep dives on WhatsApp, Instagram, Uber, YouTube & Ticket Booking.',
    chapters: [
      { id: 'case-studies/url-shortener', title: 'URL Shortener (TinyURL)', file: 'pages/case-studies/url-shortener.html', status: 'ready', level: 'Beginner', readTime: '22 min', summary: 'Base62/KGS encoding, 301 vs 302 redirects, read-heavy Redis caching, analytics & scaling.' },
      { id: 'case-studies/whatsapp', title: 'WhatsApp-like Chat (Deep Dive)', file: 'pages/case-studies/whatsapp.html', status: 'ready', level: 'Advanced · Flagship', readTime: '35 min', summary: '1:1 & group chat, WebSocket gateways, delivery/read receipts, offline queues, presence, E2EE concept & scaling.' },
      { id: 'case-studies/instagram', title: 'Instagram-like Platform (Deep Dive)', file: 'pages/case-studies/instagram.html', status: 'ready', level: 'Advanced · Flagship', readTime: '32 min', summary: 'Follow graph, media storage/CDN, hybrid fanout-on-write/read feed generation, likes/comments & ranking.' },
      { id: 'case-studies/youtube', title: 'YouTube-like Video Platform (Deep Dive)', file: 'pages/case-studies/youtube.html', status: 'ready', level: 'Advanced · Flagship', readTime: '32 min', summary: 'Multipart upload, async DAG transcoding, HLS/DASH adaptive streaming, CDN, metadata & analytics.' },
      { id: 'case-studies/netflix', title: 'Netflix-like Streaming Platform', file: 'pages/case-studies/netflix.html', status: 'ready', level: 'Advanced', readTime: '28 min', summary: 'Control vs data plane, Open Connect-style CDN concepts, catalog personalization & multi-region HA.' },
      { id: 'case-studies/uber', title: 'Uber-like Ride Booking (Deep Dive)', file: 'pages/case-studies/uber.html', status: 'ready', level: 'Advanced · Flagship', readTime: '34 min', summary: 'High-volume location ingestion, Geohash/H3 geospatial index, driver matching, trip FSM, pricing & payments.' },
      { id: 'case-studies/food-delivery', title: 'Food Delivery Platform', file: 'pages/case-studies/food-delivery.html', status: 'ready', level: 'Intermediate', readTime: '26 min', summary: 'Restaurant discovery, order saga, courier dispatch, live tracking & ETA updates.' },
      { id: 'case-studies/ecommerce', title: 'E-commerce Platform (Amazon-like)', file: 'pages/case-studies/ecommerce.html', status: 'ready', level: 'Intermediate → Advanced', readTime: '28 min', summary: 'Product catalog, Elasticsearch, cart, inventory reservation, checkout saga & flash-sale protection.' },
      { id: 'case-studies/ticket-booking', title: 'Ticket Booking System (Deep Dive)', file: 'pages/case-studies/ticket-booking.html', status: 'ready', level: 'Advanced · Flagship', readTime: '30 min', summary: 'Virtual waiting room, atomic seat locking, TTL expiry, double-booking prevention & spike handling.' },
      { id: 'case-studies/notification-service', title: 'Notification Service (Large-Scale)', file: 'pages/case-studies/notification-service.html', status: 'ready', level: 'Intermediate', readTime: '24 min', summary: 'Multi-channel fan-out, Kafka queues, provider failover, rate limits, preferences & deduplication.' },
      { id: 'case-studies/payment-gateway', title: 'Payment Gateway', file: 'pages/case-studies/payment-gateway.html', status: 'ready', level: 'Advanced', readTime: '28 min', summary: 'Idempotency, double-entry ledger, PSP adapters, async webhooks, reconciliation & PCI considerations.' },
      { id: 'case-studies/google-drive', title: 'Google Drive-like File Storage', file: 'pages/case-studies/google-drive.html', status: 'ready', level: 'Advanced', readTime: '28 min', summary: 'Chunked uploads, block deduplication, metadata sync, delta updates, ACL sharing & conflict handling.' },
      { id: 'case-studies/twitter', title: 'Twitter / X-like Feed System', file: 'pages/case-studies/twitter.html', status: 'ready', level: 'Advanced', readTime: '28 min', summary: 'Home/user timelines, hybrid fanout, trends, search & celebrity hot-shard mitigation.' },
      { id: 'case-studies/distributed-logging', title: 'Distributed Logging Platform', file: 'pages/case-studies/distributed-logging.html', status: 'ready', level: 'Advanced', readTime: '26 min', summary: 'Log agents, Kafka buffering, indexing/tiered storage, retention & full-text search at scale.' },
      { id: 'case-studies/api-rate-limiter', title: 'Distributed API Rate Limiter', file: 'pages/case-studies/api-rate-limiter.html', status: 'ready', level: 'Intermediate', readTime: '24 min', summary: 'Edge vs gateway placement, Redis atomic Lua scripts, race conditions, fail-open vs fail-closed.' }
    ]
  },
  {
    id: 'interview-preparation',
    phase: 12,
    buildPhase: 7,
    title: 'Interview Prep',
    fullTitle: 'System Design Interview Workspace',
    description: 'Structured 11-step framework, 45-minute mock interview workspaces, estimation checklists, and evaluation rubrics.',
    chapters: [
      { id: 'interview-preparation/framework', title: '11-Step Interview Framework', status: 'planned' },
      { id: 'interview-preparation/mock-whatsapp', title: 'Mock Interview: Design WhatsApp (100M Users)', status: 'planned' },
      { id: 'interview-preparation/mock-uber', title: 'Mock Interview: Design Uber Dispatch', status: 'planned' },
      { id: 'interview-preparation/mock-url-shortener', title: 'Mock Interview: Design URL Shortener', status: 'planned' },
      { id: 'interview-preparation/flashcards-review', title: 'Master Flashcard & Rubric Bank', status: 'planned' }
    ]
  }
];

export function getAllChapters() {
  const list = [];
  for (const mod of CURRICULUM) {
    for (const ch of mod.chapters) {
      list.push({ ...ch, moduleId: mod.id, moduleTitle: mod.title, moduleFullTitle: mod.fullTitle, phase: mod.phase, buildPhase: mod.buildPhase });
    }
  }
  return list;
}

export function getReadyChapters() {
  return getAllChapters().filter((c) => c.status === 'ready');
}

export function findChapter(chapterId) {
  return getAllChapters().find((c) => c.id === chapterId) || null;
}

export function findModule(moduleId) {
  return CURRICULUM.find((m) => m.id === moduleId) || null;
}

export function getAdjacentChapters(chapterId) {
  const all = getAllChapters();
  const idx = all.findIndex((c) => c.id === chapterId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null
  };
}
