# 🔌 API Design — REST, GraphQL, gRPC, SSE, WebSocket & WebRTC

> **Course:** System Design and Backend Engineering with AWS
> **Section:** Distributed Systems Abstractions, Consistency & Failure Models → Class 2 (≈ 2 hr 3 min live class)
> **Topic:** কোন situation-এ কোন API design / communication protocol ব্যবহার করবেন — এবং কেন
> **Language / ভাষা:** Bengali + English (যেভাবে ক্লাসে পড়ানো হয়েছে)
> **Sources / সোর্স:** live-class transcript (`raw content/script.txt`) · lecture screenshots (`raw content/1.png … 11.png`) · lecture note (`2 - API design.docx`)

> **এই README কীভাবে পড়বেন:**
> • **মূল অংশ** = instructor যা পড়িয়েছেন (transcript ও screenshot-এর ভিত্তিতে)।
> • 🟦 **Supplementary** চিহ্নিত ব্লক = পাঠকের বোঝার সুবিধার জন্য যোগ করা অতিরিক্ত ব্যাখ্যা বা উদাহরণ — **ক্লাসে বলা হয়নি**।
> • Transcript auto-generated, তাই কিছু শব্দ ভুল ধরা পড়েছে (যেমন "REST" অনেক জায়গায় "recipe", ".proto" → "ডট পোটো")। প্রসঙ্গ দেখে সংশোধন করা হয়েছে — তালিকা [§22](#22-source-notes-corrections--open-points)-এ।

---

## 📑 Table of Contents / সূচিপত্র

1. [Overview](#1-overview)
2. [Learning Objectives & Outcomes](#2-learning-objectives--outcomes)
3. [Course Orientation (ক্লাসের শুরুর আলোচনা)](#3-course-orientation-ক্লাসের-শুরুর-আলোচনা)
4. [Core Concepts: Protocol, Client–Server, Socket](#4-core-concepts-protocol-clientserver-socket)
5. [The Big Picture — কোন protocol কখন?](#5-the-big-picture--কোন-protocol-কখন)
6. [REST API](#6-rest-api)
7. [GraphQL](#7-graphql)
8. [Latency, Percentiles (p99) ও Over-fetching](#8-latency-percentiles-p99-ও-over-fetching)
9. [gRPC (Remote Procedure Call)](#9-grpc-remote-procedure-call)
10. [Real-Time Communication: SSE, WebSocket, WebRTC](#10-real-time-communication-sse-websocket-webrtc)
11. [Protocol Comparison & Selection Hierarchy](#11-protocol-comparison--selection-hierarchy)
12. [Practical Lab: REST API vs gRPC (Node.js)](#12-practical-lab-rest-api-vs-grpc-nodejs)
13. [Hands-On Examples (Supplementary, verified)](#13-hands-on-examples-supplementary-verified)
14. [Command & Tool Breakdown](#14-command--tool-breakdown)
15. [Common Mistakes, Errors & Solutions](#15-common-mistakes-errors--solutions)
16. [Best Practices](#16-best-practices)
17. [Real-World Applications](#17-real-world-applications)
18. [Related Concepts & Connections](#18-related-concepts--connections)
19. [Interview Questions & Answers](#19-interview-questions--answers)
20. [Revision Notes & Cheat Sheet](#20-revision-notes--cheat-sheet)
21. [Key Takeaways](#21-key-takeaways)
22. [Source Notes, Corrections & Open Points](#22-source-notes-corrections--open-points)

---

## 1. Overview

**English.** The lecture is a **guided tour of API design protocols** — the different ways a client and a server (or two services) can talk to each other. It does not go deep into implementation; the instructor's stated goal is to give an *overview of which protocol to follow in which situation*, with a hands-on lab (REST vs gRPC in Node.js) to remove confusion about Protocol Buffers. The tour follows one idea: **start from the default (REST) and move to something else only when a specific problem forces you to.**

```
REST  →  (problem: many round trips / over-fetching)  →  GraphQL
REST  →  (problem: internal service-to-service overhead)  →  gRPC
REST  →  (problem: continuous updates, one-way)  →  SSE
REST  →  (problem: continuous updates, two-way)  →  WebSocket
REST  →  (problem: live audio/video between clients)  →  WebRTC
```

**বাংলা।** এই ক্লাসে আমরা শিখি **API design-এর বিভিন্ন protocol** — client-server বা দুইটা service একে অপরের সাথে কীভাবে কথা বলতে পারে। Instructor-এর কথায়: আজকের উদ্দেশ্য শুধু *"কোন situation-এ কোনটা follow করব"* তার overview; implement করার সময় বিষয়গুলো আরও extensive হবে। প্রতিটা protocol-এর জন্য **কেন এলো (কোন সমস্যা সমাধানে), কীভাবে কাজ করে, drawback কী, কখন ব্যবহার/skip করবেন** — এই কাঠামোতেই এগোনো হয়েছে।

### 🗺 ক্লাসের প্রবাহ (Teaching Flow)

| # | বিষয় | মোটামুটি সময় |
|:-:|-------|---------------|
| 1 | Module 1 recap, lab/TA/AWS নির্দেশনা, milestone roadmap, student feedback | 0:00 – 32:10 |
| 2 | Protocol কী; REST (Layer 7, HTTP, কেন popular) | 33:30 – 44:00 |
| 3 | REST in practice: DevTools demo, resource/endpoint, verbs, naming, query parameters | 44:00 – 57:40 |
| 4 | Complex filtering, POST-query, QUERY method (Q&A) | 57:40 – 1:04:10 |
| 5 | REST-এর drawbacks → **GraphQL** (কেন, কীভাবে, drawback, কখন) | 1:04:10 – 1:19:30 |
| 6 | Q&A: over-fetching, latency, **p99** | 1:19:40 – 1:23:50 |
| 7 | **gRPC / RPC**: microservice, API gateway, binary, `.proto`; Q&A | 1:23:50 – 1:42:59 |
| 8 | **SSE, WebSocket, WebRTC**; selection order | 1:42:59 – 1:54:40 |
| 9 | **Lab** walkthrough (REST vs gRPC); schedule; next class | 1:54:40 – 2:03:09 |

---

## 2. Learning Objectives & Outcomes

By the end you can / এই ক্লাস শেষে আপনি পারবেন:

- ✅ **Protocol** ও **socket** কী — সহজ ভাষায় বলতে
- ✅ REST কেন Layer 7 protocol এবং কেন interview-তে প্রায় 99% ক্ষেত্রে default — ব্যাখ্যা করতে
- ✅ REST API **design করতে**: resource (noun), base URL + version, HTTP verb, request body, query parameter (pagination/filter/sort)
- ✅ ভালো ও খারাপ endpoint naming চিনতে (`/getUser` ❌ বনাম `GET /users/{user_id}` ✅)
- ✅ REST-এর **limitations** বলতে: multiple round trips (N+1), over-fetching, fixed schema, complex filtering
- ✅ **GraphQL** কেন তৈরি হলো, কীভাবে কাজ করে, drawback (caching, migration cost, schema governance) ও কখন ব্যবহার করবেন বলতে
- ✅ **gRPC** কেন internal service-to-service call-এ ব্যবহার হয় (binary, Protobuf, `.proto`) এবং কেন public API-তে নয় বলতে
- ✅ **SSE vs WebSocket vs WebRTC** আলাদা করতে এবং polling-এর সমস্যা বোঝাতে
- ✅ **p99 latency** কেন average-এর চেয়ে ভালো মাপ — ব্যাখ্যা করতে
- ✅ একটা requirement দেখে **সঠিক protocol বাছতে** (selection hierarchy)

---

## 3. Course Orientation (ক্লাসের শুরুর আলোচনা)

> ক্লাসের প্রথম ~৩২ মিনিট API design নয় — course logistics ও roadmap। সম্পূর্ণতার জন্য সংক্ষেপে রাখা হলো (transcript + lecture note অনুযায়ী)।

### 3.1 Module 1 recap

| বিষয় | instructor যা বলেছেন |
|-------|----------------------|
| **Module 1-এ ৪টা lab** | একটা requirement ধাপে ধাপে ভেঙে (tear down) whiteboard-এ একটা **High-Level Design**-এ আনার উদাহরণ — যেমন **URL Shortener system brief**। এগুলো "usual practical"-এর চেয়ে বেশি **interview বা architecture document**-এর জন্য |
| **Networking fundamentals** | TCP connection, IP assignment ইত্যাদি বারবার ফিরে আসবে — Docker/Kubernetes-এ (যেমন Cluster IP, Pod-গুলোর internal network ও port design) |
| **৩টা সবচেয়ে গুরুত্বপূর্ণ layer** | **Application (L7)**, **Transport (L4)**, **Network (L3)** — বাকি layer বিশেষ প্রয়োজনে |

### 3.2 Labs ও সহায়তা

- **Network simulator:** ভৌত router/switch নেই, তাই Ubuntu-র ভেতরে ছোট simulator। যেমন **ARP lab**: Host `H1`-এর **ARP cache**-এ IP → hardware (MAC) address কীভাবে থাকে, Router `R1` কীভাবে set হয় — *"আমরা তো theoretical করেছিলাম, কিন্তু আসলে ARP cache-এ কীভাবে থাকে"*।
- **Lab sequence:** Module 1 শেষ না করে Module 2 নয় — ক্রমানুযায়ী। Module-এর বাইরের কিছু standalone lab (যেমন **Merkle Tree, Microservice Networking, Computer Network Fundamentals**) আগে আপলোড করা — **এখনই mandatory নয়**।
- **TA support:** lab বা concept-এ আটকালে TA-কে জানান; অনেকে একই জায়গায় আটকালে সেটা live class-এ দেখানো হবে।
- **Live class-এ lab কেন করানো হয় না:** instructor একটানা ৩ ঘণ্টায় theory শেষ করেন; lab self-explanatory।

### 3.3 AWS lab ও AI-assisted learning

- AWS lab-এ server activate করলে **২ ঘণ্টার temporary credentials** — সরাসরি AWS-এ practice।
- ইংরেজি নির্দেশনা (যেমন *"create a VPC"*, *"public subnet"*) না বুঝলে: সবটা একবারে নয় — **ছোট ছোট অংশ AI tool-এ (ChatGPT/Gemini/Claude) দিয়ে বাংলায় ব্যাখ্যা চান**: "VPC কী?", "public subnet কী?" — ধাপে ধাপে। কারণ: recording/live class-এর সময় limited; AI প্রতিটা প্রশ্নে বাড়তি তথ্য দিতে পারে।

### 3.4 Course Roadmap (৬ Milestone — lecture note অনুযায়ী)

```mermaid
flowchart LR
    M1["M1 — System Design Overview<br/>(shallow, theoretical)"] --> M2["M2 — Software Architecture & Backend API<br/>(Node.js দিয়ে API)"]
    M2 --> M3["M3 — Database Design<br/>(distributed DB)"]
    M3 --> M4["M4 — Distributed Building Blocks<br/>Docker · Kubernetes · RabbitMQ · Kafka"]
    M4 --> M5["M5 — Cloud Deployment<br/>(AWS System Design)"]
    M5 --> M6["M6 — Observability, Monitoring<br/>& Real-World Case Studies"]
```

| Milestone | বিষয় |
|-----------|-------|
| 1 | System design overview — theoretical, গভীর practical নয় |
| 2 | **Software architecture ও Backend API** — Node.js দিয়ে API লেখা (practical শুরু) |
| 3 | **Database design** — ভালো design ও distributed system-এ DB কীভাবে কাজ করে |
| 4 | **Distributed building blocks** — Docker, Kubernetes, RabbitMQ, Kafka ("এগুলো ছাড়া microservice architecture কীভাবে বানাবেন?") |
| 5 | **AWS system design** — তৈরি করা service কীভাবে deploy ও manage |
| 6 | **Observability/monitoring** (performance কোথায় choke করছে, **p99** response time) ও **real-world case study / project exam** (যেমন **Rate Limiter**) |

- প্রতিটা milestone-এর শেষে exam/project। Instructor: *"একটা application নয়"* — microservice ৫–১০টা application হতে পারে; সবকিছু এক project-এ দেখানো যায় না।
- 🗣 **Student feedback:** নিয়মিত assignment/quiz (marks সহ) চাওয়া হয়; instructor বলেন exam আছে কিন্তু আরও ঘন ঘন হবে, group-এ জানানো হবে; পরের meeting-এ module/milestone ভিত্তিক assignment নিয়ে আলোচনা।
- 📝 **Study tip (class discussion):** প্রতিটা module শেষে শেখা বিষয় **নিজের ভাষায় blog আকারে লিখুন** — মনে থাকে, interview-র প্রস্তুতিও হয়।

---

## 4. Core Concepts: Protocol, Client–Server, Socket

### 4.1 Protocol কী?

> **"A protocol is nothing but a set of rules"** — যা আমাদের convenience-এর জন্য তৈরি।

শুনতে technical লাগলেও এর বেশি কিছু নয়। উদাহরণ:

| Protocol | কোন rules ঠিক করে |
|----------|--------------------|
| **TCP** | ডেটা packet কীভাবে যাবে, port কীভাবে assign হবে |
| **HTTP** | request/response-এর structure — `GET` fetch করে, `POST` তৈরি করে, `PUT` update করে |
| **REST** | HTTP-র ওপর API তৈরির architectural rules |

- এই rules **universally** ঠিক করা; বিভিন্ন organization আলাদাভাবে করলেও industry-র normal practice-ই standard হয়ে যায়।

### 4.2 Socket কী?

> **IP + Port = Socket।** *"A socket is nothing but a communication pipe between two hosts."*

- দুই host-এর socket একে অপরের সাথে কথা বলে। (Socket আবার আসবে Redis ও networking lab-এ।)
- 🔗 পুরো networking ভিত্তি: [Module 2 – Networking in System Design](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md)।

### 4.3 Client ও Server — relative terms

```mermaid
sequenceDiagram
    participant B as Browser / Mobile app (Client)
    participant S1 as Server 1
    participant S2 as Server 2
    B->>S1: request
    Note over S1: S1 এখন নিজে Client হয়ে S2-কে ডাকে
    S1->>S2: request
    S2-->>S1: response
    S1-->>B: response
```

- Request-response-এর দিক থেকে **যে request পাঠায় সে client, যে উত্তর দেয় সে server** — একই machine এক জায়গায় server, অন্য জায়গায় client হতে পারে। (Instructor: *"server-ও যদি অন্য কারো কাছে request করে, তখন সে client"*।)

### 4.4 কোন OSI layer-এ কে? (recap)

| Layer | এই ক্লাসের protocol |
|:-----:|----------------------|
| **7 — Application** | **REST, GraphQL, HTTP, SSE, WebSocket (handshake HTTP দিয়ে)** *(WebSocket-এর note নিচে)* |
| **4 — Transport** | TCP (REST, SSE, WebSocket) বনাম **UDP (WebRTC)** |
| **3 — Network** | IP, routing (NAT — WebRTC-তে লাগে) |

> 🟦 **Supplementary:** gRPC সাধারণত HTTP/2-এর ওপর চলে (lecture note-এর তুলনা-টেবিলেও তাই)। WebSocket একটা HTTP request দিয়ে শুরু হয়ে (upgrade) পরে TCP connection-কে দ্বিমুখী channel বানায় — ক্লাসে এই handshake-এর বিস্তারিত বলা হয়নি।

---

## 5. The Big Picture — কোন protocol কখন?

প্রতিটা protocol আসে একটা **সমস্যা সমাধান** করতে। Instructor-এর ক্রম:

```mermaid
flowchart TD
    A["নতুন API design করছি"] --> B{"Client-facing সাধারণ কাজ<br/>(CRUD, public content)?"}
    B -- হ্যাঁ --> REST["✅ REST (default — interview-এ ~99%)"]
    B -- "অনেক ধরনের frontend,<br/>N+1 round trip / over-fetching" --> GQL["GraphQL"]
    B -- "Internal service-to-service call" --> GRPC["gRPC (binary, .proto)"]
    B -- "Continuous real-time data" --> RT{"ডেটা কোন দিকে?"}
    RT -- "শুধু Server → Client" --> SSE["SSE"]
    RT -- "দুই দিকেই" --> WS["WebSocket"]
    RT -- "Client ↔ Client সরাসরি audio/video" --> RTC["WebRTC (P2P, UDP)"]
```

| Protocol | মূল সমস্যা যা সমাধান করে |
|----------|--------------------------|
| **REST** | সহজ, সর্বজনীন client–server communication |
| **GraphQL** | অনেক round trip ও অপ্রয়োজনীয় (over-fetched) ডেটা |
| **gRPC** | internal service call-এ JSON/header-এর বাড়তি overhead |
| **SSE** | বারবার polling ছাড়া server-থেকে-client live update |
| **WebSocket** | দুই দিকে continuous communication |
| **WebRTC** | client-to-client সরাসরি, server-এর চাপ ছাড়া |

---

## 6. REST API

### 6.1 REST কী এবং কীভাবে কাজ করে?

- **REST = Representational State Transfer** (lecture note অনুযায়ী পূর্ণরূপ)।
- Instructor-এর সংজ্ঞা: কোন layer-এর protocol? — **OSI Application layer (Layer 7)**, কারণ দুইটা *application* একে অপরের সাথে কথা বলছে। Client = browser, mobile app বা যেকোনো কিছু; server = অন্য host।
- Layer 7-এ protocol হলো **REST API**, যা **HTTP**-র ওপর তৈরি।
- HTTP request/response-এর structure ঠিক করে দেয়:
  - **POST** → কিছু **তৈরি** করা
  - **GET** → কিছু **আনা (fetch)**
  - **PUT** → **update** করা *(transcript-এ শব্দটা অস্পষ্ট; প্রসঙ্গে PUT/PATCH)*
- Server (FastAPI/Python হোক বা Node.js) জানতে হয় request-এর ধরন কী, এবং সেই অনুযায়ী action নিতে হয় — GET এলে চাওয়া ডেটা ফেরত, POST এলে তৈরি।

![REST: Client ও Server JSON আদান-প্রদান করে; SOAP (XML) আগের standard](raw%20content/1.png)

*Screenshot 1 — Instructor-এর whiteboard: **REST** মানে Client ↔ Server-এ **JSON**; ওপরে **SOAP (XML)** — আগের জনপ্রিয় API standard।*

### 6.2 Data format: JSON বনাম SOAP/XML

| | **REST** | **SOAP** |
|---|----------|----------|
| Data format | **JSON** | **XML** |
| অবস্থা | এখন default | আগে ছিল, "এখন নেই" |

- **XML** দেখতে HTML-এর মতো, কিন্তু HTML-এর tag fixed; XML-এ **tag নিজে define** করা যায়।

### 6.3 REST কেন এত popular?

| # | কারণ | ব্যাখ্যা |
|:-:|------|----------|
| 1 | **Easy to implement ও বোঝা** | client ও server — দুই দিকেই। কয়েক বছর আগের course-এ Python/Node দিয়ে সরাসরি REST API বানানো শেখানো হতো |
| 2 | **Easy debugging** | browser-এর **Network tab**-এ দেখা যায় কোন ডেটা গেল, কী এলো |
| 3 | **Easy logging** | server-side logger দিয়ে request/response সহজে track |
| 4 | **HTTP/1.1 vs HTTP/2** | REST default-এ **HTTP/1.x**; server HTTP/2 enable করলে browser **নিজে থেকে** HTTP/2 ব্যবহার করে — এক connection-এর ভেতরেই একসাথে একাধিক request। (Instructor: "advanced topic, পরে") |
| 5 | **Industry ও interview default** | বিশেষ কারণ না থাকলে **"99% of the time"** REST। Interviewer সাধারণত কোন protocol নিলেন তা নিয়ে মাথা ঘামায় না; REST নিলে সহজ ও যথেষ্ট |

> **Instructor-এর সতর্কতা:** GraphQL-এর নিজস্ব overhead আছে; gRPC-র সুবিধা ও অসুবিধা দুটোই আছে (পরে আসছে)।

### 6.4 বাস্তব উদাহরণ: Frontend–Backend-এর REST flow (DevTools demo)

Instructor **Excalidraw** (একটা frontend web app) নিয়ে browser DevTools-এ দেখান REST কীভাবে কাজ করছে।

**Page load-এর flow:**

```mermaid
sequenceDiagram
    participant U as আপনি (browser)
    participant D as DNS
    participant W as Web server
    participant A as Backend API
    U->>D: www.something.com কোন IP?
    D-->>U: IP
    U->>W: HTML / JS / CSS চাই
    W-->>U: App-এর কোড
    Note over U: App চলতে শুরু করে (React-এর মতো frontend)
    U->>A: GET .../workspaces, .../collections, .../user ...
    A-->>U: JSON
    U->>A: ক্যানভাস বদলালে আবার request (save)
```

- প্রথমে **app-এর নিজের কোড** (content/HTML/JS/CSS) server থেকে আসে (reload করলে Network tab-এ অনেক content request দেখা যায়)। এরপর app নিজে বিভিন্ন **API endpoint**-এ request করে — সবই **HTTP**-র ওপর।

![DevTools Network tab (Fetch/XHR): frontend-এর REST call-এর তালিকা](raw%20content/2.png)

*Screenshot 2 — **Chrome DevTools → Network → Fetch/XHR** ফিল্টার। সারিতে endpoint-এর নাম: `workspaces`, `collections`, `version`, `user`, `users`, `contents`, `metadata`, `unread`, `scenes?workspace=…`, `can-use-ai`, `profile`, `comments`, `library`, `last-scene` …; সবগুলো Status `200`, Type `fetch`, সাথে Size ও Time (≈ 275 ms – 1.7 s)। নিচে "33 / 136 requests, 629 kB transferred"। বাম পাশে whiteboard-এ `user` লেখা। প্রতিটা সারি = একটা **backend endpoint**-এ frontend-এর GET।*

> 🔎 **Screenshot থেকে অতিরিক্ত পর্যবেক্ষণ:** তালিকায় `socket.io/?token=…` নামেও কিছু request (Type `xhr`) আছে — অর্থাৎ ওই app REST ছাড়াও real-time যোগাযোগের একটা library ব্যবহার করে। এটা instructor বলেননি; শুধু ছবিতে দেখা যাচ্ছে।

![`contents` endpoint-এর JSON response (Preview tab)](raw%20content/3.png)

*Screenshot 3 — `contents` endpoint-এর **Preview** ট্যাব: server-এর JSON response (`type: "excalidraw"`, `version: 2`, `source: "https://app.excalidraw.com"`, `elements`, `appState` …)। এটাই REST-এর debugging সুবিধা — যা গেল ও এলো সরাসরি পড়া যায়।*

### 6.5 REST API Design — Step by Step

> **মূল কথা:** API design **backend engineer-এর হাতে** (interview-তে ও বাস্তবে)। Convention ভাঙলে app **ভেঙে যায় না**, কিন্তু মানলে app ব্যবহার সহজ হয় এবং interview-তে বোঝায় আপনি real-world convention জানেন।

#### Step 1 — Resource (Noun) ও Endpoint

- সিস্টেমের যেকোনো **entity-কে REST-এ Resource (noun)** বলে — `users`, `orders`, `restaurants`। (উদাহরণ system: user system, library management system।)
- **Endpoint** = একটা link, যেখানে request করলে response পাওয়া যায় (browser-এর address bar-এর link-ই একটা endpoint)।

#### Step 2 — Base URL ও Versioning

```text
Base URL        : https://www.poridhi.com/api/v1/
পরের version    : https://www.poridhi.com/api/v2/        (breaking change হলে)
```

- সব endpoint এই base link-এ জোড়া হয়; version বদলালে বাকিটা একই থাকে। ডোমেইনটা transcript-এ অস্পষ্ট ("পরিদি.com"); lecture note-এ `poridhi.com`।

#### Step 3 — HTTP Verb দিয়ে Action

![Instructor-এর whiteboard: users resource-এর ওপর GET / POST / PUT-PATCH / DELETE](raw%20content/4.png)

*Screenshot 4 — Instructor যা লিখেছেন (বাম পাশে ডানে verb-তালিকা: `GET`, `POST`, `PUT/PATCH`, `DELETE`):*

```http
GET    users/                 # সব user-এর list
GET    users/{user_id}        # নির্দিষ্ট একজন user (ID pass করে)
POST   users/                 # নতুন user তৈরি — body-তে JSON
       { email, name, address }
DELETE users/{user_id}        # নির্দিষ্ট user মুছে ফেলা
```

| Method | কাজ | উদাহরণ (ক্লাস) | Body লাগে? |
|--------|-----|-----------------|:----------:|
| **GET** | আনা | list / একজনের details | না |
| **POST** | তৈরি | নতুন user (registration/login-এর মতো frontend থেকে আসা ডেটা) | **হ্যাঁ** (request body) |
| **PUT / PATCH** | update | user-এর তথ্য বদলানো | হ্যাঁ |
| **DELETE** | মোছা | user ID সহ | না |

- **Request body** = frontend যে ডেটা পাঠায় — ক্লাসের উদাহরণে: user-এর `email`, `name`, `address` ইত্যাদি।
- Instructor বলেছেন `HEAD`-এর মতো আরও কিছু method আছে, কিন্তু কম ব্যবহার হয়।
- `GET users/{user_id}`-এ ID-টা URL-এর অংশ হিসেবে *(ছবির notation)*।

> 🟦 **Supplementary (ক্লাসে বলা হয়নি):** `PUT` সাধারণত পুরো resource প্রতিস্থাপন, `PATCH` আংশিক পরিবর্তন; `GET` ও `DELETE` repeat করলে ফলাফল একই (idempotent), `POST` নয়। এই সূক্ষ্মতা ক্লাসে আসেনি।

#### Step 4 — Good Practice বনাম Bad Practice (Noun বনাম Verb)

![Good vs bad naming এবং query parameter উদাহরণ](raw%20content/5.png)

*Screenshot 5 — Instructor-এর whiteboard (ওপর থেকে নিচে): **ভালো** URL-গুলো → মাঝখানে **খারাপ** `/getUser`, `/createOrder` → নিচে **query parameter** উদাহরণ। (শেষ লাইনের `sort=-` লেখার মাঝপথে ধরা পড়েছে।)*

| ✅ Good (noun, consistent) | ❌ Bad (URL-এ verb) |
|-----------------------------|---------------------|
| `GET users/` | `/getUser` |
| `GET users/{user_id}/orders` | `/createOrder` |
| `GET orders/{order_id}` | |
| `POST users/`, `DELETE users/{user_id}` | |

- **খারাপ practice:** URL-এ verb (`/getUser`, `/createOrder`)। Frontend কাজ করবে না — তা নয়; কিন্তু convention নয়।
- **Instructor-এর যুক্তি:** টেকনিক্যালি **POST দিয়ে get/update/delete সবই করা যায়** — কারণ আপনি একটা function লিখছেন যা request এলে চলে, আর সেই function যা খুশি করতে পারে (Node.js বিশেষভাবে flexible)। কিন্তু convention: POST দিয়ে কেউ delete/get করে না।
- **Order কোথায় বসবে?** order যদি user-এর অধীনে বোঝাতে চান → `GET users/{user_id}/orders`; order নিজেই standalone resource হলে সরাসরি `GET orders/{order_id}` (ID দিয়ে) — flexible, এগুলো সব convention।

#### Step 5 — Pagination, Filtering, Sorting → **Query Parameters**

```http
GET /users?page=1&limit=2                      # pagination
GET /restaurants?cuisine=thai&sort=-           # filter + sort (ছবিতে লেখা শেষ হয়নি)
```

- বাস্তব API-তে filtering/pagination লাগেই; সেগুলো frontend যাতে সহজে পাঠাতে পারে সেভাবে design করুন।
- **Query parameter** ব্যবহার করুন — কারণ **GET-এ body পাঠানো হয় না** (GET শুধু URL)। POST body সাধারণত কিছু **তৈরি** করার জন্য।
- Instructor-এর উদাহরণ: restaurant-এর list, **cuisine = Thai** দিয়ে filter।
- 📝 Lecture note `sort=-rating` পর্যন্ত লিখেছে (descending sort by rating ধরনের) — instructor মুখে filter ছাড়া sort-এর বিস্তারিত বলেননি।

### 6.6 জটিল Filtering: POST দিয়ে query ও HTTP `QUERY` (Q&A)

**সমস্যা (instructor):** filter সহজ হলে query parameter ঠিক আছে। কিন্তু **multi-level, nested** filter হলে query parameter বিশাল হয়ে যায় — debug করা কঠিন।

**REST-এর ভেতরের একমাত্র উপায়:** তখন **POST request-এর body-তে JSON filter** পাঠানো হয় — instructor একে **"not a good practice"** বলেছেন (কিন্তু REST-এ থাকলে সেটাই উপায়)।

> 🗣 **Instructor-এর নিজের team-এর গল্প:** শুরুতে তাদের জটিল filter POST + JSON body দিয়ে হতো; পরে (bandwidth-এর প্রশ্ন এলে) তারা **GraphQL**-এ গেছে।

**Student Q&A — POST-query, browser history ও caching:**

| প্রশ্ন / মন্তব্য | উত্তর |
|------------------|-------|
| GET-এর URL **browser history**-তে থেকে যায়; sensitive ডেটা হলে তাই অনেকে POST-এ query পাঠায়। কিন্তু GET না হলে **caching** (browser / React Query) কীভাবে? | GET browser-এ cache হয়; **React Query**-এর মতো package GET automatically cache করে — performance দ্রুত। POST-এ এই সুবিধা নেই |
| কোনো সমাধান আছে? | HTTP-তে একটা **নতুন method `QUERY`** এসেছে, যাতে **body পাঠানো যায়**। Instructor: caching/React Query সাপোর্ট নিয়ে **নিশ্চিত নন** ("আমি অত deep dive করিনি") |

> ✅ কাজেই: `QUERY` method আছে ও body নিতে পারে — এটুকু ক্লাসের কথা; তার cache সাপোর্ট এখনো অনিশ্চিত/সীমিত।

### 6.7 REST-এর সীমাবদ্ধতা (Drawbacks)

#### ① প্রতিটা resource-এর জন্য আলাদা request → **N+1 round trips**

- ধরুন **১০ জন user-এর** পূর্ণ details দরকার, বা **১০টা post-এর likes**। আলাদা bulk endpoint না থাকলে প্রতিটার জন্য আলাদা `GET` (user 1, user 2, user 3 …)।
- **সমাধান ১:** frontend প্রতিবার একজনকে আনে; **সমাধান ২:** backend developer একটা **bulk endpoint** দেয়। → *"প্রত্যেকটা requirement-এর জন্য আলাদা আলাদা endpoint আমাকে design করতে হবে"*।
- **কেন এটা বড় সমস্যা:** নতুন TCP connection খোলা মানে **অনেকগুলো back-and-forth call** — *"নতুন connection হওয়া যত কমাতে পারবেন, performance তত ভালো"*। Feed-এ ৫ জন user দেখাতে হলে প্রতিজনের জন্য এক round trip — একে ক্লাসে **N+1 round trip** বলা হয়েছে।
- **Mobile app-এ সবচেয়ে বেশি:** Facebook যখন mobile app scale করছিল, ব্যবহারকারীরা খুব দ্রুত এক screen থেকে আরেক screen-এ যান ও অনেক ডেটা লাগে।

#### ② Over-fetching ও Fixed Schema

- ধরুন news feed-এ শুধু user-এর **`name` ও `profile_picture`** দরকার। কিন্তু user profile-এ ১০–১২টা field (address, bio …)।
- REST-এ endpoint-এর **schema fixed** — field বেছে নেওয়ার control নেই; server পুরো object database থেকে এনে পাঠায়। *"Flexibility কম; যত requirement তত বেশি code/endpoint।"*

#### ③ জটিল filtering → POST body (ওপরে §6.6)

```mermaid
flowchart LR
    R["REST-এর সীমাবদ্ধতা"] --> A["প্রতি resource-এ আলাদা request<br/>(N+1 round trips)"]
    R --> B["Fixed schema → over-fetching"]
    R --> C["জটিল/nested filter → বিশাল query param<br/>বা POST body (convention-বিরুদ্ধ)"]
    A --> G["GraphQL / bulk endpoint"]
    B --> G
    C --> G
```

---

## 7. GraphQL

### 7.1 কেন তৈরি হলো?

Facebook যখন mobile app scale করছিল, REST-এ একটা feed লোড করতে বহু **N+1 round trip** (একের পর এক TCP connection ও request) লাগছিল। তারা এমন API বানাল যেখানে **ডেটা আনার নিয়ন্ত্রণ frontend-এর হাতে**।

> Instructor-এর ভাষায় (সারমর্ম): *"আমি একটা API দেব, control টা frontend-এর কাছে দেব, যাতে ও নিজে filtering করে ওর প্রয়োজন অনুযায়ী data fetch করতে পারে — তাতে backend-এর ওপর overhead অনেক কমে গেছে।"*

### 7.2 কীভাবে কাজ করে?

- অনেক endpoint-এর বদলে **একটা single endpoint**।
- Frontend একটা **POST request**-এ **schema/query** পাঠায় — "আমার ঠিক এই এই field লাগবে।"
- Backend সেই schema অনুযায়ী **on-demand** ডেটা এনে **এক round trip**-এ ফেরত দেয়।
- **ফল:** এক ধাক্কায় (ক্লাসের উদাহরণে ~২০ জন) user-এর শুধু দরকারি field; অপ্রয়োজনীয় ডেটা নেই; backend-এ প্রতিবার নতুন endpoint বানানোর overhead কমে।
- ক্লাসে instructor একটা GraphQL query screen-এ দেখিয়েছিলেন (~1:10–1:12) — "এখানে আমি choose করতে পারি" — কিন্তু সেই মুহূর্তের কোনো screenshot এই directory-তে নেই *(`raw content/6.png` ও `7.png` খালি — [§22](#22-source-notes-corrections--open-points))*। তাই নিচের diagram ক্লাসের ব্যাখ্যার ওপর আমাদের পুনর্গঠন।
- Instructor-এর কথা: *"অনেক কিছু বুঝবেন না — it's fine; কীভাবে কাজ করে এটুকু বুঝলেই হবে।"*

```mermaid
sequenceDiagram
    autonumber
    participant C as Client (Web / iOS / TV)
    participant R as REST server
    participant G as GraphQL server (single endpoint)
    rect rgb(255,240,240)
    Note over C,R: REST — N+1 round trips + over-fetching
    C->>R: GET /users/1
    R-->>C: পুরো user JSON (১০–১২ field)
    C->>R: GET /users/2
    R-->>C: পুরো user JSON
    Note over C,R: ... প্রতিটা user-এর জন্য আলাদা request
    end
    rect rgb(235,250,240)
    Note over C,G: GraphQL — এক round trip, শুধু দরকারি field
    C->>G: POST  schema/query: users { name, profile_picture }
    G-->>C: শুধু name ও profile_picture (সব user)
    end
```

> 🟦 **Supplementary:** বাস্তবে GraphQL query দেখতে এমন হয় (স্কিমা-নির্ভর, উদাহরণ): `{ users { name profile_picture } }`। ক্লাসে query-র syntax শেখানো হয়নি।

### 7.3 GraphQL-এর সীমাবদ্ধতা

| # | Drawback | ব্যাখ্যা (instructor) |
|:-:|----------|------------------------|
| 1 | **Caching কঠিন** | প্রতিটা request **POST** এবং user নিজের মতো query বানাতে পারে — তাই REST-এর মতো browser বা **CDN**-এ সহজে cache হয় না। REST-এ GET-এর consistency থাকায় cache সুবিধা। *"REST-এর যা সুবিধা, GraphQL-এর সেটাই drawback।"* |
| 2 | **Adoption ও migration cost** | সবাইকে নতুন API style শিখতে হয়। REST-এ গড়া বড় system পুরো GraphQL-এ নেওয়া সহজ নয়; ১–২ মাস migration মানে নতুন feature নেই অথচ বেতন চলছে। ছোট project/company-তে সহজ |
| 3 | **নিজেই একটা query language** | REST request = সহজ URL (+ body); GraphQL নিজে একটা language |
| 4 | **Partial failure** | request-এর কিছু অংশ fail করলে ধরা ও handle করা জটিল (instructor: "অনেক deep, যাচ্ছি না") |
| 5 | **Schema governance** | schema কীভাবে build/maintain হবে — **main complexity** |

- **Shopify উদাহরণ (ছাত্র):** Shopify পুরো ecosystem GraphQL-এ নিয়ে গেছে। Instructor: তারা e-commerce, তাই **dynamic query** খুব দরকার; কোম্পানি **cost-benefit analysis** করে ঠিক করে — "এই investment করলে লাভ বেশি, নাকি REST-এ থাকলে?"

### 7.4 কখন GraphQL, কখন Skip?

| ✅ GraphQL ব্যবহার করুন | ❌ Skip করুন (REST রাখুন) |
|--------------------------|----------------------------|
| একটা backend থেকে **একাধিক ধরনের frontend** serve (Web, Android, iOS, TV) — প্রত্যেকের query pattern আলাদা | **Public content বেশি** এবং **cache performance** (CDN/browser cache) খুব জরুরি |
| N+1 ও over-fetching এড়াতে হবে | ছোট/সহজ API — instructor: "GraphQL normally লাগে না" |

---

## 8. Latency, Percentiles (p99) ও Over-fetching

> 🗣 **Class Q&A:** *"Client-এ ৪০% ডেটা কাজে লাগে, ৬০% অপ্রয়োজনীয় (over-fetching) — এতে bandwidth cost বা আর কী সমস্যা?"*

### 8.1 Instructor-এর উত্তর

- **ডেটার পরিমাণের ওপর নির্ভর।** ১–৩ লাখ user হলে মোট ডেটা তেমন বড় নয় — bandwidth নিয়ে বেশি মাথাব্যথা নয়।
- কোম্পানির মূল চিন্তা **latency** — **কত দ্রুত serve করা যায়**; যত দ্রুত, তত ভালো performance।
- Latency মাপতে কোম্পানি **কখনো average ব্যবহার করে না — percentile ব্যবহার করে (p99)**।

### 8.2 p99 কী? — ক্লাসের উদাহরণ

> ১০০টা request-এর ৯৯টা ধরুন **100 ms-এর নিচে**, কিন্তু **১টা ১ সেকেন্ড**।

- **Average** করলে প্রায় কিছুই বোঝা যায় না।
- সব request latency অনুযায়ী ছোট থেকে বড় সাজালে **৯৯তম percentile (tail)** ওই ধীর ১%-কে ধরে।
- সেই user-ই হতে পারে আপনার **সবচেয়ে active user** বা **cart-এ সবচেয়ে বেশি product** থাকা user — তাকে হারাতে পারেন।
- তাই **অপ্রয়োজনীয় ডেটা না পাঠালে** ডেটা দ্রুত পৌঁছায়, **unexpected latency spike কমে**।

```
১০০টা request (ms):   ৯৯টা ≈ 100 ms-এর নিচে   +   ১টা ≈ 1000 ms
Average ≈ প্রায় একই (খুব একটা বাড়ে না)       p99 → ওই ধীর ১% ধরা পড়ে
```

> 🧮 **Lecture note-এর যোগ:** data center-এর ভেতরে server-to-server round trip, client-to-server round trip-এর চেয়ে অনেক ছোট — তাই GraphQL backend-এর ভেতরে বাড়তি কাজ করলেও client-এর দিকের round trip কমার লাভ বেশি।
> 🔗 p99-এর আরও ব্যাখ্যা: [Module 1](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) ও Milestone 6 (monitoring)।

---

## 9. gRPC (Remote Procedure Call)

> Instructor: *"আরেকটা protocol, **RPC**, যেটা **Google** introduce করেছিল। এই level-এ এর গভীরে দরকার নেই — just idea দিয়ে রাখি। Microservice design করার সময় এটা লাগবে।"*

### 9.1 সমস্যা: Microservice-এ দুই স্তরের যোগাযোগ

| স্তর | কে কাকে | কোন protocol |
|------|---------|---------------|
| **External (client-facing)** | User → **API Gateway / Load Balancer** → order / products service | **REST বা GraphQL** — বোঝার সুবিধা, API convention, adopt করা সহজ |
| **Internal (service-to-service)** | order service → payment / permission service | **gRPC** |

**কেন internal call-এ REST/GraphQL ভারী?** — এগুলো **text (JSON)** ডেটা পাঠায়; সাথে **security token, header**, request/response ডেটা সামলানো — আসল ডেটার বাইরে বাড়তি জিনিস। JSON text-এর size-ও বড়। অথচ order আর payment service-এর কথাবার্তা **বাইরের কেউ কখনো দেখে না** — তাই JSON/header-এর overhead-এর দরকার নেই।

![Instructor-এর whiteboard: User → API Gateway → order / products; internal .proto call](raw%20content/8.png)

*Screenshot 8 — Instructor-এর আঁকা architecture: **User** → **API Gateway** → **order** ও **products** service; `order` → `permission` service; প্রতিটা internal service-এর পাশে **`.proto`**, আর মাঝখানে `getPayment()` — অর্থাৎ internal call মানে **একটা function call**-এর মতো। সবকিছু একটা বড় বাক্সে = "আমার microservice distributed system"। (Instructor প্রথমে "load balancer" বলেন, পরে ওই বাক্সটাকে **API gateway** বলেন — যে বিভিন্ন service-এ request route করে এবং চাইলে request reject করতে পারে।)*

```mermaid
flowchart LR
    U["User / Client"] -- "REST / GraphQL<br/>(JSON, public)" --> GW["API Gateway<br/>(route / reject)"]
    subgraph DC["Internal microservices (data center)"]
      GW --> O["Order service<br/>order.proto"]
      GW --> P["Products service"]
      O -- "gRPC (binary)<br/>permission check" --> PM["Permission service<br/>permission.proto"]
      O -- "gRPC (binary)<br/>getPayment()" --> PY["Payment service"]
    end
```

*(উপরের Mermaid ক্লাসের ছবি ও ব্যাখ্যার ওপর ভিত্তি করে পুনর্গঠন: Screenshot 8-এ `order → permission` ও `getPayment()` আছে; payment service-এ order-এর call-এর কথা transcript ও lecture note-এ আছে।)*

### 9.2 gRPC কীভাবে কাজ করে?

| ধারণা | ব্যাখ্যা |
|-------|----------|
| **Binary communication** | REST/GraphQL text (JSON); **gRPC সরাসরি binary**-তে ডেটা পাঠায় |
| **Protocol Buffers (Protobuf, `.proto`)** | REST-এর data format JSON, তেমনি gRPC-র data type/schema ফাইল = **Protobuf**। *"Buffer মানে binary data"* — তাই নাম **Proto Buf** |
| **Engineer binary লেখে না** | শুধু `.proto` ফাইলে **schema (ডেটা কোন shape-এ আসবে)** ও **function (যেমন `getPayment()`)** define করেন; **binary conversion gRPC নিজেই সামলায়** |
| **Function-call abstraction** | মনে হয় না API লিখছেন — মনে হয় **function লিখছেন/ডাকছেন** (আলাদা HTTP endpoint লিখতে হয় না) |
| **`.proto` = শুধু একটা data type** | Instructor: "এটা just একটা type যেটাকে proto বলে" — একটা function ডাকলে কী ফেরত আসবে সেটাই define করা। ফাইলটা নিজের hard drive-এ একটা ফাইল |

**ক্লাসের উদাহরণ:**
- **Payment service** একটা function define করে (`getPayment()`); **order service** সেটা ডাকে।
- **Permission service** — কোন service কী করতে পারবে তার permission ঠিক করে; order service permission service-এর function ডাকে।

```mermaid
sequenceDiagram
    participant C as Client
    participant O as Order service
    participant PY as Payment service
    C->>O: REST (JSON) — public API
    O->>PY: gRPC getPayment() — binary (.proto schema)
    PY-->>O: binary response
    O-->>C: REST response — client-কে JSON-ই দিতে হয়
```

> 🗣 **Q&A (Speaker 4):** *"Order service ভেতরে gRPC দিয়ে ডেটা আনছে, কিন্তু client-কে তো response JSON-ই দিতে হবে?"* — Instructor: **হ্যাঁ।** Client-facing response JSON; **internal communication-এ JSON দরকার নেই।**
> 🗣 **Q&A (Speaker 7):** *".proto file service কীভাবে ব্যবহার করে? Permission service-এর ডেটা আমার DB update/সিদ্ধান্তে কীভাবে কাজে লাগে?"* — Instructor: এটা চাওয়া মানে **রূপান্তরিত হয়ে আপনার দরকারি value হয়ে আসে**; ভালো বুঝতে নিজে একটা gRPC service বানান — তাই lab (§12)।
> 🗣 **Q&A (Speaker 7):** *".proto parse করতে হয় না?"* — Instructor: "সবকিছুই তো file" — প্রতিটা approach-এই কিছু ফাইল parse হয়; তারপর প্রশ্ন তুলেছেন: *binary parse বেশি সময় নেয়, নাকি binary parse করে JSON-এ convert করা?* (তার পরের বাক্য transcript-এ কাটা — সরাসরি উত্তর রেকর্ডে নেই; তবে সারমর্ম: JSON-এ রূপান্তরই বাড়তি খরচ, [§9.3](#93-grpc-কেন-এত-fast))।

### 9.3 gRPC কেন এত Fast?

1. **Smaller payload** — binary, JSON text-এর চেয়ে অনেক ছোট।
2. **JSON parsing/serialization overhead নেই** — binary ↔ human-readable JSON বারবার convert করতে হয় না।
3. **Scale-এর প্রভাব** — Google-এর মতো বিশাল microservice-এ **কোটি কোটি (millions) internal call** একসাথে; প্রতিটায় **1 ms** বাঁচলেও বিশাল লাভ। তাই Google internal communication gRPC-তে সরিয়েছে।
4. **ক্লাসের তুলনা:** REST-এ সময় X, GraphQL-এ X, gRPC-তে অনেক কম — কারণ package ছোট।
- বাড়তি জটিলতা: `.proto` আলাদা করে configure/support করতে হয়।

> 🟦 **Supplementary — ছোট সংখ্যায় দেখুন:** একই message JSON-এ **57 bytes**, hand-encoded Protobuf-এ **17 bytes** (এই উদাহরণে ≈ 70% ছোট) — যাচাই করা: [§13.2](#132-size-demojs--json-বনাম-protocol-buffers-size)।

### 9.4 Polyglot Services ও Polyglot Databases

- **Polyglot service:** একটা distributed system-এ একাধিক ভাষার service একসাথে — একটা **Go**, একটা **Java**, একটা **Python/Node.js**। (Google এভাবে।)
- **Polyglot database:** একই system-এ বিভিন্ন কাজের জন্য একাধিক DB — যেমন **Netflix**-এ **Cassandra** ও **MySQL**, প্রতিটা নিজ নিজ purpose-এ।
- **REST দিয়ে করলে:** প্রতিটা service-এ আলাদা API ও REST **client** লিখতে হতো। Browser-এ REST client built-in; কিন্তু **Node.js backend-এ built-in নেই — আলাদা library install** করতে হয়। যেমন permission service REST API define করবে, order service-এ REST client লাগবে।
- **gRPC-তে:** শুধু `.proto` function definition দিয়ে বিভিন্ন ভাষার service-এর মধ্যে দ্রুত ও **streaming** communication সহজ।

### 9.5 gRPC-র অসুবিধা ও কখন ব্যবহার করবেন না

| # | সমস্যা | ব্যাখ্যা |
|:-:|--------|----------|
| 1 | **Browser natively সাপোর্ট করে না** | তাই public/client-facing API-তে সাধারণত gRPC নয় (Public API = JSON; gRPC = protobuf binary) |
| 2 | **Debug কঠিন** | ডেটা binary — DevTools-এর Network tab-এ JSON-এর মতো পড়া যায় না (browser আলাদা set up/native support লাগত) |
| 3 | **HTTP caching নেই** | তবে internal service communication-এ সাধারণত caching লাগে না — *"caching লাগে client-কে serve করার জন্য"* |

> 🟦 **Supplementary:** browser-এর জন্য gRPC-Web নামে আলাদা বিকল্প আছে — ক্লাসে আসেনি।

---

## 10. Real-Time Communication: SSE, WebSocket, WebRTC

REST ও GraphQL-এ **request → response → request → response** — প্রতিটা update-এর জন্য **১টা নতুন request**।

![REST = 1 new request; বিকল্প: SSE, WebSocket, WebRTC](raw%20content/9.png)

*Screenshot 9 — Instructor-এর whiteboard: **"REST ⇒ 1 new request"** (প্রতি update-এ), আর যেখানে continuous real-time ডেটা দরকার সেখানে তিনটা বিকল্প: **Server-Sent Events (SSE), WebSocket, WebRTC**।*

### 10.1 সমস্যা: Polling

> একটা **Stock Market Dashboard** বা **Live Cricket/Football Commentary** dashboard — প্রতি সেকেন্ডে ডেটা বদলাচ্ছে।

- REST দিয়ে করলে client-কে **বারবার** (যেমন **প্রতি ১০ সেকেন্ড পরপর**) request পাঠাতে হয় — একে **Polling** বলে। ফলে প্রচুর অপ্রয়োজনীয় REST call।

### 10.2 Server-Sent Events (SSE)

- **কীভাবে:** Client **একবার** connect-এর request পাঠায়; Server response দেয় কিন্তু **connection close করে না** — একই খোলা connection দিয়ে server **ক্রমাগত** ডেটা পাঠাতে থাকে।
- **One-way:** connect হওয়ার পর সবসময় **শুধু Server → Client**।
- **Auto-reconnect:** connection কোনো কারণে ড্রপ করলে ব্রাউজারের built-in **`EventSource` API** আপনা-আপনি আবার connect করে।
- **উদাহরণ (ক্লাস):** live cricket commentary/score — server-এ প্রতি সেকেন্ডে নতুন ডেটা তৈরি হয়; REST-এ বহুবার call করতে হতো। *(Instructor প্রথমে "football" বলে পরে cricket ধরেছেন; lecture note দুটোই লিখেছে।)*

```mermaid
sequenceDiagram
    participant C as Client (EventSource)
    participant S as Server
    rect rgb(255,240,240)
    Note over C,S: Polling (REST) — প্রতিবার নতুন request
    C->>S: GET (update আছে?)
    S-->>C: response, connection শেষ
    Note over C: ~১০ সেকেন্ড পর
    C->>S: GET আবার ...
    end
    rect rgb(235,250,240)
    Note over C,S: SSE — একটা খোলা connection, server পাঠাতে থাকে
    C->>S: GET (একবার connect)
    S-->>C: update 1
    S-->>C: update 2
    S-->>C: update 3 ...
    Note over C,S: drop হলে EventSource নিজে reconnect করে
    end
```

### 10.3 WebSocket

- **Two-way (full-duplex):** এখানেও একটা **continuous connection** ("socket = pipeline"), কিন্তু **Client ↔ Server দুই দিকেই** সমানভাবে ডেটা যায়।
- **Use cases:** **Chat application** (আমি পাঠাচ্ছি আবার অন্যজনেরটা পাচ্ছি), **multiplayer game**, **live collaborative dashboard**।
- ডেটা client-থেকে server-এ যায় (client A chat পাঠালো) এবং অন্য client-এর chat-ও ফিরে আসতে হয়।

![SSE (ওপরে, one-way, EventSource API auto-reconnect) বনাম WebSocket (নিচে, two-way)](raw%20content/10.png)

*Screenshot 10 — **ওপরে SSE:** Client ← Server শুধু এক দিকে ("oneway"), নিচে লেখা **"EventSource API auto-reconnect"**। **নিচে WebSocket:** Client ↔ Server "two-way"।*

### 10.4 Resource Cost — কেন অযথা ব্যবহার করবেন না

| | Connection | Resource |
|---|------------|----------|
| **REST** | response এলেই connection শেষ | resource **ছেড়ে দেয়** |
| **SSE** | খোলা থাকে | Client ও Server **দুই পাশেই resource ধরে রাখে** |
| **WebSocket** | খোলা থাকে (দ্বিমুখী) | আরও expensive — SSE ও REST-এর চেয়ে বেশি |

> **নিয়ম (instructor):** শুধু **one-way** continuous update লাগলে **SSE**। **দুই দিক থেকেই** continuous ডেটা লাগলেই কেবল **WebSocket**।

### 10.5 WebRTC (Web Real-Time Communication)

![WebRTC: Client-গুলো প্রথমে Server-এর সাথে যোগাযোগ করে, তারপর পরস্পরের সাথে সরাসরি](raw%20content/11.png)

*Screenshot 11 — Whiteboard শিরোনাম **"WebRTC peer-to-peer"**: কয়েকটা **Client** ও একটা **Server**। Client-গুলো Server-এর সাথে তীর দিয়ে যুক্ত (শুরুর সমন্বয়), আর Client ↔ Client-এর মধ্যে সরাসরি তীর (পরের ডেটা)।*

| বিষয় | ব্যাখ্যা |
|-------|----------|
| **Peer-to-Peer (P2P)** | একাধিক **Client**-এর মধ্যে **Server-এর মধ্যস্থতা ছাড়া** সরাসরি ডেটা |
| **কেন লাগে? (Zoom উদাহরণ)** | Video/audio ডেটা text-এর চেয়ে অনেক বড়। সবার audio/video যদি server হয়ে ঘোরে → **latency বাড়ে** (আমার voice → server → আপনি; আপনারটা → server → আমি) এবং server-এ **মাকড়সার জালের মতো** বিশাল load। Client-to-client হলে server-এর চাপ কমে, latency সর্বনিম্ন |
| **Use cases** | Real-time audio/video call; **P2P file transfer** (যেমন Apple **AirDrop** ধরনের) |
| **UDP, TCP নয়** | REST, SSE, WebSocket সবই **TCP**; WebRTC **UDP**। কারণ live call-এ পুরনো dropped packet-এর নিশ্চয়তার চেয়ে **দ্রুত ও নিরবচ্ছিন্ন stream** বেশি জরুরি |
| **Setup জটিল** | প্রতিটা connection-এর জন্য আলাদা **Signaling** server; এবং **NAT** (আগের ক্লাসে পড়ানো) নিয়ন্ত্রণ/পার হওয়ার ব্যবস্থা — আলাদা system লাগে |
| **কবে লাগে** | সাধারণ system design-এ প্রায় আসেই না — যদি না **specialized requirement** (peer-to-peer real-time audio/video) থাকে |

```mermaid
sequenceDiagram
    participant A as Client A
    participant S as Signaling server
    participant B as Client B
    A->>S: আমি B-এর সাথে connect করতে চাই (signaling)
    S->>B: A-এর তথ্য
    B-->>S: উত্তর
    S-->>A: B-এর তথ্য
    Note over A,B: NAT পার হওয়ার ব্যবস্থা (আগের ক্লাসের NAT)
    A<-->B: ভারী audio/video ডেটা সরাসরি (UDP) — server ছাড়া
```

> 🔗 NAT, port ও UDP-র ভিত্তি: [Module 3 – Behind the network](../1%20-%20Behind%20the%20network/README.md) ও [Module 2](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md)।
> 🟦 **Supplementary:** বাস্তবে signaling-এর পরে NAT পার হতে **STUN/TURN/ICE** নামের প্রযুক্তি ব্যবহার হয় — ক্লাসে নাম আসেনি।

---

## 11. Protocol Comparison & Selection Hierarchy

### 11.1 সহজ ক্রম (instructor)

> সাধারণ কাজ → **REST** · শুধু server থেকে ঘনঘন একমুখী আপডেট → **SSE** · দুই দিকেই real-time → **WebSocket** · সরাসরি P2P audio/video → **WebRTC**। (আর internal service call → **gRPC**; একাধিক frontend/N+1 → **GraphQL**।)

### 11.2 তুলনা-টেবিল (lecture note)

| Protocol | Transport / Format | Direction / Flow | Caching | Best use cases |
|----------|--------------------|------------------|:-------:|----------------|
| **REST** | HTTP (1.1 / 2) over TCP · **JSON** | Request → Response (প্রতি update-এ ১টা নতুন request) | **চমৎকার** (GET / CDN) | সাধারণ client–server API, CRUD, public content, interview (99% default) |
| **GraphQL** | HTTP (POST) over TCP · JSON + Query Schema | Single endpoint, client-defined fields | কঠিন (POST query) | একাধিক frontend (Web/iOS/Android/TV); N+1 ও over-fetching এড়ানো |
| **gRPC** | HTTP/2 over TCP · **Protobuf (`.proto` binary)** | Service-to-service, RPC / streaming | Built-in নেই (দরকারও নেই) | Internal microservice, polyglot service (Go/Java/Python/Node), ultra-low latency |
| **SSE** | HTTP over TCP · Text event stream | **One-way** (Server → Client) | নেই | Live stock ticker, sports commentary/score, notification (auto-reconnect) |
| **WebSocket** | TCP socket pipeline · Text / Binary | **Two-way (full-duplex)** | নেই | Chat, multiplayer game, collaborative live dashboard |
| **WebRTC** | **UDP** (+ Signaling & NAT traversal) | **Peer-to-Peer** (Client ↔ Client) | নেই | Real-time video/audio call, P2P file transfer |

### 11.3 Decision checklist

```mermaid
flowchart TD
    Q1{"Public / browser-facing?"} -- হ্যাঁ --> Q2{"Real-time continuous?"}
    Q1 -- "না (internal)" --> GRPC["gRPC"]
    Q2 -- না --> Q3{"অনেক ধরনের frontend +<br/>N+1/over-fetching সমস্যা?"}
    Q3 -- না --> REST["REST"]
    Q3 -- হ্যাঁ --> GQL["GraphQL (cost-benefit দেখে)"]
    Q2 -- হ্যাঁ --> Q4{"দুই দিকে?"}
    Q4 -- "না, শুধু server→client" --> SSE["SSE"]
    Q4 -- হ্যাঁ --> Q5{"Client↔Client audio/video?"}
    Q5 -- হ্যাঁ --> RTC["WebRTC"]
    Q5 -- না --> WS["WebSocket"]
```

---

## 12. Practical Lab: REST API vs gRPC (Node.js)

> ⚠️ এই directory-তে **lab-এর নিজস্ব text/code নেই** — শুধু instructor-এর বর্ণনা ও lecture note আছে। তাই নিচে শুধু ততটুকু যা ক্লাসে বলা হয়েছে; lab-এর কোড বানিয়ে দেওয়া হয়নি।

### 12.1 Lab কী করে?

- একটা **JavaScript / Node.js service**-এর ভেতরে **একই সাথে REST API ও gRPC — দুটোই offer** করা হয়; দুটোর request করে দেখা হয়।
- উদ্দেশ্য: **Protobuf নিয়ে সব confusion দূর করা** এবং **দুটোর latency difference সরাসরি মাপা**।
- Lab page-এ diagram, `.proto` ফাইলের syntax-এর উদাহরণ এবং শেষে request/latency-র command আছে (instructor screen-এ দেখিয়েছেন)।
- `.proto` ফাইলে সংজ্ঞায়িত থাকে: communication-এর **schema** — request কেমন হবে, response কেমন যাবে।

### 12.2 কীভাবে চালাবেন (instructor-এর নির্দেশ)

1. **নিজের PC-তে** অথবা lab-এর **browser-based VS Code**-এ কাজ করুন (দুটোর terminal একই)।
2. `code` ফোল্ডারে গিয়ে **নতুন folder ও ফাইল** বানান — lab নির্দেশ করে `proto/user.proto`। *(transcript-এ নাম "photo"/"user.photo" শোনা গেছে — অস্পষ্ট; lecture note-এ `proto/user.proto`।)*
3. Lab যেখানে যা paste করতে বলে, সেখানে সেটা paste করুন।
4. Terminal-এ command চালিয়ে test করুন।
5. **শেষে latency command** চালিয়ে REST আর gRPC-র সময় তুলনা করুন (ফলাফল আপনার মেশিনের ওপর নির্ভর)।

> 💡 **Instructor-এর পরামর্শ:** **সবটা একবারে paste করবেন না — একটু একটু করে copy করুন**, যাতে প্রতিটা অংশ বোঝা যায়। (আজকের আলোচনা থেকে বুঝে নেওয়ার কথা কী communication হচ্ছে — diagram দেওয়া আছে।) *Lab মূলত REST API লেখা, তার সাথে gRPC যোগ।*

### 12.3 Node.js কেন? — Q&A

- ছাত্র: Node.js কেন, Python-এ কি সুবিধা?
- Instructor: **কোনো বিশেষ সুবিধা নেই** — সহজ demo-র জন্য Node.js। চাইলে পুরো project বুঝে **ChatGPT/AI-র সাহায্যে Python-এ রূপান্তর** করে practice করুন ("I did this project, please do it in Python" বলে)।

---

## 13. Hands-On Examples (Supplementary, verified)

> 🟦 **Supplementary** — নিচের দুইটা উদাহরণ **ক্লাসের lab-এর নয়**; ক্লাসের ধারণাগুলো (REST convention, SSE, gRPC-র binary payload) নিজে চালিয়ে দেখার জন্য যোগ করা। দুটোই **Node.js v24 / Windows**-এ চালিয়ে output যাচাই করা (কোনো external package নেই)।

### 13.1 `api-demo.js` — REST convention + SSE

```js
"use strict";
// Supplementary demo (NOT from the lecture): REST conventions + a Server-Sent Events stream.
const http = require("node:http");

const users = [
  { id: 1, name: "Rafi",  email: "rafi@example.com",  address: "Dhaka" },
  { id: 2, name: "Nila",  email: "nila@example.com",  address: "Khulna" },
  { id: 3, name: "Tariq", email: "tariq@example.com", address: "Sylhet" },
];
let nextId = 4;

const json = (res, status, body) => {
  const data = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) });
  res.end(data);
};
const readBody = (req) => new Promise((ok) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => ok(b ? JSON.parse(b) : {})); });

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const parts = url.pathname.split("/").filter(Boolean);   // /api/v1/users/2 -> ["api","v1","users","2"]
  if (parts[0] !== "api" || parts[1] !== "v1") return json(res, 404, { error: "unknown version" });
  const [, , resource, id] = parts;

  // ---- SSE: one long-lived response, server -> client only ----
  if (req.method === "GET" && resource === "events") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    let n = 0;
    const t = setInterval(() => res.write(`data: ${JSON.stringify({ tick: ++n })}\n\n`), 300);
    req.on("close", () => clearInterval(t));               // client went away -> stop (frees the resources)
    return;
  }

  // ---- REST: noun in the URL, verb in the HTTP method ----
  if (resource === "users") {
    if (req.method === "GET" && !id) {                       // GET /users?page=1&limit=2
      const page = Number(url.searchParams.get("page") ?? 1);
      const limit = Number(url.searchParams.get("limit") ?? users.length);
      return json(res, 200, users.slice((page - 1) * limit, page * limit));
    }
    if (req.method === "GET" && id) {                        // GET /users/{user_id}
      const u = users.find((x) => x.id === Number(id));
      return u ? json(res, 200, u) : json(res, 404, { error: "user not found" });
    }
    if (req.method === "POST" && !id) {                      // POST /users   body: {email,name,address}
      const { email, name, address } = await readBody(req);
      const u = { id: nextId++, name, email, address };
      users.push(u);
      return json(res, 201, u);
    }
    if (req.method === "DELETE" && id) {                     // DELETE /users/{user_id}
      const i = users.findIndex((x) => x.id === Number(id));
      if (i < 0) return json(res, 404, { error: "user not found" });
      users.splice(i, 1);
      res.writeHead(204); return res.end();
    }
  }
  json(res, 404, { error: "no such route" });
}).listen(Number(process.env.PORT) || 3100, () => console.log("demo on :" + (process.env.PORT || 3100)));
```

**কোড কী করে — লাইন ধরে:**

| Code | কী করে | ক্লাসের কোন ধারণা |
|------|--------|--------------------|
| `parts = pathname.split("/")` ও `parts[0..1] !== "api","v1"` | URL ভেঙে `api`/`v1`/resource/id বের করে; ভুল version → `404` | **Base URL + versioning** (`/api/v1/…`) |
| `resource === "users"` | resource = **noun** | "Resource (noun)" — `users` |
| `GET` + `!id` + `searchParams.get("page"/"limit")` | list; `page`/`limit` query parameter দিয়ে slice | **Pagination** (`GET /users?page=1&limit=2`) |
| `GET` + `id` | নির্দিষ্ট user; না পেলে `404` | `GET users/{user_id}` |
| `POST` + `readBody` | body থেকে `{email,name,address}` পড়ে নতুন user, `201 Created` | `POST users/` + **request body** |
| `DELETE` + `id` | মুছে `204 No Content`; না থাকলে `404` | `DELETE users/{user_id}` |
| `events` branch: `text/event-stream`, `res.write(...)` প্রতি ৩০০ ms, `res.end()` **কখনো ডাকা হয় না** | **একটাই response খোলা রেখে** server বারবার লেখে | **SSE** — connection close হয় না, one-way server → client |
| `req.on("close", clearInterval)` | client চলে গেলে timer থামে | খোলা connection **resource ধরে রাখে** — তাই cleanup জরুরি (§10.4) |
| ❌ `/getUser`-ধরনের route **নেই** | সব action = HTTP method | **Noun, not verb** best practice |

**চালানো:**

```bash
PORT=3101 node api-demo.js            # Terminal A
B=localhost:3101/api/v1               # Terminal B
curl -s "$B/users?page=1&limit=2"
curl -s "$B/users/2"
curl -s -i -X POST "$B/users" -H "Content-Type: application/json" -d '{"email":"mina@example.com","name":"Mina","address":"Rajshahi"}'
curl -s -i -X DELETE "$B/users/1"
curl -s -i "$B/users/99"
curl -s -N -i --max-time 2 "$B/events"      # SSE: -N = buffering বন্ধ, --max-time 2 = ২ সেকেন্ড পর কেটে দাও
```

**Expected output (আসল run):**

```text
GET /users?page=1&limit=2   →  [{"id":1,"name":"Rafi",…},{"id":2,"name":"Nila",…}]            (২টা user)
GET /users/2                →  {"id":2,"name":"Nila","email":"nila@example.com","address":"Khulna"}
POST /users                 →  HTTP/1.1 201 Created   {"id":4,"name":"Mina","email":"mina@example.com","address":"Rajshahi"}
DELETE /users/1             →  HTTP/1.1 204 No Content
GET /users/99               →  HTTP/1.1 404 Not Found {"error":"user not found"}

GET /events (SSE)           →  HTTP/1.1 200 OK
                               Content-Type: text/event-stream
                               Cache-Control: no-cache
                               Transfer-Encoding: chunked

                               data: {"tick":1}

                               data: {"tick":2}

                               data: {"tick":3}      ← connection খোলা, প্রতি ~৩০০ ms-এ নতুন event
```

**ফলাফল কী বোঝায়:**
- **REST:** প্রতিটা call → একটা response → শেষ (connection resource ছেড়ে দেয়)।
- **SSE:** `Transfer-Encoding: chunked` + response কখনো শেষ হয় না → **একটা request, অনেক update** — polling-এর বদলে। `-N` না দিলে curl output জমিয়ে রাখত।
- **Browser-এ** একই endpoint-এ `new EventSource(url)` ব্যবহার করলে drop হলে নিজে reconnect করবে (server `retry:` field দিয়ে delay পরামর্শ দিতে পারে) — *(এটা আমরা browser-এ চালাইনি; ক্লাসে বলা `EventSource` auto-reconnect-এর কথা)*।

### 13.2 `size-demo.js` — JSON বনাম Protocol Buffers size

একই message — `{ order_id: "o-1001", status: "PAID", amount_cents: 2599 }` — প্রথমে JSON text, তারপর Protobuf wire format-এ হাতে encode।

```js
"use strict";
// Supplementary demo (NOT from the lecture): the same message as JSON text vs a hand-encoded Protocol Buffers binary.
const msg = { order_id: "o-1001", status: "PAID", amount_cents: 2599 };

const json = Buffer.from(JSON.stringify(msg));

// protobuf wire format for:  message Payment { string order_id = 1; string status = 2; int64 amount_cents = 3; }
const varint = (n) => { const out = []; while (n > 127) { out.push((n & 127) | 128); n >>>= 7; } out.push(n); return Buffer.from(out); };
const str = (field, s) => Buffer.concat([varint((field << 3) | 2), varint(Buffer.byteLength(s)), Buffer.from(s)]);   // wire type 2 = length-delimited
const num = (field, n) => Buffer.concat([varint((field << 3) | 0), varint(n)]);                                       // wire type 0 = varint
const pb = Buffer.concat([str(1, msg.order_id), str(2, msg.status), num(3, msg.amount_cents)]);

console.log("JSON    :", json.length, "bytes ->", json.toString());
console.log("protobuf:", pb.length, "bytes ->", pb.toString("hex").replace(/(..)/g, "$1 ").trim());
console.log(`binary is ${(100 - (pb.length / json.length) * 100).toFixed(0)}% smaller here (no field names on the wire, numbers as varints)`);
```

**Output (আসল run):**

```text
JSON    : 57 bytes -> {"order_id":"o-1001","status":"PAID","amount_cents":2599}
protobuf: 17 bytes -> 0a 06 6f 2d 31 30 30 31 12 04 50 41 49 44 18 a7 14
binary is 70% smaller here (no field names on the wire, numbers as varints)
```

**Byte-গুলো কী:**

| Bytes | অর্থ |
|-------|------|
| `0a 06 6f 2d 31 30 30 31` | field **1** (`order_id`), length-delimited (`0a` = field 1, wire type 2), length `06`, তারপর `"o-1001"` |
| `12 04 50 41 49 44` | field **2** (`status`), length `04`, `"PAID"` |
| `18 a7 14` | field **3** (`amount_cents`), varint: `2599` = `a7 14` |

**শিক্ষা:** JSON-এ প্রতিবার **field-এর নাম** (`"order_id"`, `"status"` …) text হয়ে যায়; Protobuf-এ নাম নয়, শুধু **field-নম্বর + value** — তাই ছোট। আর `.proto` ফাইল দুই পক্ষের কাছেই থাকে বলে দুই পক্ষ জানে `1` মানে কোন field। (এজন্যই `.proto` schema ছাড়া binary পড়া যায় না — gRPC-র "debug কঠিন" সমস্যা।)

> ⚠️ সীমাবদ্ধতা: এটা **একটা ছোট message-এর** হিসাব — "70% ছোট" সবজায়গায় সত্য নয়। বাস্তব gRPC আরও কিছু framing/HTTP/2 overhead যোগ করে।

### 13.3 🟦 Illustrative `.proto` (চালানো হয়নি)

ক্লাসে বলা হয়েছে `.proto`-তে **schema ও function** define করতে হয়। নিচে সেই ধারণার একটা **নমুনা** (lab-এর ফাইল নয়; কোনো compiler/server-এ চালানো হয়নি):

```proto
syntax = "proto3";

package payment;

// "function define করা" — ক্লাসের getPayment() ধারণা
service PaymentService {
  rpc GetPayment (GetPaymentRequest) returns (GetPaymentResponse);
}

// "data type define করা" — কোন shape-এ ডেটা আসবে/যাবে
message GetPaymentRequest  { string order_id = 1; }
message GetPaymentResponse { string order_id = 1; string status = 2; int64 amount_cents = 3; }
```

| অংশ | কাজ |
|-----|-----|
| `syntax = "proto3"` | Protobuf version |
| `service … { rpc … }` | **function (remote procedure)** — order service যা ডাকে |
| `message … { … = 1; }` | **data type**; `= 1, 2, 3` = wire-এ ব্যবহৃত **field-নম্বর** (§13.2-এর `0a`, `12`, `18`) |

---

## 14. Command & Tool Breakdown

| Tool / Command | কী করে | কোথায় ব্যবহার |
|----------------|--------|-----------------|
| **Chrome DevTools → Network → Fetch/XHR** | frontend-এর REST call দেখায়; Preview/Response ট্যাবে JSON | REST debugging (Screenshot 2–3) |
| **Excalidraw** | ক্লাসে diagram আঁকার tool *(ছবিতে `app.excalidraw.com` দেখা যায়)* | whiteboard + demo app |
| `curl -s URL` | silent GET | §13 |
| `curl -i` | response header সহ | status line / `Content-Type` দেখতে |
| `curl -X POST -H "Content-Type: application/json" -d '{…}'` | JSON body সহ POST | নতুন user তৈরি |
| `curl -N` | output buffering বন্ধ | **SSE** stream সাথে সাথে দেখতে |
| `curl --max-time 2` | ২ সেকেন্ড পর কেটে দাও | চিরস্থায়ী SSE connection বন্ধ করতে |
| `node api-demo.js` / `node size-demo.js` | supplementary demo | §13 |
| **Lab: VS Code (browser)** | lab code লিখে চালানো | §12 |
| `.proto` ফাইল | gRPC schema/function | §9, §12 |

> **Windows:** PowerShell-এ `curl` আসলে `Invoke-WebRequest`-এর alias — `curl.exe` ব্যবহার করুন, বা Git Bash।

---

## 15. Common Mistakes, Errors & Solutions

| # | ভুল / সমস্যা | কেন সমস্যা | সমাধান |
|---|---------------|------------|--------|
| 1 | URL-এ verb: `/getUser`, `/createOrder` | convention-বিরুদ্ধ; interview-এ খারাপ impression | **Noun + HTTP method**: `GET users/{id}`, `POST orders` |
| 2 | `POST` দিয়ে get/update/delete | কাজ করে, কিন্তু REST convention নয়; cache হয় না | সঠিক verb (`GET`/`PUT`/`PATCH`/`DELETE`) |
| 3 | **GET-এ body** পাঠানো | GET শুধু URL; body নেই | filter/sort/page → **query parameter** |
| 4 | জটিল nested filter query parameter-এ | URL বিশাল, debug কঠিন | (REST-এ) POST body-তে JSON filter — কিন্তু "not good practice"; বিকল্প GraphQL / `QUERY` method |
| 5 | প্রতি user-এর জন্য আলাদা `GET` (N+1) | বহু TCP connection / round trip | **bulk endpoint** বা GraphQL |
| 6 | Over-fetching (পুরো user object, শুধু name লাগে) | latency বাড়ে, tail latency (p99) খারাপ | GraphQL, বা প্রয়োজনভিত্তিক endpoint |
| 7 | Latency **average** দিয়ে মাপা | ধীর ১% লুকায় | **p99 / percentile** |
| 8 | **Public/browser API-তে gRPC** | browser natively বুঝে না; debug কঠিন | public → REST/GraphQL; internal → gRPC |
| 9 | সব জায়গায় **WebSocket** ("কঠিন নয় তাই") | দুই পাশেই resource ধরে রাখে — expensive | one-way হলে **SSE**; সাধারণ হলে **REST** |
| 10 | Polling (প্রতি ১০ সেকেন্ডে REST) live data-র জন্য | অসংখ্য অপ্রয়োজনীয় call | **SSE** (বা দুই-দিকে হলে WebSocket) |
| 11 | বড় REST system অবিবেচকের মতো GraphQL-এ migrate | মাসের পর মাস feature বন্ধ, বেতন চলছে | **cost-benefit analysis**; Shopify-র মতো dynamic query জরুরি হলে তবেই |
| 12 | GraphQL-এ সহজ HTTP caching আশা করা | POST + custom query → CDN/browser cache কঠিন | public/cache-heavy content-এ REST |
| 13 | gRPC-র response client-কে সরাসরি দেওয়া | client JSON চায় | gateway/service-কে JSON-এ রূপান্তর |
| 14 | API version না রাখা | breaking change-এ পুরোনো client ভাঙে | `/api/v1/`, `/api/v2/` |
| 15 | SSE-র server-এ client-disconnect হ্যান্ডল না করা | খোলা connection ও timer leak (resource) | `close` event-এ cleanup (§13.1) |
| 16 | `curl` SSE-তে কিছুই না দেখা | output buffering | `curl -N` |
| 17 | PowerShell-এ `curl -d '{…}'` ভাঙা | `curl` = `Invoke-WebRequest` | `curl.exe` বা Git Bash |

---

## 16. Best Practices

**REST (ক্লাসের):**
1. **Resource = noun** (`users`, `orders`, `restaurants`); action = **HTTP verb**।
2. **Base URL + version** (`/api/v1/…`)।
3. URL **consistent ও noun-ভিত্তিক**; nested হলে `users/{user_id}/orders`, standalone হলে `orders/{order_id}`।
4. **Pagination/filter/sort = query parameter** (`?page=1&limit=2`, `?cuisine=thai&sort=…`)।
5. Convention মানুন — interview-এ real-world জ্ঞান দেখায়।

**Protocol নির্বাচন:**
6. **Default REST**; বিশেষ কারণ থাকলে তবেই অন্য protocol।
7. **একাধিক frontend / N+1 সমস্যা** → GraphQL বিবেচনা (cost-benefit সহ)।
8. **Internal service-to-service** → gRPC; **public** → REST/GraphQL।
9. **One-way live** → SSE; **two-way** → WebSocket; **P2P audio/video** → WebRTC।
10. দীর্ঘস্থায়ী connection (SSE/WebSocket) **resource খরচ** — প্রয়োজন ছাড়া নয়।

**Measurement ও শেখা:**
11. Latency **p99** দিয়ে মাপুন, average নয়।
12. Lab **একটু একটু করে** করুন; আটকালে TA-কে জানান; AI দিয়ে ছোট ছোট অংশ বুঝে নিন।
13. প্রতিটা module শেষে **নিজের ভাষায় blog** লিখুন।

---

## 17. Real-World Applications

| উদাহরণ (ক্লাস) | কোন protocol / সিদ্ধান্ত |
|-----------------|--------------------------|
| **Excalidraw** frontend → backend (`workspaces`, `collections`, `user`, `contents` …) | **REST + JSON**; DevTools-এ দেখা যায় |
| **Facebook mobile app** | N+1 round trip সমস্যা → **GraphQL**-এর জন্ম |
| **Shopify** (e-commerce) | dynamic query দরকার → ধীরে ধীরে **পুরো GraphQL** |
| **Instructor-এর নিজের team** | জটিল filter-এ **POST body** → পরে **GraphQL** |
| **Google** microservices | internal call-এ **gRPC**; polyglot (Go/Java/Python) |
| **Netflix** | **Polyglot database** — Cassandra ও MySQL |
| **Stock market dashboard / live cricket-football commentary** | **SSE** |
| **Chat app, multiplayer game, collaborative live dashboard** | **WebSocket** |
| **Zoom / video call, Apple AirDrop-ধরনের transfer** | **WebRTC** (P2P, UDP) |
| **Public content + CDN** | **REST** (GET cache) |

---

## 18. Related Concepts & Connections

| ধারণা | সম্পর্ক |
|-------|---------|
| **Networking (L3/L4/L7), IP, port, socket** | REST/GraphQL = L7; TCP/UDP = L4; socket = IP+port → [Module 2](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md), [Module 3](../1%20-%20Behind%20the%20network/README.md) |
| **NAT** | WebRTC-র NAT traversal → [Module 3 §8](../1%20-%20Behind%20the%20network/README.md) |
| **TCP বনাম UDP** | REST/SSE/WebSocket = TCP; WebRTC = UDP → Module 2 |
| **API Gateway / Load Balancer** | external request route; reject; microservice-এর সামনের দরজা (§9.1) |
| **Delivery Framework — API design ধাপ** | interview-র step 3 (5–7 মিনিট): `POST /orders`, `GET /restaurants` → [Module 1](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md); REST vs RPC-র প্রাথমিক ধারণা (REST user-facing, RPC internal) সেখানেই এসেছিল |
| **Latency / p99 / monitoring** | Milestone 6 (observability) |
| **Docker / Kubernetes / microservices** | Milestone 4; gRPC-র প্রধান জায়গা |
| **Stateless REST, WebSocket-এর persistent connection** | Module 2 §4.7 |
| **Partial failure** | GraphQL-এর drawback; Lab 2 → [Hello, Distributed System](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/Lab/Hello%2C%20Distributed%20System/README.md) |
| **CAP theorem** | পরের class-এর সম্ভাব্য বিষয় (instructor, syllabus দেখে নিশ্চিত করবেন) |

---

## 19. Interview Questions & Answers

### 🟢 Beginner

**Q1. Protocol কী?**
**A:** A set of rules — দুই পক্ষ কীভাবে যোগাযোগ করবে তার নিয়ম। যেমন TCP ঠিক করে packet কীভাবে যাবে, port কীভাবে assign হবে; HTTP ঠিক করে request/response-এর structure।

**Q2. Socket কী?**
**A:** IP + Port মিলে তৈরি — দুই host-এর মধ্যে communication pipe।

**Q3. REST কোন OSI layer-এ? কেন?**
**A:** Layer 7 (Application) — কারণ দুই *application* একে অপরের সাথে কথা বলছে। REST HTTP-র ওপর তৈরি।

**Q4. REST কেন এত popular এবং interview-তে default কেন?**
**A:** বোঝা/implement সহজ, JSON, browser Network tab-এ debug ও server-এ logging সহজ, GET cache হয়। বিশেষ কারণ না থাকলে ~99% ক্ষেত্রে যথেষ্ট; interviewer protocol নিয়ে তেমন মাথা ঘামায় না।

**Q5. HTTP verb-গুলোর কাজ?**
**A:** `GET` আনা, `POST` তৈরি, `PUT`/`PATCH` update, `DELETE` মোছা।

**Q6. REST URL-এ noun না verb? উদাহরণ দিন।**
**A:** Noun। ✅ `GET /users/{user_id}`, `POST /users`; ❌ `/getUser`, `/createOrder`। Action বোঝায় HTTP method।

**Q7. Pagination/filtering কীভাবে পাঠান?**
**A:** Query parameter — `GET /users?page=1&limit=2`, `GET /restaurants?cuisine=thai`। কারণ GET-এ body নেই।

**Q8. SOAP বনাম REST?**
**A:** SOAP XML ব্যবহার করত (আগে জনপ্রিয়, এখন প্রায় নেই); REST JSON।

**Q9. Polling কী ও সমস্যা কী?**
**A:** Client বারবার (যেমন প্রতি ১০ সেকেন্ডে) request পাঠিয়ে নতুন ডেটা আছে কিনা দেখা — প্রচুর অপ্রয়োজনীয় REST call।

### 🟡 Intermediate

**Q10. REST-এর প্রধান drawback কী কী?**
**A:** (১) প্রতি resource-এ আলাদা request → **N+1 round trips**; (২) **fixed schema → over-fetching**; (৩) জটিল/nested filter query parameter-এ অসুবিধাজনক; (৪) নতুন requirement = নতুন endpoint।

**Q11. GraphQL কেন তৈরি? কীভাবে কাজ করে?**
**A:** Facebook mobile-এ N+1 round trip এড়াতে। Single endpoint; client POST-এ schema/query পাঠায়, server শুধু চাওয়া field এক round trip-এ ফেরত দেয় — control frontend-এর হাতে।

**Q12. GraphQL-এর drawback?**
**A:** HTTP/CDN caching কঠিন (POST + custom query); migration cost; নিজে একটা language; partial failure handle জটিল; schema governance।

**Q13. কখন GraphQL, কখন REST?**
**A:** একাধিক ধরনের frontend (Web/iOS/Android/TV) বা dynamic query → GraphQL। Public content ও cache performance জরুরি → REST।

**Q14. Over-fetching-এর মূল সমস্যা bandwidth নাকি latency? কেন p99?**
**A:** সাধারণত latency। Average ধীর ১% লুকায়; p99 সেই tail ধরে — যারা হয়তো আপনার সবচেয়ে active/মূল্যবান user। কম ডেটা → দ্রুত → কম spike।

**Q15. gRPC কী এবং কেন internal call-এ?**
**A:** Google-এর RPC। Binary (Protobuf) — ছোট payload, JSON parsing নেই, scale-এ প্রতি call-এ ms বাঁচে। Internal ডেটা বাইরে যায় না, তাই JSON/header overhead দরকার নেই।

**Q16. `.proto` / Protocol Buffers কী?**
**A:** gRPC-র data type/schema ফাইল (REST-এর JSON-এর মতো)। এতে function ও message shape define হয়; binary conversion gRPC করে — engineer binary লেখেন না।

**Q17. gRPC কেন public API-তে নয়?**
**A:** Browser natively সাপোর্ট করে না; binary হওয়ায় DevTools-এ debug কঠিন; HTTP caching নেই।

**Q18. SSE কী? WebSocket থেকে কীভাবে আলাদা?**
**A:** SSE: একবার connect, connection খোলা, **শুধু Server → Client**, `EventSource` auto-reconnect। WebSocket: **দ্বিমুখী**, বেশি expensive।

### 🔴 Advanced

**Q19. কোন কারণে REST-এও জটিল filter-এর জন্য POST body ব্যবহার করা "not good practice" এবং বিকল্প কী?**
**A:** REST convention-এ POST তৈরির জন্য, GET cache হয় (browser/React Query) আর POST হয় না। বিকল্প: GraphQL, বা নতুন HTTP `QUERY` method (body পাঠানো যায়, কিন্তু cache/টুলিং সাপোর্ট এখনো সীমিত/অনিশ্চিত)।

**Q20. Microservice architecture-এ external ও internal API কীভাবে ভাগ করবেন? (diagram আঁকুন)**
**A:** User → API Gateway (REST/GraphQL, JSON) → order/products service; order → payment/permission service **gRPC (binary, `.proto`)**; response client-কে JSON-এ। Gateway route/reject করে।

**Q21. Polyglot service ও polyglot database কী? gRPC কীভাবে সাহায্য করে?**
**A:** একাধিক ভাষা/DB একই system-এ (Go+Java+Python; Netflix-এ Cassandra+MySQL)। gRPC-তে `.proto` function definition দিয়ে ভাষা-নিরপেক্ষ দ্রুত/streaming যোগাযোগ; REST-এ প্রতি service-এ API ও client লিখতে হতো।

**Q22. SSE/WebSocket কেন "expensive"? কখন ব্যবহার করবেন না?**
**A:** Connection খোলা থাকে বলে client ও server দুই পাশেই resource আটকে থাকে (WebSocket দ্বিমুখী বলে আরও বেশি)। শুধু one-way হলে SSE, সাধারণ হলে REST।

**Q23. WebRTC কেন UDP? কেন জটিল?**
**A:** Live audio/video-তে পুরনো dropped packet-এর চেয়ে দ্রুত stream জরুরি। জটিল: signaling server ও NAT পার হওয়ার ব্যবস্থা লাগে।

**Q24. একটা বড় REST system GraphQL-এ নেওয়ার সিদ্ধান্ত কীভাবে নেবেন?**
**A:** Cost-benefit: migration সময় (feature বন্ধ), team-এর শেখার খরচ, schema governance, caching হারানো — বনাম একাধিক frontend/dynamic query-র লাভ (Shopify-র মতো)। না হলে REST + bulk endpoint।

**Q25. gRPC-তে "binary parse বনাম binary→JSON" নিয়ে কী বোঝেন?**
**A:** প্রতিটা approach-এই schema-ফাইল parse/encode হয়, কিন্তু JSON-এ রূপান্তর (serialization/deserialization) বাড়তি কাজ। gRPC সরাসরি binary ব্যবহার করে সেই রূপান্তর এড়ায় — তাই scale-এ দ্রুত। *(ক্লাসে প্রশ্নটা তোলা হয়েছিল; এটা তার সারাংশ)*

### 🏗️ System Design Interview Perspective

**Q26. Interview-তে API protocol কোনটা বলবেন?**
**A:** সাধারণত REST — সহজ, যথেষ্ট, 99% ক্ষেত্রে। পরে প্রয়োজনভিত্তিক: live update → SSE/WebSocket; internal → gRPC; একাধিক frontend → GraphQL — প্রতিটার trade-off সহ।

**Q27. "Design a live scoreboard" — কী ব্যবহার করবেন?**
**A:** Server-থেকে-client one-way, ঘনঘন update → **SSE** (polling নয়); auto-reconnect সুবিধা। Client থেকে ডেটা পাঠাতে হলে তবেই WebSocket।

**Q28. "Design a chat / multiplayer game" — protocol?**
**A:** দ্বিমুখী continuous → **WebSocket**; resource খরচ (connection ধরে রাখা) হিসাবে রাখুন।

**Q29. "Design Zoom"?**
**A:** Audio/video সব server দিয়ে ঘোরালে latency ও server load বিশাল → **WebRTC (P2P, UDP)** + signaling server + NAT traversal; ভারী stream client-to-client।

**Q30. Delivery Framework-এর API ধাপে protocol প্রসঙ্গ কীভাবে আনবেন?**
**A:** User-facing → REST endpoint (`POST /orders`, `GET /restaurants`); internal service-to-service → RPC/gRPC (দ্রুত, binary); প্রয়োজন হলে real-time-এ SSE/WebSocket — কেন, সেটা latency/resource ব্যাখ্যা করে।

---

## 20. Revision Notes & Cheat Sheet

### 🧠 ৫ মিনিটের revision

1. **Protocol = set of rules; Socket = IP + Port।**
2. **REST = Layer 7, HTTP-র ওপর, JSON**; interview-এ ~**99%** default।
3. **Resource = noun, action = HTTP verb**: `GET users/`, `GET users/{id}`, `POST users/` (body), `PUT/PATCH`, `DELETE`।
4. **Bad:** `/getUser`, `/createOrder`। **Query param:** `?page=1&limit=2`, `?cuisine=thai&sort=…`।
5. **REST drawback:** N+1 round trips · over-fetching/fixed schema · জটিল filter।
6. **GraphQL:** single endpoint, POST schema, client-defined fields → 1 round trip। **Drawback:** cache, migration cost, language, partial failure, schema governance।
7. **p99 > average** — ধীর ১% ধরে।
8. **gRPC:** internal, **binary (Protobuf `.proto`)**, function-call, দ্রুত; ❌ browser/debug/cache।
9. **SSE** one-way (EventSource auto-reconnect) · **WebSocket** two-way (expensive) · **WebRTC** P2P (UDP, signaling+NAT)।
10. **ক্রম:** REST → SSE → WebSocket → WebRTC।

### 📋 Cheat Sheet

```
PROTOCOL = set of rules                 SOCKET = IP + Port  (communication pipe between two hosts)
CLIENT/SERVER = relative                REST = L7, over HTTP, JSON (SOAP = XML, legacy)

REST VERBS   GET fetch · POST create(body) · PUT/PATCH update · DELETE remove
GOOD         GET /api/v1/users · GET /users/{user_id} · GET /users/{user_id}/orders · GET /orders/{order_id}
BAD          /getUser · /createOrder              (verb in URL)
QUERY PARAM  /users?page=1&limit=2 · /restaurants?cuisine=thai&sort=…     (GET has no body)
COMPLEX FILTER → POST + JSON body ("not good practice") · GraphQL · HTTP QUERY (new; cache support unsure)

REST DRAWBACKS   N+1 round trips · over-fetching / fixed schema · endpoint-per-requirement (bulk endpoints)

GRAPHQL   single endpoint · POST schema · client picks fields · 1 round trip
          ✗ caching  ✗ migration cost  ✗ own language  ✗ partial failure  ✗ schema governance
          use: many frontends (Web/iOS/Android/TV) · skip: public + cache-heavy

p99 vs AVERAGE   99/100 fast + 1 slow → avg hides it, p99 catches it (slow user may be best customer)

gRPC      internal service↔service · binary · Protobuf (.proto = schema + functions) · "feels like function call"
          fast: small payload · no JSON parse · millions of calls × 1 ms
          polyglot services (Go/Java/Python/Node) · polyglot DB (Netflix: Cassandra + MySQL)
          ✗ no native browser · ✗ hard to debug · ✗ no HTTP cache (not needed internally)

REAL-TIME   REST polling = 1 new request per update
            SSE        one-way server→client · open connection · EventSource auto-reconnect · TCP
            WebSocket  two-way · expensive (both sides hold resources) · chat/game/collab · TCP
            WebRTC     P2P client↔client · UDP · signaling server + NAT · audio/video, AirDrop-like

PICK ORDER   REST → SSE (one-way live) → WebSocket (two-way) → WebRTC (P2P media);  internal → gRPC;  multi-frontend → GraphQL
```

### ❓ Self-test

- [ ] REST কোন layer-এ এবং কেন?
- [ ] `/getUser`-কে কীভাবে ঠিক করবেন?
- [ ] ১০ জন user-এর details আনতে REST-এ কী সমস্যা?
- [ ] GraphQL-এর ৫টা drawback বলুন।
- [ ] p99 কেন average-এর চেয়ে ভালো?
- [ ] gRPC কেন browser-facing API-তে নয়?
- [ ] SSE বনাম WebSocket কখন কোনটা?
- [ ] WebRTC কেন UDP ও কেন Zoom-এ দরকার?
- [ ] microservice architecture-এ কোথায় REST, কোথায় gRPC — আঁকতে পারেন?

---

## 21. Key Takeaways

1. 📏 **Protocol = rules; socket = IP+port** — সব API এই ভিত্তির ওপর।
2. ✅ **REST = default** (~99% interview) — সহজ, debug-যোগ্য, cache-যোগ্য।
3. 🏷 **Noun in URL, verb in method** — convention মানলে API ব্যবহার সহজ; interview-এ ভালো ছাপ।
4. 🔁 **N+1 round trip ও over-fetching** REST-এর আসল ব্যথা — বিশেষত mobile-এ।
5. 🧩 **GraphQL** = control frontend-এর হাতে; কিন্তু caching, migration cost, governance — **cost-benefit** করে।
6. 📈 **p99** মাপুন — average ধীর ১% লুকায়।
7. ⚙️ **gRPC = internal, binary, function-call**; public API-তে নয়।
8. 📡 **Continuous data:** one-way → **SSE**; two-way → **WebSocket**; P2P media → **WebRTC**।
9. 💸 **Open connection = resource খরচ** — প্রয়োজন ছাড়া SSE/WebSocket নয়।
10. 🧪 **Lab করুন (একটু একটু করে)** — Protobuf-এর confusion কাটে; latency নিজে মাপুন।

---

## 22. Source Notes, Corrections & Open Points

### 22.1 Transcription সংশোধন (প্রসঙ্গ দেখে)

| Transcript-এ | সংশোধন | কারণ |
|--------------|---------|------|
| "recipe", "রেস্ট", "রেস্টেপিআই" | **REST / REST API** | নানা জায়গায় বারবার; প্রসঙ্গ (HTTP, JSON, layer 7) স্পষ্ট |
| "ডট পোটো", "proto.proto" | **`.proto`** | gRPC/Protobuf প্রসঙ্গ |
| "এসএসি / SSC / ACP" | **SSE (Server-Sent Events)** | ক্লাসে full form বলা হয়েছে |
| "N1 round trip" | **N+1 round trip** | N+1 সমস্যার বিবরণ |
| "photo" / "user.photo" | সম্ভবত **`proto` / `user.proto`** | lecture note-এ `proto/user.proto`; প্রায় নিশ্চিত |
| "পরিদি.com" | **poridhi.com** (lecture note অনুযায়ী) | course platform-এর নাম |
| "দস সেকন" | **দশ সেকেন্ড** | polling interval |
| update verb-এর অস্পষ্ট শব্দ | **PUT** (PATCH-ও) | HTTP verb তালিকা |

### 22.2 Screenshot তালিকা ও ব্যবহার

| ফাইল | বিষয় | কোথায় |
|------|-------|--------|
| `1.png` | REST (JSON) ও SOAP (XML) | §6.1 |
| `2.png` | DevTools Network — Fetch/XHR তালিকা | §6.4 |
| `3.png` | `contents` endpoint-এর JSON Preview | §6.4 |
| `4.png` | `users` resource ও HTTP verb | §6.5 |
| `5.png` | Good/bad URL ও query parameter | §6.5 |
| `6.png`, `7.png` | **খালি (সম্পূর্ণ স্বচ্ছ) ছবি** — কিছু দেখা যায় না। সম্ভবত GraphQL-সংক্রান্ত capture, কিন্তু content নেই | ব্যবহার করা হয়নি (§7.2-এ উল্লেখ) |
| `8.png` | API Gateway → order/products, `.proto`, `getPayment()` | §9.1 |
| `9.png` | REST ⇒ 1 new request; SSE/WebSocket/WebRTC | §10 |
| `10.png` | SSE (one-way) বনাম WebSocket (two-way) | §10.3 |
| `11.png` | WebRTC peer-to-peer | §10.5 |

### 22.3 Open points / সতর্কতা

- **GraphQL on-screen demo** (~1:10–1:12) ও **lab page** (~1:55–2:02) transcript-এ উল্লেখ আছে, কিন্তু সংশ্লিষ্ট screenshot এই directory-তে নেই — তাই সেগুলোর বিস্তারিত (query syntax, lab command, `.proto` ফাইল) এখানে পুনর্গঠন করা হয়নি; §7 ও §12-এ শুধু ক্লাসের মৌখিক ব্যাখ্যা।
- **HTTP `QUERY` method:** ক্লাসে বলা হয়েছে বিদ্যমান ও body নেয়; cache/React Query সাপোর্ট instructor নিজে নিশ্চিত নন।
- **WebSocket-এর খরচ:** transcript-এ এক জায়গায় ("WebSocket আমরা করব না কারণ it is expensive") অস্পষ্ট; সারমর্ম হলো — প্রয়োজন ছাড়া ব্যবহার নয়। (lecture note-ও তাই বলে।)
- **`.proto` parse-এর Q&A:** instructor-এর উত্তর আংশিক (প্রশ্ন তুলে পরের অংশ transcript-এ কাটা); §9.2-এ সেটা স্পষ্টভাবে চিহ্নিত।
- **Milestone সংখ্যা/নাম:** transcript-এ monitoring-এর milestone নম্বর অস্পষ্ট; §3.4 lecture note-এর ছয়-ধাপ তালিকা অনুসরণ করে।
- **পরের class:** এই রবিবার ক্লাস নেই (তারিখ অস্পষ্ট — "৬ তারিখ"); তার পরের রবিবারে। সম্ভাব্য বিষয় **CAP theorem** — instructor syllabus দেখে নিশ্চিত করবেন।
- **Lecture note-এর তথ্য ব্যবহার:** REST-এর পূর্ণরূপ, `sort=-rating`, তুলনা-টেবিলের কিছু কলাম (যেমন gRPC "HTTP/2 over TCP") lecture note থেকে; transcript-এ সরাসরি নেই। তাই §6.5, §11-এ চিহ্নিত।

### 22.4 যাচাই

- §13-এর `api-demo.js` ও `size-demo.js` **Node.js v24 / Windows**-এ চালানো হয়েছে; দেখানো output আসল।
- §13.3-এর `.proto` নমুনা **কোনো tool-এ চালানো হয়নি**।
- 🟦 চিহ্নিত সব অংশ ক্লাসের বাইরে সংযোজন।
