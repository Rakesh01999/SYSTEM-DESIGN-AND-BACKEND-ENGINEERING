# 📝 Lab: Whiteboard to Spec

> **Course:** System Design and Backend Engineering with AWS
> **Module:** Introduction to System Design & Interview Strategy → Lab
> **Level / লেভেল:** Beginner (শুরুর স্তর)
> **Type / ধরন:** Design & Documentation lab (কোনো code লিখতে হয় না — spec লিখতে হয়)
> **System specced:** URL Shortener (bit.ly / tinyurl / t.co-এর মতো)
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়)
> **Sources / সোর্স:** `raw content.docx` (original lab) · `Whiteboard to Spec.docx` (Bengali explanation)

> *"A good spec is one a new engineer can read once and start building from."*
> — ভালো spec হলো এমন, যা নতুন engineer একবার পড়েই কাজ শুরু করতে পারে।

![Whiteboard idea becomes a clean system spec](assets/whiteboard-to-spec.png)

---

## 📑 Table of Contents / সূচিপত্র

1. [Overview / সংক্ষিপ্ত পরিচিতি](#1-overview--সংক্ষিপ্ত-পরিচিতি)
2. [Learning Objectives / শেখার লক্ষ্য](#2-learning-objectives--শেখার-লক্ষ্য)
3. [Prerequisites / পূর্বশর্ত](#3-prerequisites--পূর্বশর্ত)
4. [Topics Covered / যা যা শিখবেন](#4-topics-covered--যা-যা-শিখবেন)
5. [What is a System Spec?](#5-what-is-a-system-spec-system-spec-কী)
6. [The System: URL Shortener](#6-the-system-url-shortener)
7. [Big Picture — Whiteboard View](#7-big-picture--whiteboard-view)
8. [Components](#8-components-system-এর-অংশগুলো)
9. [Networking Fundamentals Behind the Spec](#9-networking-fundamentals-behind-the-spec)
10. [Data Flow](#10-data-flow-request-কীভাবে-চলে)
11. [APIs — The Doors Into the System](#11-apis--the-doors-into-the-system)
12. [Data Model](#12-data-model-database-এ-কী-থাকে)
13. [Key Design Decisions](#13-key-design-decisions-কেন-এভাবে)
14. [Out of Scope (v1)](#14-out-of-scope-v1)
15. [The Spec on One Page (`system.specs.md`)](#15-the-spec-on-one-page-systemspecsmd)
16. [How to Verify the Spec](#16-how-to-verify-the-spec)
17. [Lab Walkthrough (Step by Step)](#17-lab-walkthrough-step-by-step)
18. [Reference Sketch: Spec → Code (Illustrative)](#18-reference-sketch-spec--code-illustrative)
19. [Command Explanations](#19-command-explanations)
20. [Expected Outputs](#20-expected-outputs)
21. [Error Analysis & Troubleshooting](#21-error-analysis--troubleshooting)
22. [Practical Exercises](#22-practical-exercises)
23. [Common Mistakes](#23-common-mistakes)
24. [Best Practices](#24-best-practices)
25. [Real-World Use Cases](#25-real-world-use-cases)
26. [Interview Questions & Answers](#26-interview-questions--answers)
27. [Cheat Sheet](#27-cheat-sheet--এক-নজরে)
28. [Key Takeaways](#28-key-takeaways)
29. [Additional Resources](#29-additional-resources)
30. [Summary](#30-summary--সারসংক্ষেপ)
31. [Spec Notes & Inconsistencies Found in the Source](#31-spec-notes--inconsistencies-found-in-the-source)
32. [Folder Contents](#32-folder-contents)

---

## 1. Overview / সংক্ষিপ্ত পরিচিতি

**English:**
This lab teaches you to turn a **hand-drawn whiteboard architecture** into a **structured, reviewable system spec** — a plain-text document that describes the system's **components**, **data flow** and **APIs**. The example system is a **URL Shortener**. There is no code to write; the deliverable is a spec (`system.specs.md`) clear enough that a new engineer can read it and **redraw the architecture from memory**.

**বাংলা:**
এই Lab-এ আপনি শিখবেন whiteboard-এ আঁকা architecture-কে কীভাবে **পরিষ্কার, লিখিত, review-যোগ্য spec**-এ রূপান্তর করতে হয়। Spec-এ থাকবে **component**, **data flow** ও **API**। উদাহরণ হিসেবে নেওয়া হয়েছে **URL Shortener**। এখানে code লেখা নেই — আপনার কাজ একটা spec (`system.specs.md`) লেখা, যেটা পড়ে একজন নতুন engineer পুরো architecture **মুখস্থ না করেই নিজে এঁকে ফেলতে** পারবে।

```
 Whiteboard (মাথার idea)  ──►  System Spec (লিখিত blueprint)  ──►  Code (বাস্তব software)
        ↑ এই lab এখানে ──────────────────┘
```

### 🎯 Lab Deliverables

| # | Deliverable | বিবরণ |
|---|-------------|--------|
| 1 | A structured spec for the URL Shortener | Components + Data flow + APIs + Data model + Decisions + Out of scope |
| 2 | A one-page summary (`system.specs.md`) | পরের lab-গুলো এটা দেখেই code বানাবে |
| 3 | A passed verification checklist | [§16](#16-how-to-verify-the-spec)-এর ৬টা প্রশ্নের সবগুলোতে "হ্যাঁ" |

---

## 2. Learning Objectives / শেখার লক্ষ্য

By the end of this lab you will be able to / এই Lab শেষে আপনি পারবেন:

- ✅ Explain what a **system spec** is and why engineers write it before code / Spec কী ও code-এর আগে কেন লেখা হয় বলতে
- ✅ Break a system into **components**, each with **one job** / System-কে ছোট ছোট component-এ ভাগ করতে
- ✅ Draw and describe a **data flow** for a write path and a read path / Write ও Read path-এর data flow আঁকতে ও বোঝাতে
- ✅ Specify **REST APIs** — method, path, body, status codes, error bodies / API-র পূর্ণ spec লিখতে
- ✅ Design a **minimal data model** (table, columns, primary key) / সবচেয়ে ছোট data model বানাতে
- ✅ Justify design choices: **stateless app server**, **302 vs 301**, **base62 codes**, **DB-set timestamp** / প্রতিটা সিদ্ধান্তের "কেন" বলতে
- ✅ Draw a clear boundary with **Out of Scope** / Scope-এর সীমা টানতে
- ✅ **Review** a spec using a checklist / Checklist দিয়ে spec যাচাই করতে
- ✅ Connect the spec to real **networking**: HTTP, TLS, load balancing, redirects / Spec-কে বাস্তব networking-এর সাথে মেলাতে

---

## 3. Prerequisites / পূর্বশর্ত

| Requirement | Details |
|-------------|---------|
| **Concepts** | Client–Server, HTTP request/response, API কী — দেখুন [Module 2 – Networking](../../2%20-%20Networking%20in%20System%20Design/README.md) |
| **Requirement thinking** | FR / NFR / Scope — দেখুন [Module 1 – Delivery Framework](../../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) |
| **Tools** | যেকোনো text editor (VS Code); Markdown জানা থাকলে ভালো |
| **Optional (§18 চালাতে)** | Node.js ≥ 18, `curl` |
| **Lab environment** | Course-এর Ubuntu 20.04 VM (VS Code সহ) — তবে এই lab কেবল লেখার, নিজের কম্পিউটারেও করা যায় |

> 💡 **Interview-র সাথে সম্পর্ক:** Delivery Framework-এর **Entities → API → High Level Design** ধাপগুলো ঠিক এই spec-এর অংশ। এই lab সেই ধাপগুলোর লিখিত অনুশীলন।

---

## 4. Topics Covered / যা যা শিখবেন

| Area | Topics |
|------|--------|
| **Documentation** | System spec, blueprint, reviewable & testable docs, one-page spec, verification checklist |
| **Architecture** | 4 components: Client · Load Balancer · App Server · Database; stateless design; horizontal scaling |
| **Networking** | HTTP methods & status codes, 302 redirect, TLS termination, load balancing, request path, latency |
| **API Design** | `POST /api/shorten`, `GET /:code`, `GET /api/links/:code`, `GET /api/links/:code/analytics` |
| **Data Modeling** | `links` table, primary key, DB-generated timestamp |
| **Design Reasoning** | base62 code space (62⁷), 302 vs 301, custom alias collisions (409), no auth / no delete in v1 |
| **Scope** | Out-of-scope list, v1 vs later labs |

---

## 5. What is a System Spec? (System Spec কী?)

> **English:** A system spec is a **written description of how a system works**. Think of it as the **blueprint**. Engineers use it to **agree on what to build before writing code**.
>
> **বাংলা:** System Spec হলো একটা system কীভাবে কাজ করবে তার **লিখিত নকশা (blueprint)**। Code লেখার আগে সবাই মিলে "কী বানাবো" নিয়ে একমত হতে এটা ব্যবহার হয়।

### 🏠 বাড়ির উপমা

| বাড়ি বানানো | Software বানানো |
|--------------|-----------------|
| House blueprint | **System Spec** |
| Room | **Component** |
| Room-এর মধ্যে সংযোগ | **Data Flow** |
| দরজা | **API** |
| বাড়ি নির্মাণ | **Implementation (code)** |

### ❓ Spec তিনটি প্রশ্নের উত্তর দেয়

![A spec has three parts: Components, Data Flow, APIs](assets/spec-three-parts.png)

| # | প্রশ্ন | Spec-এর অংশ | URL Shortener-এ উদাহরণ |
|---|-------|-------------|------------------------|
| 1 | **What are the parts?** (অংশগুলো কী কী?) | Components | Client, Load Balancer, App Server, Database |
| 2 | **How do they talk?** (কীভাবে কথা বলে?) | Data Flow | Client → LB → App → DB → ফেরত |
| 3 | **What can users call?** (user কী call করতে পারে?) | APIs | `POST /api/shorten`, `GET /:code` |

### ✅ ভালো Spec-এর গুণ

> **Short · Clear · Testable** — ছোট, পরিষ্কার, যাচাইযোগ্য।
> যদি নতুন engineer পড়ে "কী বানাতে হবে" বুঝে যায়, তাহলে spec কাজ করছে।

### 🧠 কেন শুধু whiteboard যথেষ্ট নয়?

Whiteboard-এ ৪টা box আর তীর আঁকলে ভাসাভাসা ধারণা পাওয়া যায়। কিন্তু নতুন engineer জিজ্ঞেস করবে:

- App Server আসলে কী কাজ করবে?
- Database-এ কী ডেটা থাকবে?
- কোন API থাকবে? Request দিলে কী Response আসবে?
- Error হলে কী হবে?

**Whiteboard to Spec = এই সব প্রশ্নের উত্তর লিখে ফেলা।**

---

## 6. The System: URL Shortener

![](assets/architecture-overview.png)

**How it works / কীভাবে কাজ করে:**

```
Long URL   : https://example.com/some/very/long/path?with=query
                         │  shorten
                         ▼
Short code : aB3xd9z
Short URL  : https://shortener.com/aB3xd9z
                         │  visit (browser)
                         ▼
Redirect   : → https://example.com/some/very/long/path?with=query
```

System শুধু ছোট link বানায় না — **মূল URL-টা Database-এ save করে রাখে**, যাতে পরে ছোট link দিয়ে খুঁজে পাওয়া যায়।

### বাস্তবে কারা? (same family)

`bit.ly` · `tinyurl.com` · `t.co` (Twitter/X)

### 🤔 এই lab-এ URL Shortener কেন?

| কারণ | ব্যাখ্যা |
|------|---------|
| ✅ একটা **Write path**, একটা **Read path** | Write = `POST /shorten` (data তৈরি/save)। Read = `GET /:code` (data খুঁজে আনা) |
| ✅ ৪টা box-এ আঁকা যায় | Whiteboard-এ সহজ |
| ✅ অনেক concept একসাথে | Load balancer, app server, database, redirect |
| ✅ সবার পরিচিত | সবাই কখনো না কখনো bit.ly link click করেছে |

---

## 7. Big Picture — Whiteboard View

> "Four components, three arrows between them. That is the whole system."
> চারটা component, তিনটা তীর — এটাই পুরো system।

```mermaid
flowchart LR
    C["🖥️ Client<br/>Browser / Phone"] -- "HTTPS request" --> LB["🔀 Load Balancer<br/>Front door"]
    LB -- "HTTP forward" --> A["⚙️ App Server<br/>Stateless brain"]
    A -- "SQL read / write" --> D[("🗄️ Database<br/>links table")]
    D -. "row / OK" .-> A
    A -. "response" .-> LB
    LB -. "response" .-> C
```

ASCII version (whiteboard-এ যেভাবে আঁকবেন):

```
┌────────┐   ┌───────────────┐   ┌──────────────┐   ┌──────────┐
│ Client │──►│ Load Balancer │──►│  App Server  │──►│ Database │
│(Browser)│◄──│ (TLS, routing)│◄──│ (stateless)  │◄──│ (links)  │
└────────┘   └───────────────┘   └──────────────┘   └──────────┘
```

---

## 8. Components / System-এর অংশগুলো

> **Component** = system-এর এমন একটা অংশ যা **একটা কাজ** করে।

### 8.1 Component 1 — Client (Browser / Phone)

![Client](assets/component-client.png)

| | |
|---|---|
| **কে?** | Chrome/Firefox, mobile browser, website frontend, mobile app |
| **কাজ** | Long URL paste করা → **Shorten** click → short link খোলা → **302** follow করা |
| **কী করে না** | নিজে short code বানায় না, DB-তে save করে না |

### 8.2 Component 2 — Load Balancer (Front Door)

![Load Balancer](assets/component-load-balancer.png)

| | |
|---|---|
| **কাজ** | সব request **প্রথমে** এখানে আসে → **TLS terminate** → একটা app server **বেছে নেয়** → request **forward** করে |
| **v1-এ** | সাধারণত **একটাই** app server-এ forward করে |
| **ভবিষ্যতে** | অনেক app server থাকলে ঠিক করে কোনটা request সামলাবে |

**🏦 ব্যাংকের উপমা:** অনেক customer এসেছে → *Queue Manager* ঠিক করে কে কোন counter-এ যাবে। Load balancer = Queue Manager; app server = counter।

**TLS Termination কী?** TLS হলো data encrypt করার protocol (HTTPS-এর "S")। Load Balancer-এ client-এর HTTPS connection শেষ হয় (decrypt করে), তারপর ভেতরে app server-এ সাধারণ HTTP-তে forward করে — ছবিতে `HTTPS` → LB → `HTTP` তাই দেখানো হয়েছে। *(TLS-এর বিস্তারিত security configuration এই lab-এর বিষয় নয়।)*

### 8.3 Component 3 — App Server (The Brain)

![App Server](assets/component-app-server.png)

**`POST /api/shorten` হলে:**
1. URL **validate** করে
2. `custom_alias` দিলে সেটা ব্যবহার, না দিলে **7-char random code** বানায়
3. `{code, long_url}` Database-এ **save** করে
4. Short URL **return** করে

**`GET /:code` হলে:**
1. Database-এ code **খোঁজে**
2. পেলে **302** + `Location: long_url`
3. না পেলে **404**

#### 🧊 Stateless — এর মানে কী?

> App server **নিজের memory-তে request-এর মাঝে কিছু ধরে রাখে না**। সব link থাকে **Database-এ**।

```mermaid
flowchart LR
    U[User] --> LB[Load Balancer]
    LB --> A1["App Server #1 ❌ crashed"]
    LB --> A2["App Server #2 ✅"]
    A1 -.-> DB[(Shared Database)]
    A2 --> DB
```

- Request ১ → App #1 → DB-তে save
- Request ২ → App #2 → **একই DB** থেকে পড়ে → একই উত্তর
- App #1 মাঝপথে crash করলে → App #2 পরের request সামলায়; ডেটা হারায় না

**ফলাফল:** ১টা বা ১০০টা app server চালানো যায়, সবাই একই রকম আচরণ করে; **sticky session** লাগে না।

> ⚠️ **সতর্কতা:** Stateless হলেও সব failure নিজে নিজে সমাধান হয় না। Load Balancer, Database, retry ও failure handling আলাদা করে design করতে হয়।

> **Sticky session কী?** Load balancer একই user-এর request বারবার **একই** server-এ পাঠানোর চেষ্টা করলে তাকে sticky session (session affinity) বলে। Stateless হলে এর দরকার নেই।

### 8.4 Component 4 — Database

![Database](assets/component-database.png)

- `short_code → long_url` mapping **disk-এ** থাকে; restart হলেও হারায় না (**durable**)
- আমরা **code দিয়ে খুঁজি** → তাই `code` = **primary key**, `long_url` = যেখানে redirect করবো
- **সব state এখানে:** প্রতিটা `POST` → DB-তে write; প্রতিটা `GET /:code` → DB থেকে read

### 📋 Component Summary

| Component | Job | Stateful? | v1 সংখ্যা |
|-----------|-----|:---------:|:---------:|
| Client | User interaction, request পাঠানো | — | অসংখ্য |
| Load Balancer | TLS terminate, route, forward | ❌ | 1 |
| App Server | Business logic | ❌ **stateless** | 1 (পরে N) |
| Database | Data সংরক্ষণ | ✅ **একমাত্র state** | 1 |

---

## 9. Networking Fundamentals Behind the Spec

এই lab-এ কোনো socket code নেই, কিন্তু spec-এর প্রতিটা তীর (→) একটা **network call**। তাই networking জানা জরুরি।

### 9.1 Client–Server ও Request–Response

- **Client** (browser) request পাঠায় → **Server** (LB → App) response দেয়।
- এখানে চেইন: *Client → LB* (client–server), *LB → App* (LB এখন client), *App → DB* (App এখন client)। **একই machine এক জায়গায় server, অন্য জায়গায় client।**

### 9.2 HTTP — API-র ভাষা

| Concept | এই lab-এ |
|---------|----------|
| **Method** | `POST` = নতুন কিছু তৈরি; `GET` = পড়া |
| **Path** | `/api/shorten`, `/:code`, `/api/links/:code` |
| **Header** | `Location: <long_url>` (redirect-এর জন্য), `Content-Type: application/json` |
| **Body** | `POST`-এ JSON: `{ "long_url": "...", "custom_alias": "..." }` |
| **Status code** | `201` Created · `302` Found · `400` Bad Request · `404` Not Found · `409` Conflict |

### 9.3 TCP, Socket, Port, Handshake

HTTP চলে **TCP**-র ওপর (reliable, ordered)। প্রতিটা connection-এ:

```mermaid
sequenceDiagram
    participant B as Browser
    participant L as Load Balancer (:443)
    B->>L: DNS lookup → IP
    B->>L: TCP 3-way handshake (SYN, SYN-ACK, ACK)
    B->>L: TLS handshake (encryption setup)
    Note over B,L: ✅ এরপর শুধু HTTP request যায়
    B->>L: GET /aB3xd9z (HTTP)
    L-->>B: 302 Found + Location
```

| Term | এখানে |
|------|-------|
| **Port 443** | HTTPS-এর standard port — client সবসময় LB-র `:443`-এ পৌঁছায় |
| **Socket** | IP + Port = connection-এর প্রান্ত। LB↔App আলাদা socket, App↔DB আলাদা socket |
| **Internal port** | App server আলাদা port-এ (যেমন `:3000`) চলে; LB সেখানে forward করে |

> 💡 **TCP vs UDP:** URL shortener-এর মতো API-তে **TCP** লাগে, কারণ request/response **হারালে চলবে না**। UDP বেছে নেওয়া হয় live video/voice/DNS-এর মতো জায়গায় যেখানে কিছু loss মেনে নেওয়া যায় এবং গতি বেশি দরকার।

### 9.4 Latency ও RTT

```
Shorten flow  : 1 round trip   (Client ⇄ ... ⇄ DB, তারপর 201 ফেরত)
Redirect flow : 2 round trips  (১) GET /code → 302   (২) browser আবার GET long_url)
```

- **RTT** = request পাঠানো থেকে response ফিরে পাওয়া পর্যন্ত মোট সময়।
- Redirect-এ **দুইটা** request হয় — প্রথমটা আমাদের server সামলায় (দ্রুত হতে হবে!), দ্বিতীয়টা browser **নিজে** করে; আমাদের server সেটা ছোঁয়ও না।
- **Hot path:** `GET /:code` সবচেয়ে বেশি হয় (পৃথিবীর প্রতিটা click)। তাই এর latency ছোট রাখাই মূল লক্ষ্য (পরের lab-এ cache আসবে)।

### 9.5 Timeouts ও Error Handling

| কোথায় | কী ঘটতে পারে | কী করা উচিত |
|--------|--------------|-------------|
| Client → LB | Network ধীর/বিচ্ছিন্ন | Client-side timeout + retry |
| LB → App | App ধীর/মৃত | LB-তে timeout, health check, অন্য app-এ পাঠানো |
| App → DB | DB ধীর/ডাউন | Query timeout, `5xx` ফেরত, retry (সীমিত) |
| Bad input | ভুল/খালি URL | `400` |
| Alias taken | একই alias | `409` |
| Unknown code | কোড নেই | `404` |

> **নীতি:** Network-এ **সবকিছুই ব্যর্থ হতে পারে** — তাই spec-এ error response স্পষ্ট লিখতে হয় (এই lab-এর সব API-তে তা আছে)। (Partial failure নিয়ে বিস্তারিত: [Hello, Distributed System lab](../Hello%2C%20Distributed%20System/README.md))

### 9.6 Load Balancer — L4 vs L7

| | L4 (Transport) | L7 (Application) |
|---|----------------|------------------|
| কী দেখে | IP + Port | HTTP path/header/method |
| গতি | বেশি দ্রুত | একটু বেশি কাজ |
| ক্ষমতা | সাধারণ TCP forward | path-based routing, TLS termination, header রিরাইট |
| উদাহরণ | TCP load balancing | HTTP/HTTPS load balancing |

এই spec-এ LB **TLS terminate** করে, তাই এটি L7 (application-aware) LB-র মতো আচরণ করে।

---

## 10. Data Flow (Request কীভাবে চলে)

> **Data flow** = client থেকে শুরু হয়ে আবার client-এ ফেরা পর্যন্ত request-এর পথ।

### 10.1 Flow A — Shorten a URL (Write)

![Shorten flow](assets/flow-shorten.png)

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant L as Load Balancer
    participant A as App Server
    participant D as Database
    C->>L: POST /api/shorten {long_url, custom_alias?}
    L->>A: forward request
    A->>A: validate URL
    A->>A: custom_alias? use it : generate 7-char code
    A->>D: INSERT (code, long_url)
    alt alias already exists
        D-->>A: conflict
        A-->>C: 409 Conflict
    else saved
        D-->>A: OK (created_at set by DB)
        A-->>L: 201 Created {short_url, code, long_url, created_at}
        L-->>C: 201 Created
    end
    Note over C: short URL দেখায় / copy করে
```

### 10.2 Flow B — Visit a Short Link (Redirect / Read)

![Redirect flow](assets/flow-redirect.png)

```mermaid
sequenceDiagram
    autonumber
    participant C as Client (Browser)
    participant L as Load Balancer
    participant A as App Server
    participant D as Database
    C->>L: GET /aB3xd9z
    L->>A: forward
    A->>D: SELECT long_url WHERE code='aB3xd9z'
    alt found
        D-->>A: row
        A-->>C: 302 Found + Location: long_url
        C->>C: browser নিজে long_url খোলে
    else not found
        D-->>A: empty
        A-->>C: 404 Not Found
    end
```

> **মনে রাখুন:** *"The first is short and fast. The browser does the second on its own — our server never touches it."* — প্রথম request ছোট ও দ্রুত; দ্বিতীয়টা browser নিজে করে।

### 10.3 একজন user-এর পুরো যাত্রা (End to End)

| ধাপ | কী ঘটে |
|:---:|--------|
| 1 | User `https://example.com/products/electronics/phone?id=78423` paste করে → **Shorten** click |
| 2 | Client `POST /api/shorten` পাঠায় |
| 3 | LB request app server-এ forward করে |
| 4 | App URL validate করে, code `aB3xd9z` বানায় |
| 5 | DB-তে `{aB3xd9z, long_url, created_at}` save |
| 6 | App `201 Created` + `short_url` ফেরত দেয় |
| 7 | User link বন্ধুকে পাঠায় → বন্ধু click করে |
| 8 | `GET /aB3xd9z` → LB → App |
| 9 | App DB থেকে `long_url` খুঁজে পায় |
| 10 | App `302 Found` + `Location` পাঠায় |
| 11 | Browser আসল website খোলে |

---

## 11. APIs — The Doors Into the System

> **API** = client যে নামযুক্ত call করতে পারে। এই system-এ **২টা core** + **২টা stretch** (পরের lab-এর জন্য) API।

| # | API | Type | Auth | Success | Errors |
|:-:|-----|------|:----:|---------|--------|
| 1 | `POST /api/shorten` | Core (write) | none | `201 Created` | `400`, `409` |
| 2 | `GET /:code` | Core (**hot path**) | none | `302 Found` | `404` |
| 3 | `GET /api/links/:code` | Stretch | none | `200 OK` | `404` |
| 4 | `GET /api/links/:code/analytics` | Stretch (v1 out of scope) | none | — | — |

### 11.1 API 1 — Shorten a URL

```http
POST /api/shorten
Content-Type: application/json

{ "long_url": "https://example.com/very/long/path", "custom_alias": "my-link" }
```

- `long_url` — **বাধ্যতামূলক**
- `custom_alias` — **ঐচ্ছিক**। দিলে সেটাই `code` হয়; না দিলে server **7-char random code** বানায়
- Auth: **নেই** (public)

**✅ 201 Created (alias সহ):**
```json
{
  "short_url": "https://shortener.com/my-link",
  "code": "my-link",
  "long_url": "https://example.com/very/long/path",
  "created_at": "2026-08-16T10:30:00Z"
}
```

**✅ 201 Created (alias ছাড়া → random code):**
```json
{
  "short_url": "https://shortener.com/aB3xd9z",
  "code": "aB3xd9z",
  "long_url": "https://example.com/very/long/path",
  "created_at": "2026-08-16T10:30:00Z"
}
```

**❌ 400 Bad Request:**
```json
{ "error": "long_url is required" }
```

**❌ 409 Conflict (alias আগে থেকেই আছে):**
```json
{ "error": "alias 'my-link' is already taken" }
```

> **Custom alias = শুধু user-এর বেছে নেওয়া `code`।** Database-এর **একই `code` column**-এ থাকে; আলাদা column লাগে না।

### 11.2 API 2 — Visit a Short Link (Redirect)

```http
GET /:code
```

- `:code` = ৭-অক্ষরের short code (custom alias হলে আরও লম্বা হতে পারে, ≤ 32)
- Auth: নেই
- **Hot path:** পৃথিবীর প্রতিটা short link click এই endpoint-এ আসে

**✅ 302 Found:**
```http
HTTP/1.1 302 Found
Location: https://example.com/very/long/path
```
Browser `Location` দেখে নিজেই সেখানে যায়। *Our server is done.*

**❌ 404 Not Found:**
```json
{ "error": "link not found" }
```

### 11.3 API 3 — Get Link Metadata (Stretch)

```http
GET /api/links/:code
```
Link না ছুঁয়ে (follow না করে) record দেখায় — dashboard-এর জন্য।

**✅ 200 OK:**
```json
{
  "code": "aB3xd9z",
  "short_url": "https://shortener.com/aB3xd9z",
  "long_url": "https://example.com/very/long/path",
  "created_at": "2026-08-16T10:30:00Z",
  "clicks": 142
}
```
**❌ 404:** `{ "error": "link not found" }`

### 11.4 API 4 — Click Analytics (Stretch)

```http
GET /api/links/:code/analytics
```
Click সংখ্যা ও timestamp ফেরত দেবে। **v1-এ নেই** — পরের lab-গুলো যেন জানে কোথায় বসবে, তাই তালিকায় রাখা।

### 📊 HTTP Status Code Quick Table

| Code | নাম | কখন |
|:----:|-----|-----|
| `200` | OK | metadata সফল |
| `201` | Created | নতুন link তৈরি |
| `302` | Found | redirect (temporary) |
| `400` | Bad Request | `long_url` নেই/ভুল |
| `404` | Not Found | code নেই |
| `409` | Conflict | alias নেওয়া হয়ে গেছে |

---

## 12. Data Model (Database-এ কী থাকে)

> **One table. Three columns. That is the whole data model.**

![links table schema](assets/schema-links-table.png)

| Column | Type | Constraint | ব্যাখ্যা |
|--------|------|------------|----------|
| `code` | `VARCHAR(32)` | **PRIMARY KEY** | Short code। Auto-generated = ৭ অক্ষর; custom alias ≤ ৩২ অক্ষর |
| `long_url` | `TEXT` | `NOT NULL` | আসল লম্বা URL |
| `created_at` | `TIMESTAMP` | `NOT NULL` | কখন তৈরি — **DB set করে** |

```sql
-- Illustrative DDL (not in the original lab; PostgreSQL-style)
CREATE TABLE links (
  code        VARCHAR(32)  PRIMARY KEY,
  long_url    TEXT         NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT now()
);
```

**Example rows:**

![Example rows](assets/example-rows.png)

| code | long_url | created_at |
|------|----------|------------|
| `aB3x9zQ` | `https://example.com/very/long/path` | 2026-08-16 10:30:00 |
| `zX7q1Lm` | `https://news.com/article/2026/q3` | 2026-08-16 10:32:14 |
| `K9pQ2wX` | `https://shop.com/products?id=5` | 2026-08-16 11:05:00 |

**কেন এই নকশা?**

- **`code` কেন primary key?** আমরা **সবসময় code দিয়েই খুঁজি** → unique ও indexed হতে হবে (দ্রুত lookup + duplicate বন্ধ)।
- **`created_at` কেন DB set করে?** *Clients can lie. The DB clock is the source of truth.* Client "1999-01-01" পাঠালেও সেটা বিশ্বাস করা হবে না; একাধিক client-এর ঘড়ির পার্থক্যও এড়ানো যায়।
- **আলাদা `custom_alias` column কেন নেই?** Alias আর random code — database-এর কাছে দুটোই `code`।

---

## 13. Key Design Decisions (কেন এভাবে?)

> Spec শুধু "কী" নয়, **"কেন"-ও** বলে। প্রতিটা সিদ্ধান্তের পেছনে যুক্তি আছে।

| # | Decision | Why (কেন) |
|:-:|----------|-----------|
| 1 | Short code = **7 random base62 chars** | 62⁷ ≈ **3.5 trillion** code। v1-এর জন্য যথেষ্ট; টাইপ করা সহজ, অনুমান করা কঠিন |
| 2 | App Server **stateless** | যেকোনো server যেকোনো request সামলাতে পারে; ১ বা ১০০টা চালানো যায়; crash + retry কাজ করে; sticky session লাগে না |
| 3 | DB-তে **একটাই table** | Read/Write = সহজ key lookup; কোনো join নেই |
| 4 | **Load Balancer আলাদা** | Public URL না বদলেই app server **horizontally scale** করা যায় |
| 5 | Redirect = **302**, 301 নয় | 302 = browser পরেরবার আবার জিজ্ঞেস করে। 301 = browser **চিরতরে cache** করে (analytics হারাই, target বদলানো যায় না) |
| 6 | Custom alias **ঐচ্ছিক**, **collide** করতে পারে | বেশিরভাগ user server-কে code বাছতে দেয়; অনেকে `bit.ly/welcome` চায়। দুজন একই alias চাইলে → **409** |
| 7 | `created_at` **DB set করে** | DB clock = সত্যের উৎস |
| 8 | v1-এ **delete নেই** | কম code। পরে `DELETE /api/links/:code` যোগ করা যাবে |
| 9 | v1-এ **auth নেই** | Anonymous link তৈরিই core flow। Auth scope ~10x বাড়ায় → v2 |

### 13.1 Decision 1 গভীরে — Base62 ও Code Space

**Base62 character set:**

```
abcdefghijklmnopqrstuvwxyz   (26 ছোট হাতের)
ABCDEFGHIJKLMNOPQRSTUVWXYZ   (26 বড় হাতের)
0123456789                   (10 অঙ্ক)
────────────────────────────
মোট = 62 অক্ষর
```

**মোট সম্ভাব্য code:**

```
62 × 62 × 62 × 62 × 62 × 62 × 62 = 62⁷ = 3,521,614,606,208 ≈ 3.5 trillion
```

| ভাবনা | ব্যাখ্যা |
|-------|----------|
| **কেন ৭ অক্ষর?** | link ছোট, টাইপ করা সহজ, কোডের সংখ্যা প্রচুর |
| **Collision অসম্ভব?** | না! Random হওয়ায় আগে ব্যবহৃত code আবার তৈরি হতে পারে — যত বেশি link, সম্ভাবনা তত বেশি। (উদাহরণ: ১০০ কোটি link থাকলে নতুন random code আগে থেকে থাকার সম্ভাবনা ≈ ১০⁹ ÷ 3.5×10¹² ≈ **০.০৩%**) |
| **সমাধান?** | Database-এ **unique constraint** + collision হলে **নতুন code বানিয়ে retry**। *(মূল spec-এ random-code collision-এর বিস্তারিত implementation বলা নেই — [§31](#31-spec-notes--inconsistencies-found-in-the-source) দেখুন)* |
| **"Hard to guess" মানেই secure?** | না। এটা নিরাপত্তার গ্যারান্টি নয় — generator কতটা শক্তিশালী random সেটার ওপর নির্ভর করে |

### 13.2 Decision 5 গভীরে — 301 vs 302

```mermaid
flowchart TD
    A[Browser clicks short link] --> B{Server replies?}
    B -- "301 Moved Permanently" --> C["Browser CACHES forever<br/>পরেরবার server-এ আর আসে না"]
    B -- "302 Found (temporary)" --> D["Browser আবার short URL server-কে জিজ্ঞেস করতে পারে"]
    C --> E["❌ analytics হারায়<br/>❌ target বদলানো কঠিন"]
    D --> F["✅ analytics যোগ করা যাবে<br/>✅ target বদলানো যাবে"]
```

| | **301** Moved Permanently | **302** Found |
|---|---------------------------|---------------|
| মানে | resource চিরতরে সরেছে | এই মুহূর্তে অন্য URL-এ পাঠানো হচ্ছে (স্থায়ী নয়) |
| Browser cache | cache করতে পারে | সাধারণত আবার জিজ্ঞেস করে |
| Analytics | ❌ কঠিন | ✅ সম্ভব |
| Target বদলানো | ❌ কঠিন | ✅ সহজ |
| **v1 সিদ্ধান্ত** | | ✅ **302** |

> ⚠️ **সতর্কতা:** 302 দিলেই analytics **নিজে নিজে** হয় না। Analytics-এর জন্য click tracking ও data storage আলাদা করে বানাতে হবে। 302 শুধু request-টা server-এ আসার **সুযোগ** রাখে। আর cache আচরণ অবস্থাভেদে আলাদা হতে পারে।

### 13.3 Decision 2 গভীরে — Stateless Scale-out

```mermaid
flowchart LR
    LB[Load Balancer] --> A1[App 1]
    LB --> A2[App 2]
    LB --> A3[App N ...]
    A1 --> DB[(One Database)]
    A2 --> DB
    A3 --> DB
```

App server বাড়ালে **public URL বদলায় না** (কারণ LB সামনে আছে) এবং ডেটা **একটা জায়গায়** (DB) — তাই consistency সহজ। (পরে DB নিজেই bottleneck হলে replication/sharding আসবে।)

---

## 14. Out of Scope (v1)

> এগুলো **এই spec-এর অংশ নয়**। *"Each item can become a new lab later. The spec stays small now."*

| # | বাদ যা পড়েছে | কেন বাদ (ভাবনা) |
|:-:|--------------|------------------|
| 1 | User login / accounts | Auth scope ~10x বাড়ায় |
| 2 | Custom domains (`go.mycompany.com/x`) | DNS + TLS জটিলতা |
| 3 | Link expiry / auto-delete after N days | Cleanup job লাগে |
| 4 | QR-code generation | আলাদা feature |
| 5 | Password-protected short links | Auth/UX জটিলতা |
| 6 | Spam / abuse detection / CAPTCHA | আলাদা বড় সমস্যা |
| 7 | A/B testing the redirect target | একাধিক target-এর লজিক |

> ⚠️ বাস্তবে public shortener-এ auth না থাকলেও **abuse prevention, rate limiting, URL safety** জরুরি — তাই এগুলো **ইচ্ছাকৃতভাবে** v1 থেকে বাদ; ভুলে নয়।

> 🎯 **Module 1-এর সাথে যোগ:** Out of Scope লেখা = "কোথায় থামতে হবে" জানার অনুশীলন — interview-তে এটাই সবচেয়ে বড় skill।

---

## 15. The Spec on One Page (`system.specs.md`)

> একপৃষ্ঠায় সংকুচিত করলে future engineer-দের শুধু এটুকু পড়লেই চলবে। **পরের lab-গুলো এই ফাইল থেকেই বাস্তব code বানাবে।**

```text
SYSTEM:   URL Shortener
USERS:    Anyone with a browser
GOAL:     Long URL → short code. Click short code → redirect to long URL.

COMPONENTS:
  Client (browser)
     ↓
  Load Balancer (TLS, routing)
     ↓
  App Server (stateless, business logic)
     ↓
  Database (single table: links)

APIS:
  POST /api/shorten               → 201 returns {short_url, code}; 400/409 on bad input/alias taken
  GET  /:code                     → 302 to long_url, or 404
  GET  /api/links/:code           → metadata (stretch)
  GET  /api/links/:code/analytics → click data (stretch)

CUSTOM ALIAS:
  Optional in POST body. If provided, becomes the `code` (409 if taken).

DATA:
  Table links (code PK VARCHAR(32), long_url TEXT, created_at TIMESTAMP)

REDIRECT:
  302 Found (so we can add analytics later)

OUT OF SCOPE:
  Auth, custom domains, expiry, QR codes, passwords, spam
```

---

## 16. How to Verify the Spec

> Done বলার আগে এই checklist চালান। **কোনো box অসম্পূর্ণ থাকলে আগে ঠিক করুন।**

- [ ] নতুন engineer পড়ে **৪টা box মুখস্থ না করে এঁকে ফেলতে পারবে?**
- [ ] **চারটা API-ই** request ও response সহ তালিকাভুক্ত?
- [ ] Database **schema column type সহ** লেখা?
- [ ] অন্তত **shorten** ও **redirect**-এর **data flow** দেখানো?
- [ ] **Out of scope স্পষ্ট** (যাতে ভুল জিনিস না বানানো হয়)?
- [ ] Redirect **কোন HTTP code** ব্যবহার করে তা বলা আছে (**302**)?

### 🧪 নিজে নিজে স্ব-পরীক্ষা (Feynman test)

1. বই বন্ধ করুন, কাগজে ৪টা box ও তীর আঁকুন।
2. প্রতিটা box-এর **এক লাইনের কাজ** লিখুন।
3. দুইটা flow-র ধাপ মুখে বলুন।
4. ৪টা API-র status code বলুন (`201/400/409`, `302/404`, `200/404`, —)।
5. ৯টা decision-এর "কেন" বলুন।
6. যেখানে আটকে গেছেন, spec-এ সেখানে ফাঁক আছে।

---

## 17. Lab Walkthrough (Step by Step)

### Step 1 — পড়ুন: Objective ও Spec-এর ধারণা
[§1](#1-overview--সংক্ষিপ্ত-পরিচিতি), [§5](#5-what-is-a-system-spec-system-spec-কী) পড়ুন। বুঝে নিন spec = components + data flow + APIs।

### Step 2 — Whiteboard আঁকুন
কাগজে ৪টা box ও ৩টা তীর আঁকুন (§7)। প্রতিটা box-এর নিচে **এক লাইনে কাজ** লিখুন।

### Step 3 — Components লিখুন
Client, Load Balancer, App Server, Database — প্রতিটার জন্য: **কাজ · কী করে না · state আছে কিনা**।

### Step 4 — Data Flow লিখুন
**Flow A (Shorten)** ও **Flow B (Redirect)** — ধাপ ধরে ধরে (§10 অনুসরণ করুন)।

### Step 5 — APIs লিখুন
চারটা API: **method + path + body + auth + প্রতিটা status code-র response body** (§11)।

### Step 6 — Data Model লিখুন
`links` table: column, type, constraint, কেন primary key (§12)।

### Step 7 — Decisions লিখুন
৯টা সিদ্ধান্ত, প্রতিটার **"Why"** সহ (§13)।

### Step 8 — Out of Scope লিখুন
৭টা বাদ-পড়া জিনিস (§14)।

### Step 9 — এক পৃষ্ঠায় সংকুচিত করুন
`system.specs.md` তৈরি করুন (§15)।

### Step 10 — Verify করুন
§16-এর checklist চালান; ফাঁক থাকলে ফিরে গিয়ে ঠিক করুন।

### 📄 `system.specs.md` তৈরি (কমান্ড)

```bash
# lab folder-এ ফাইল বানান
mkdir -p whiteboard-to-spec && cd whiteboard-to-spec
touch system.specs.md
code system.specs.md      # VS Code-এ খুলুন, §15-এর টেমপ্লেট paste করে নিজের ভাষায় পূরণ করুন
```

---

## 18. Reference Sketch: Spec → Code (Illustrative)

> ⚠️ **এই অংশ মূল lab-এর নয়।** মূল lab বলেছে *"downstream labs will render [the spec] to real code"*। নিচের ছোট sketch শুধু দেখাতে যে spec থেকে code কত সরাসরি আসে। এটি **Node.js (zero dependency)** দিয়ে লেখা এবং **in-memory `Map`** ব্যবহার করে (Database-এর বদলে) — তাই **এটা বাস্তব stateless design নয়**: একাধিক instance চালালে প্রত্যেকের নিজস্ব `Map` থাকবে। বাস্তবে `Map`-এর জায়গায় shared database বসাতে হবে।
> *(আমরা Node v24-এ চালিয়ে নিচের সব output যাচাই করেছি; Node ≥ 18-এ চলার কথা।)*

### 18.1 `shortener.js`

```js
"use strict";
const http = require("node:http");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const ALPHABET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; // base62
const ALIAS_RE = /^[A-Za-z0-9_-]{1,32}$/; // fits VARCHAR(32)
const RESERVED = new Set(["api"]); // would clash with /api/... routes

const links = new Map(); // code -> { long_url, created_at, clicks }  (stand-in for the DB)

function randomCode(len = 7) {
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[crypto.randomInt(62)];
  return out;
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(data),
  });
  res.end(data);
}

function readJson(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error("too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(new Error("bad json"));
      }
    });
    req.on("error", reject);
  });
}

function isHttpUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  const parts = pathname.split("/").filter(Boolean);

  try {
    // API 1: POST /api/shorten
    if (req.method === "POST" && pathname === "/api/shorten") {
      let body;
      try {
        body = await readJson(req);
      } catch {
        return sendJson(res, 400, { error: "invalid JSON body" });
      }
      if (!body.long_url || !isHttpUrl(body.long_url))
        return sendJson(res, 400, { error: "long_url is required" });

      let code = body.custom_alias;
      if (code !== undefined) {
        if (!ALIAS_RE.test(code) || RESERVED.has(code))
          return sendJson(res, 400, { error: "invalid custom_alias" });
        if (links.has(code))
          return sendJson(res, 409, { error: `alias '${code}' is already taken` });
      } else {
        for (let i = 0; i < 5; i++) {
          // retry on random-code collision
          const c = randomCode();
          if (!links.has(c)) {
            code = c;
            break;
          }
        }
        if (!code) return sendJson(res, 503, { error: "try again" });
      }
      const created_at = new Date().toISOString(); // stands in for the "DB clock"
      links.set(code, { long_url: body.long_url, created_at, clicks: 0 });
      return sendJson(res, 201, {
        short_url: `${BASE_URL}/${code}`,
        code,
        long_url: body.long_url,
        created_at,
      });
    }

    // API 3 / 4: GET /api/links/:code[/analytics]
    if (req.method === "GET" && parts[0] === "api" && parts[1] === "links") {
      const rec = links.get(parts[2]);
      if (!rec) return sendJson(res, 404, { error: "link not found" });
      if (parts[3] === "analytics")
        return sendJson(res, 501, { error: "out of scope for v1" });
      return sendJson(res, 200, {
        code: parts[2],
        short_url: `${BASE_URL}/${parts[2]}`,
        long_url: rec.long_url,
        created_at: rec.created_at,
        clicks: rec.clicks,
      });
    }

    // API 2: GET /:code  (hot path — 302, not 301)
    if (req.method === "GET" && parts.length === 1) {
      const rec = links.get(parts[0]);
      if (!rec) return sendJson(res, 404, { error: "link not found" });
      rec.clicks++;
      res.writeHead(302, { Location: rec.long_url });
      return res.end();
    }

    sendJson(res, 404, { error: "not found" });
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: "internal error" });
  }
});

server.listen(PORT, () => console.log(`shortener listening on ${BASE_URL}`));
```

### 18.2 Code ব্যাখ্যা — কী করে, কেন, কী আশা করবেন

| Code | কী করে (What) | কেন (Why — spec-এর কোন অংশ) |
|------|---------------|------------------------------|
| `http.createServer` | HTTP server বানায় (TCP socket-এর ওপর) | App Server component |
| `ALPHABET` + `crypto.randomInt(62)` | ৭টা **base62** অক্ষরের random code | Decision 1; `crypto` ব্যবহার করায় `Math.random`-এর চেয়ে ভালো randomness |
| `links = new Map()` | ডেটা রাখার জায়গা | **Database-এর বদলি** — বাস্তবে shared DB হবে (stateless নীতি) |
| `ALIAS_RE`, `RESERVED` | alias-এর বৈধ অক্ষর ≤ ৩২ ও `api` আটকানো | `code VARCHAR(32)`; `GET /api` যেন code হিসেবে ধরা না পড়ে |
| `isHttpUrl` (`new URL`) | শুধু `http/https` URL গ্রহণ | "validate the URL" ধাপ |
| `readJson(... limit)` | body পড়ে, আকার সীমিত রাখে | খুব বড় body দিয়ে আক্রমণ ঠেকাতে |
| `201` / `400` / `409` | spec-এর status code অনুযায়ী উত্তর | API 1 |
| retry loop (৫ বার) | random code collision হলে আবার চেষ্টা | Decision 1-এর ফাঁক (§31) পূরণ |
| `created_at = new Date()` | server-এ timestamp বসানো | "DB clock" — এখানে server clock; আসল DB-তে `DEFAULT now()` |
| `res.writeHead(302, { Location })` | redirect পাঠায় | Decision 5 (302) |
| `rec.clicks++` | click গণনা | API 3-এর `clicks` ক্ষেত্র |
| `501` for analytics | "এখনো নেই" | API 4 — v1 out of scope |

**মূল API/Concept:** `http`, `req.method`, `res.writeHead`, `Location` header, JSON parsing, HTTP status codes, request path routing, input validation।

### 18.3 চালান ও পরীক্ষা করুন

**Terminal A — server:**
```bash
node shortener.js
```

**Terminal B — client (curl):**
```bash
# 1) Shorten with a custom alias
curl -i -X POST localhost:3000/api/shorten \
  -H 'Content-Type: application/json' \
  -d '{"long_url":"https://example.com/very/long/path","custom_alias":"my-link"}'

# 2) Shorten with a random code
curl -s -X POST localhost:3000/api/shorten \
  -H 'Content-Type: application/json' \
  -d '{"long_url":"https://example.com/very/long/path"}'

# 3) Error: missing long_url  → 400
curl -i -X POST localhost:3000/api/shorten -H 'Content-Type: application/json' -d '{}'

# 4) Error: alias taken       → 409
curl -i -X POST localhost:3000/api/shorten -H 'Content-Type: application/json' \
  -d '{"long_url":"https://a.com","custom_alias":"my-link"}'

# 5) Redirect                 → 302 + Location
curl -i localhost:3000/my-link

# 6) Unknown code             → 404
curl -i localhost:3000/nope

# 7) Metadata                 → 200
curl -s localhost:3000/api/links/my-link

# 8) Show only status + redirect target
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" localhost:3000/my-link
```

> **Windows:** `curl`-এর `\` লাইন-ব্রেক Git Bash/WSL-এ চলে; PowerShell-এ এক লাইনে লিখুন বা `curl.exe` ব্যবহার করুন।

---

## 19. Command Explanations

| Command | কী করে | বিস্তারিত |
|---------|--------|-----------|
| `mkdir -p whiteboard-to-spec && cd whiteboard-to-spec` | Folder বানায় ও ঢোকে | `-p` = আগে থেকে থাকলে error নয়; `&&` = আগেরটা সফল হলে পরেরটা |
| `touch system.specs.md` | খালি ফাইল বানায় | |
| `code system.specs.md` | VS Code-এ খোলে | |
| `node shortener.js` | Sketch server চালায় | `Ctrl+C` দিয়ে থামান; `PORT=4000 node shortener.js` দিয়ে port বদলান |
| `curl URL` | HTTP request পাঠায় | ডিফল্ট `GET` |
| `curl -i` | Response **header সহ** দেখায় | status line + `Location` দেখতে |
| `curl -s` | Silent — progress বার লুকায় | |
| `curl -X POST` | HTTP method `POST` সেট করে | |
| `curl -H 'Header: value'` | Request header যোগ করে | `Content-Type: application/json` লাগে |
| `curl -d '{...}'` | Request **body** পাঠায় | `-d` দিলে curl নিজেই `POST` ধরে নেয় |
| `curl -o /dev/null` | Body ফেলে দেয় | শুধু status দেখার জন্য |
| `curl -w "%{http_code} -> %{redirect_url}\n"` | নির্দিষ্ট তথ্য ছাপে | status code ও redirect target |
| `curl -L` | Redirect **follow** করে | `-L` ছাড়া curl 302-এ থেমে যায় (browser-এর মতো নয়) |

---

## 20. Expected Outputs

> এগুলো §18-এর sketch চালিয়ে **আসল output** (random code, তারিখ আপনার ক্ষেত্রে আলাদা হবে)।

**Server:**
```text
shortener listening on http://localhost:3000
```

**1) Shorten with custom alias → `201 Created`:**
```text
HTTP/1.1 201 Created
Content-Type: application/json
Content-Length: 150

{"short_url":"http://localhost:3000/my-link","code":"my-link","long_url":"https://example.com/very/long/path","created_at":"2026-12-01T15:34:43.564Z"}
```

**2) Shorten with random code:**
```text
{"short_url":"http://localhost:3000/2COdLNb","code":"2COdLNb","long_url":"https://example.com/very/long/path","created_at":"2026-12-01T15:34:43.612Z"}
```
→ `code` = ৭টা base62 অক্ষর ✅

**3) Missing `long_url` → `400 Bad Request`:**
```text
HTTP/1.1 400 Bad Request
{"error":"long_url is required"}
```

**4) Alias taken → `409 Conflict`:**
```text
HTTP/1.1 409 Conflict
{"error":"alias 'my-link' is already taken"}
```

**5) Redirect → `302 Found`:**
```text
HTTP/1.1 302 Found
Location: https://example.com/very/long/path
```
→ body নেই; browser `Location`-এ চলে যায়।

**6) Unknown code → `404 Not Found`:**
```text
HTTP/1.1 404 Not Found
{"error":"link not found"}
```

**7) Metadata → `200 OK`:**
```text
{"code":"my-link","short_url":"http://localhost:3000/my-link","long_url":"https://example.com/very/long/path","created_at":"2026-12-01T15:34:43.564Z","clicks":1}
```
→ আগের `GET /my-link` একবার হয়েছে বলে `clicks:1`।

**8) Analytics → `501 Not Implemented` (sketch-এর আচরণ; spec বলে v1-এ নেই):**
```text
HTTP/1.1 501 Not Implemented
{"error":"out of scope for v1"}
```

**9) Redirect target দেখা:**
```text
302 -> https://example.com/very/long/path
```

---

## 21. Error Analysis & Troubleshooting

### 21.1 API Error Reference

| Status | Body | কারণ | Client-কে কী করতে হবে |
|:------:|------|------|-----------------------|
| `400` | `{"error":"long_url is required"}` | `long_url` নেই / ভুল URL | সঠিক `http(s)://` URL দিন |
| `409` | `{"error":"alias '…' is already taken"}` | alias আগে নেওয়া | অন্য alias বাছুন বা alias বাদ দিন |
| `404` | `{"error":"link not found"}` | code DB-তে নেই | link ঠিক আছে কিনা দেখুন |
| `5xx` | — | server/DB সমস্যা | কিছুক্ষণ পর retry (backoff সহ) |

### 21.2 Sketch চালানোর সময় সাধারণ সমস্যা

| # | Symptom | কারণ | সমাধান |
|---|---------|------|--------|
| 1 | `EADDRINUSE: address already in use :::3000` | port 3000 ব্যস্ত | `PORT=3100 node shortener.js` বা পুরনো process বন্ধ করুন |
| 2 | `curl: (7) Failed to connect` | server চালু নেই | আগে Terminal A-তে `node shortener.js` |
| 3 | `400 long_url is required` অথচ URL দিয়েছেন | `Content-Type` বা JSON ভুল; Windows quoting | `-H 'Content-Type: application/json'` দিন; JSON-এ `"` ঠিক আছে কিনা দেখুন |
| 4 | `invalid JSON body` | JSON ভাঙা (শেষের `,`, single quote) | JSON validate করুন |
| 5 | Redirect-এ curl থামে | `curl` ডিফল্টে redirect follow করে না | `curl -L` অথবা `-i` দিয়ে header দেখুন |
| 6 | `409` প্রথমবারেই | আগের run-এর alias মেমরিতে আছে | server restart করুন (`Map` খালি হবে) |
| 7 | Restart-এর পর link হারায় | `Map` in-memory | স্বাভাবিক — বাস্তবে persistent DB লাগে |
| 8 | `GET /api` → 404 | `api` reserved | ইচ্ছাকৃত |
| 9 | Windows PowerShell-এ `curl -d` কাজ করে না | PowerShell-এ `curl` = `Invoke-WebRequest` alias | `curl.exe` ব্যবহার করুন |

### 21.3 Spec লেখার সময় সাধারণ সমস্যা

| Symptom | কারণ | সমাধান |
|---------|------|--------|
| Checklist-এ "API request/response নেই" | শুধু endpoint নাম লিখেছেন | body + সব status code লিখুন |
| নতুন engineer বুঝতে পারছে না | অতিরিক্ত বা অস্পষ্ট শব্দ | সংক্ষেপ করুন, উদাহরণ যোগ করুন |
| Spec ফুলে যাচ্ছে | Scope ঠিক হয়নি | Out of Scope-এ নিন |

### 🧯 Debug checklist

```bash
node --version                      # ≥ 18
curl -i localhost:3000/nope         # server সাড়া দিচ্ছে? (404 এলে চলছে)
curl -i -X POST localhost:3000/api/shorten -H 'Content-Type: application/json' -d '{}'   # 400 এলে validation কাজ করছে
```

---

## 22. Practical Exercises

### 🟢 Beginner

1. **Box আঁকুন:** বই না দেখে ৪টা box ও তীর আঁকুন; প্রতিটার কাজ লিখুন।
2. **API তালিকা:** ৪টা API-র method, path, status code একটা টেবিলে লিখুন।
3. **Base62 গুনুন:** 62⁷ হাতে/calculator-এ হিসাব করুন (≈ 3.5 trillion)। ৬ অক্ষর হলে কত? (62⁶ ≈ 56.8 billion)
4. **Status code মেলান:** নিচেরগুলো কোন code? *নতুন link তৈরি · link নেই · alias নেওয়া · redirect · ভুল input*।

### 🟡 Intermediate

5. **Spec লিখুন:** `system.specs.md` সম্পূর্ণ লিখুন ও §16-এর checklist-এ ✅ নিন।
6. **Sketch চালান:** §18 চালিয়ে ৮টা curl-এর output মেলান।
7. **নিজের feature spec করুন:** `DELETE /api/links/:code` — request/response/status (`204`? `404`?), auth লাগবে কি, কী হবে analytics-এর?
8. **Spec-এ ফাঁক খুঁজুন:** [§31](#31-spec-notes--inconsistencies-found-in-the-source)-এর অসঙ্গতিগুলো নিজে ধরার চেষ্টা করুন।
9. **Link expiry spec করুন:** কোন নতুন column (`expires_at`)? expired হলে কোন status — `404` নাকি `410 Gone`? কেন?

### 🔴 Advanced

10. **Collision hand-calc:** ১ কোটি link থাকলে random 7-char code আগে থাকার সম্ভাবনা কত? (n / 62⁷)
11. **Read-heavy design:** read:write ≈ 100:1 হলে `GET /:code`-এর জন্য কী বদলাবে? (cache, read replica) — spec-এ **নতুন component** হিসেবে Cache আঁকুন।
12. **Persistent DB:** §18-এর `Map`-এর বদলে SQLite/PostgreSQL ব্যবহার করুন; `code` **PRIMARY KEY**-র unique violation ধরে `409` ফেরত দিন; `created_at DEFAULT now()` ব্যবহার করুন।
13. **Stateless প্রমাণ:** ২টা instance (`PORT=3000`, `PORT=3001`) এক DB-তে চালিয়ে একটায় shorten, অন্যটায় redirect করুন।
14. **301 vs 302 পরীক্ষা:** Sketch-এ 302 → 301 করে browser-এ দুইবার click করুন; Network tab-এ দ্বিতীয়বার server-এ request যায় কিনা দেখুন।
15. **Analytics spec:** `click_events` table বানিয়ে `GET /api/links/:code/analytics`-এর পূর্ণ spec লিখুন (কত ডেটা? কীভাবে অ্যাসিঙ্ক লিখবেন?)।

---

## 23. Common Mistakes

| ❌ ভুল | ✅ সঠিক |
|--------|---------|
| Spec-এ শুধু box আর তীর আঁকা, text নেই | Component, flow, API, data model — সব **লিখিত** |
| API-তে শুধু success response লেখা | **সব** error (400/404/409) সহ লেখা |
| App server-এর memory-তে link রাখা | সব state **Database-এ** (stateless) |
| Redirect-এ 301 দেওয়া ও পরে analytics চাওয়া | v1-এ **302** |
| Client-এর পাঠানো timestamp বিশ্বাস করা | **DB** timestamp set করবে |
| Random code collision ভুলে যাওয়া | Unique constraint + retry |
| `api` বা অন্য route-নাম alias হতে দেওয়া | Reserved alias তালিকা রাখুন |
| Out of Scope না লেখা | স্পষ্ট করে লিখুন — scope creep ঠেকায় |
| একসাথে সব feature (auth, QR, expiry…) ঢোকানো | v1 ছোট রাখুন; পরের lab-এ যোগ করুন |
| Spec আর diagram-এ ভিন্ন তথ্য (VARCHAR(7) vs (32)) | **একটাই সত্য** রাখুন; review-এ মিলিয়ে নিন |
| "Hard to guess" মানেই secure ভাবা | Random-এর গুণমান আলাদা করে ভাবুন; abuse prevention লাগে |
| Load Balancer ও App Server একসাথে মিশিয়ে ফেলা | আলাদা component — আলাদা কাজ |
| Auth না থাকলে rate limiting নিয়ে না ভাবা | v2-তে অবশ্যই ভাবুন (out-of-scope ≠ অপ্রয়োজনীয়) |

---

## 24. Best Practices

1. 📐 **Spec = Components + Data Flow + APIs** — তিনটিই রাখুন।
2. 🎯 **ছোট, পরিষ্কার, যাচাইযোগ্য** রাখুন; প্রতিটা বাক্য পরীক্ষা করা যায় এমন হোক।
3. 🧊 **Stateless service + stateful store** — scale করা সহজ হয়।
4. 📃 **প্রতিটা decision-এর "Why"** লিখুন — ভবিষ্যতের আপনি/অন্য engineer ধন্যবাদ দেবে।
5. 🚫 **Out of Scope স্পষ্ট** — "না" বলতে পারাও design।
6. 🔢 **সংখ্যা দিন** (62⁷, status code, length ≤ 32) — Module 1-এর "NFR without a number is a wish"-এর মতো।
7. ✅ **Checklist দিয়ে review** করুন; অন্য কাউকে দিয়ে "মুখস্থ ছাড়া আঁকো" পরীক্ষা করান।
8. 🔁 **Spec-ই সত্যের উৎস** — code বদলালে spec-ও বদলান।
9. 🔒 **Error response সংজ্ঞায়িত করুন** — ক্লায়েন্ট কী পাবে আগে থেকেই জানা থাকলে integration সহজ।
10. 🧱 **API versioning ও stretch API আগে থেকে জায়গা রাখুন** (যেমন analytics)।
11. 🗃 **Spec ফাইল version control-এ রাখুন** (Git); review-এ PR-এর মতো দেখুন।
12. 📣 **Interview-তে** একই কাঠামো ব্যবহার করুন: Requirements → Entities → API → HLD → Deep dive।

---

## 25. Real-World Use Cases

| ক্ষেত্র | কীভাবে এই lab-এর ধারণা কাজে লাগে |
|---------|----------------------------------|
| **bit.ly / tinyurl / t.co** | সরাসরি এই architecture-এর বড় সংস্করণ |
| **Design Docs / RFC / ADR** | বড় কোম্পানিতে code-এর আগে design doc লেখা হয় (Spec-এর বাস্তব রূপ) |
| **API Specification (OpenAPI/Swagger)** | §11-এর API spec মেশিন-পাঠযোগ্য রূপে |
| **Interview System Design Round** | Whiteboard-এ আঁকা → লিখিত স্পষ্ট বর্ণনা |
| **Team onboarding** | নতুন engineer spec পড়ে system বোঝে |
| **Marketing links, SMS, QR campaign** | ছোট link + click tracking |
| **Load Balancer (AWS ALB/NLB, Nginx)** | §8.2-এর Load Balancer-এর বাস্তব রূপ |
| **Microservices** | Stateless service + shared data store প্যাটার্ন |
| **Redirect services (SEO, A/B test)** | 301 vs 302 সিদ্ধান্ত বাস্তবে SEO-তেও প্রভাব ফেলে |

---

## 26. Interview Questions & Answers

### 🟢 Beginner

**Q1. System spec কী?**
**A:** System কীভাবে কাজ করবে তার লিখিত blueprint — components, data flow ও APIs। Code লেখার আগে সবাই একমত হতে ব্যবহার হয়।

**Q2. URL Shortener কীভাবে কাজ করে?**
**A:** Long URL নিয়ে একটা ছোট code বানায়, `code → long_url` mapping DB-তে রাখে। ছোট link visit করলে DB থেকে খুঁজে browser-কে redirect (302) করে।

**Q3. Load balancer কী করে?**
**A:** Client-এর সব request প্রথমে ধরে (front door), TLS terminate করতে পারে, একটা app server বেছে নিয়ে forward করে এবং ভবিষ্যতে অনেক app server-এ traffic ভাগ করে।

**Q4. Stateless server মানে কী?**
**A:** Request-এর মাঝে server নিজের memory-তে স্থায়ী ডেটা রাখে না; সব state DB-তে। তাই যেকোনো server যেকোনো request সামলাতে পারে।

**Q5. HTTP 201, 302, 404, 409-এর মানে?**
**A:** 201 = তৈরি হয়েছে; 302 = অস্থায়ীভাবে অন্য URL-এ পাঠানো; 404 = পাওয়া যায়নি; 409 = conflict (alias নেওয়া)।

**Q6. Primary key কী এবং `code` কেন primary key?**
**A:** যে column row-কে unique চেনায়। আমরা সবসময় code দিয়ে খুঁজি, তাই unique + indexed থাকা দরকার।

### 🟡 Intermediate

**Q7. 301 বনাম 302 — কোনটা কেন?**
**A:** 301 স্থায়ী — browser cache করে, আমরা আর request পাই না (analytics হারায়, target বদলানো যায় না)। 302 অস্থায়ী — browser আবার জিজ্ঞেস করে। তাই v1-এ 302। (302 দিলেই analytics হয় না, শুধু সুযোগ থাকে।)

**Q8. 7-char base62 কত code দেয় এবং collision কীভাবে সামলাবেন?**
**A:** 62⁷ ≈ 3.5 trillion। Collision সম্ভব; তাই DB-তে `code` PRIMARY KEY (unique) রেখে insert-এ conflict হলে নতুন random code দিয়ে retry (সীমিত বার)। Custom alias conflict হলে `409`।

**Q9. `created_at` কেন DB set করে?**
**A:** Client মিথ্যা বা ভুল সময় পাঠাতে পারে, আর ভিন্ন client-এর clock আলাদা। DB clock একক সত্যের উৎস।

**Q10. কেন Load Balancer আলাদা component?**
**A:** App server সংখ্যা বাড়ালেও public URL একই থাকে; routing, TLS, health check এক জায়গায়।

**Q11. TLS termination কী?**
**A:** Client-এর HTTPS connection load balancer-এ শেষ হয় (decrypt); ভেতরে app server-এ সাধারণত HTTP-তে forward হয়। এতে certificate ব্যবস্থাপনা এক জায়গায় থাকে।

**Q12. Write path আর Read path আলাদা করে কেন ভাবা হয়?**
**A:** কারণ তাদের চাহিদা আলাদা: read অনেক বেশি (hot path) ও latency-সংবেদনশীল; write কম কিন্তু সঠিকতা জরুরি। তাই read-কে cache/replica দিয়ে আলাদাভাবে scale করা হয়।

### 🔴 Advanced

**Q13. Redirect latency কমাতে কী করবেন?**
**A:** Hot code গুলো **cache** (Redis/CDN edge), DB read replica, connection pooling, LB/keep-alive, ছোট response (শুধু `Location`), geo-distributed deployment। মনে রাখুন 302 হলে প্রতিবার server-এ আসে — cache তখন বাঁচায়।

**Q14. Code generation কৌশলগুলোর trade-off?**
**A:** (ক) Random base62 + retry: সহজ, collision সামলাতে হয়। (খ) Counter/Auto-increment → base62: collision নেই কিন্তু অনুমানযোগ্য ও distributed counter জটিল। (গ) Hash(long_url) প্রথম ৭ অক্ষর: একই URL → একই code (dedupe) কিন্তু collision। (ঘ) Pre-generated key service (KGS): দ্রুত, আলাদা component।

**Q15. Stateless থেকেও কীভাবে সব failure ঠেকাবেন?**
**A:** Stateless শুধু app server crash সহ্য করায়। বাকিদের জন্য: LB health check, timeout + retry (backoff, idempotency), DB replication/failover, circuit breaker, monitoring। Spec-এর "stateless" কোনো জাদু নয়।

**Q16. Idempotency এখানে কীভাবে প্রযোজ্য?**
**A:** `POST /api/shorten` retry করলে একই long_url-এর জন্য ভিন্ন code তৈরি হতে পারে (duplicate)। Client-supplied idempotency key বা `custom_alias` দিয়ে বা (long_url→code) dedupe দিয়ে সামলানো যায়। `GET /:code` স্বভাবতই idempotent।

**Q17. Abuse/Security সমস্যা কী কী?**
**A:** Spam/phishing link, enumeration (code অনুমান করে ঘোরা), open-redirect অপব্যবহার, DoS। প্রতিকার: rate limiting, URL safety check, CAPTCHA, alias blacklist, longer random codes। (v1-এ ইচ্ছাকৃতভাবে বাদ।)

**Q18. Database কীভাবে scale করবেন?**
**A:** Read replica (read-heavy); `code` hash করে **sharding**; cache; পুরনো link archive। `code`-ই shard key হতে পারে কারণ সব lookup code-ভিত্তিক।

### 🏗️ System Design Interview Perspective

**Q19. "Design a URL Shortener" — কীভাবে শুরু করবেন (Delivery Framework দিয়ে)?**

| ধাপ | সময় | উত্তরে কী বলবেন |
|-----|------|------------------|
| **Requirements** | ৫–৭ মিনিট | **FR:** shorten, redirect, (ঐচ্ছিক) custom alias। **NFR (সংখ্যা সহ):** "৯৫% redirect ≤ ১০০ ms, uptime ≥ ৯৯.৯৯%, read:write ≈ ১০০:১"। **Scope out:** auth, expiry, QR, analytics |
| **Entities** | ৩–৫ মিনিট | Link (code, long_url, created_at); (পরে) User, ClickEvent |
| **API** | ৫–৭ মিনিট | `POST /api/shorten`, `GET /:code` (302/404) |
| **High-level design** | ১০–১৫ মিনিট | Client → LB → stateless App → DB (+ Cache) |
| **Deep dive** | ১০–১৫ মিনিট | Code generation ও collision, 301 vs 302, cache, DB sharding/replication, rate limiting, availability |

**Q20. Traffic অনেক বাড়লে কী বদলাবেন?**
**A:** App server horizontally scale (stateless বলে সহজ) → Cache layer → DB read replica → sharding। প্রতিটা ধাপে trade-off (consistency vs availability, cost) ব্যাখ্যা করুন।

**Q21. কেন 302, এবং আপনি কখন 301 বেছে নেবেন?**
**A:** Analytics/target-বদল দরকার → 302। যদি link কখনো বদলাবে না এবং server load/latency কমানো অগ্রাধিকার → 301 (SEO-ও সুবিধা)। সিদ্ধান্ত requirement-নির্ভর — এটা NFR trade-off।

**Q22. NFR-এর উদাহরণ (সংখ্যাসহ) বলুন।**
**A:** "৯৫% redirect ≤ ১০০ ms ১০ হাজার concurrent user-এ"; "Uptime ≥ ৯৯.৯৯%"; "Short code ৭ অক্ষর, ≥ ১০⁹ link সমর্থন"। (Module 1: *A NFR without a number is just a wish.*)

---

## 27. Cheat Sheet / এক নজরে

```
WHITEBOARD → SPEC → CODE        (এই lab = মাঝের ধাপ)

SPEC = Components + Data Flow + APIs      → short · clear · testable

SYSTEM : URL Shortener      GOAL : long URL → short code ; short code → redirect

COMPONENTS (4)
  Client ─► Load Balancer ─► App Server (stateless) ─► Database (links)
  LB: TLS terminate · route · forward      DB: ONLY place with state

APIs
  POST /api/shorten                 201 {short_url,code,long_url,created_at} | 400 | 409
  GET  /:code                       302 Location:<long_url> | 404      ← HOT PATH
  GET  /api/links/:code             200 {…, clicks} | 404              (stretch)
  GET  /api/links/:code/analytics   (out of scope v1)                  (stretch)

DATA   links(code PK VARCHAR(32), long_url TEXT NOT NULL, created_at TIMESTAMP NOT NULL)
       custom alias = same `code` column ; created_at set by DB

DECISIONS (9)
  1 code = 7 random base62 → 62^7 ≈ 3.5 trillion
  2 stateless app            3 single table          4 LB separate
  5 302 (not 301)            6 alias optional → 409  7 DB sets created_at
  8 no delete v1             9 no auth v1

OUT OF SCOPE  auth · custom domains · expiry · QR · passwords · spam

VERIFY (6)    draw 4 boxes · 4 APIs w/ req+resp · schema types · 2 flows · out-of-scope · 302 stated

HTTP CODES    200 OK · 201 Created · 302 Found · 400 Bad Req · 404 Not Found · 409 Conflict
NETWORK       DNS → TCP handshake → TLS handshake → HTTP · port 443 · redirect = 2 round trips
301 vs 302    301 = cached forever (no analytics, can't change) | 302 = re-check (v1 choice)

curl          -i (headers) · -s (silent) · -X POST · -H · -d · -L (follow redirect) · -w (format)
```

---

## 28. Key Takeaways

1. 📝 **Whiteboard-এ idea আঁকা হয়; Spec-এ সেই idea স্পষ্ট করে লেখা হয়** — তারপরই code।
2. 🧩 Spec তিনটি প্রশ্নের উত্তর দেয়: **অংশগুলো কী? কীভাবে কথা বলে? user কী call করতে পারে?**
3. 🧊 **Stateless app + stateful database** = সহজে scale, crash সহনীয়।
4. 🚪 **API-র সব সম্ভাব্য response** (success + error) আগে থেকেই লিখে রাখুন।
5. 🔀 **302 vs 301** — ছোট সিদ্ধান্ত, বড় প্রভাব (analytics, cache, flexibility)।
6. 🔢 **62⁷ ≈ 3.5 trillion** — কিন্তু collision-কে অবহেলা নয়।
7. 🗄 **DB clock = source of truth** — client-কে বিশ্বাস নয়।
8. 🚫 **Out of Scope = পরিণত design-এর লক্ষণ** — "কোথায় থামতে হবে" জানাই আসল skill।
9. ✅ **Checklist দিয়ে review** — spec ভালো কিনা যাচাইয়ের উপায় আছে।
10. 🌐 Spec-এর প্রতিটা তীর একটা **network call** — latency ও failure ভুলবেন না।

---

## 29. Additional Resources

| Resource | লিংক / নোট |
|----------|-----------|
| HTTP redirects (MDN) | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections> |
| HTTP status codes (MDN) | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Status> |
| `curl` manual | <https://curl.se/docs/manpage.html> |
| Node.js `http` module | <https://nodejs.org/api/http.html> |
| OpenAPI Specification | <https://spec.openapis.org/oas/latest.html> — API spec-এর মানসম্মত ফরম্যাট |
| *System Design Interview* — Alex Xu | "Design a URL Shortener" অধ্যায় |
| *Designing Data-Intensive Applications* — Martin Kleppmann | Replication, partitioning, consistency |
| Architecture Decision Records (ADR) | Design decision লেখার জনপ্রিয় ফরম্যাট |
| পূর্ববর্তী নোট | [Module 1 – Delivery Framework](../../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) · [Module 2 – Networking](../../2%20-%20Networking%20in%20System%20Design/README.md) · [Lab – Hello, Distributed System](../Hello%2C%20Distributed%20System/README.md) |

---

## 30. Summary / সারসংক্ষেপ

**English:**
You turned a four-box whiteboard sketch of a **URL Shortener** into a **complete, reviewable spec**: four components (Client, Load Balancer, stateless App Server, Database), two flows (shorten, redirect), four APIs with exact request/response shapes and status codes, a one-table data model, nine justified design decisions, and an explicit out-of-scope list. A six-point checklist tells you when the spec is good enough for a new engineer to build from.

**বাংলা:**
আপনি whiteboard-এর ৪-box **URL Shortener** স্কেচকে একটা **সম্পূর্ণ, review-যোগ্য spec**-এ রূপান্তর করলেন: ৪টা component (Client, Load Balancer, stateless App Server, Database), ২টা flow (shorten, redirect), ৪টা API (request/response ও status code সহ), ১টা table-এর data model, ৯টা যুক্তিসহ design decision ও স্পষ্ট out-of-scope তালিকা। ছয় প্রশ্নের checklist বলে দেয় spec যথেষ্ট ভালো কিনা।

> 🏁 *A good spec is one a new engineer can read once and start building from. If this document clears the checklist, it is ready to render into real code.*

---

## 31. Spec Notes & Inconsistencies Found in the Source

> একজন ভালো reviewer হিসেবে source-এ পাওয়া কিছু অসঙ্গতি (ভালো spec review-এর অনুশীলন!):

| # | কী পাওয়া গেছে | কোথায় | পরামর্শ |
|:-:|---------------|--------|---------|
| 1 | `code` column-এর type: **`VARCHAR(32)`** (লেখা ও one-page spec) বনাম **`VARCHAR(7)`** (schema diagram) | §12 vs diagram | Custom alias ≤ 32 অক্ষর হওয়ায় **`VARCHAR(32)`** সঠিক ধরা হয়েছে; diagram ঠিক করা উচিত |
| 2 | ডোমেইন নাম: `shortener.com` (লেখা) বনাম `short.ly` / `sho.rt` (কিছু diagram) | Diagram গুলো | উদাহরণ ডোমেইন — আসলে কোনো প্রভাব নেই; তবে spec-এ একটাই রাখা ভালো |
| 3 | ফাইলের নাম: `system.specs.md` (heading) বনাম `system.spec.md` (diagram) | §15 | একটা নাম ঠিক করে নিন (এই README `system.specs.md` ব্যবহার করে) |
| 4 | Random code **collision handling** বলা নেই | Decision 1 | Unique constraint + retry যোগ করুন (§13.1, §18) |
| 5 | **Alias-এর বৈধ অক্ষর** ও reserved word (`api`) বলা নেই | API 1 | Alias নিয়ম (regex) ও reserved তালিকা spec-এ লিখুন |
| 6 | **Long URL-এর সর্বোচ্চ দৈর্ঘ্য** ও URL scheme (`http/https` only?) বলা নেই | API 1 | সীমা ও allowed scheme লিখুন (`javascript:` ঠেকাতে) |
| 7 | "**4 APIs**" (checklist) বনাম "**2 core + 2 stretch**" | §11, §16 | Checklist-এ stretch API-ও বাধ্যতামূলক ধরা হয়েছে — স্পষ্ট করে বলা ভালো |
| 8 | NFR (latency, availability, scale) **spec-এ নেই** | পুরো spec | বাস্তব spec-এ সংখ্যাসহ NFR যোগ করুন (Module 1) |
| 9 | Failure/timeout আচরণ (DB ডাউন হলে কী?) বলা নেই | Flows | `5xx` ও retry নীতি যোগ করা যায় |

---

## 32. Folder Contents

```
Whiteboard to Spec/
├── README.md                       ← এই ডকুমেন্ট
├── raw content.docx                # মূল lab (spec, diagrams, API, checklist)
├── Whiteboard to Spec.docx         # বাংলা ব্যাখ্যা (সহজ ভাষায় পুরো spec)
└── assets/                         # README-তে ব্যবহৃত diagram (raw content.docx থেকে বের করা)
    ├── whiteboard-to-spec.png      # Whiteboard idea → System spec
    ├── spec-three-parts.png        # Spec = Components + Data Flow + APIs
    ├── architecture-overview.png   # Client → LB → App → DB
    ├── component-client.png
    ├── component-load-balancer.png
    ├── component-app-server.png
    ├── component-database.png
    ├── flow-shorten.png            # Write flow (POST /api/shorten)
    ├── flow-redirect.png           # Read flow (GET /:code)
    ├── schema-links-table.png      # links table schema
    └── example-rows.png            # Example rows
```

> 📝 **Note:** Spec-এর সব মূল তথ্য (API, schema, decision, out-of-scope, checklist) `raw content.docx` থেকে নেওয়া। **§9 (Networking Fundamentals), §13-এর গভীর ব্যাখ্যা, §18 (Reference Sketch), §19–§22, §23–§26 ও §31** শেখার সুবিধার জন্য যোগ করা — মূল lab-এ নেই। §18-এর code Node v24-এ চালিয়ে যাচাই করা; এটি course-এর পরবর্তী lab-এর code নয়।
