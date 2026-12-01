# 📘 Lab: System Brief — URL Shortener

> **Course:** System Design and Backend Engineering with AWS
> **Module:** Introduction to System Design & Interview Strategy → Lab (capstone of Labs 1–3)
> **Level / লেভেল:** Beginner → Intermediate
> **Deliverable / জমা:** `system-brief.md` — একটা document, যা পড়ে নতুন engineer সরাসরি কাজ শুরু করতে পারে
> **Stack (reference code):** Node.js · HTTP · TCP · SQLite (`node:sqlite`) · `curl`
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়)
> **Sources / সোর্স:** `raw content.docx` (original lab) · `System Brief URL Shortener.docx` (Bengali explainer)

> *"It is small enough to read in five minutes and start coding. Anything not listed here is out of scope for v1."*
> — পাঁচ মিনিটে পড়া যায়, পড়েই কোড শুরু করা যায়। এখানে যা নেই, তা v1-এর বাইরে।

![System Brief = Requirements + Network Observation + System Spec](assets/system-brief-overview.png)

---

## 📑 Table of Contents / সূচিপত্র

1. [Executive Summary](#1-executive-summary)
2. [Module Overview](#2-module-overview)
3. [Learning Outcomes](#3-learning-outcomes)
4. [The System Brief (the deliverable)](#4-the-system-brief-the-deliverable)
5. [Requirements Deep-Dive (FR · NFR · Scope)](#5-requirements-deep-dive-fr--nfr--scope)
6. [Networking Theory](#6-networking-theory)
7. [Client–Server Communication](#7-clientserver-communication)
8. [TCP/IP Concepts](#8-tcpip-concepts)
9. [Socket Programming](#9-socket-programming)
10. [Connection Lifecycle](#10-connection-lifecycle)
11. [Latency & RTT Analysis](#11-latency--rtt-analysis)
12. [Observed Failure Mode → Design Consequences](#12-observed-failure-mode--design-consequences)
13. [System Spec: Architecture, Flows, APIs, Data Model](#13-system-spec-architecture-flows-apis-data-model)
14. [Capacity & Back-of-Envelope Math](#14-capacity--back-of-envelope-math)
15. [Code Deep-Dive (Reference Implementation)](#15-code-deep-dive-reference-implementation)
16. [Step-by-Step Walkthrough](#16-step-by-step-walkthrough)
17. [Hands-On Examples & Expected Outputs](#17-hands-on-examples--expected-outputs)
18. [Terminal Command Breakdown](#18-terminal-command-breakdown)
19. [Common Errors & Fixes](#19-common-errors--fixes)
20. [Interview Questions (Beginner → Advanced)](#20-interview-questions-beginner--advanced)
21. [System Design Connections](#21-system-design-connections)
22. [Production Best Practices](#22-production-best-practices)
23. [Cheat Sheet](#23-cheat-sheet--এক-নজরে)
24. [Revision Notes](#24-revision-notes--দ্রুত-ঝালাই)
25. [Key Takeaways](#25-key-takeaways)
26. [Gaps & Inconsistencies in the Source Brief](#26-gaps--inconsistencies-in-the-source-brief)
27. [Additional Resources](#27-additional-resources)
28. [Folder Contents](#28-folder-contents)

---

## 1. Executive Summary

**English.**
This lab consolidates three earlier labs into one **System Brief** for a **URL Shortener** (like bit.ly):

| From | Contributes | Answers |
|------|-------------|---------|
| **Lab 1** — Requirements | FR-1…FR-6, three NFRs, scope | **What** must the system do, and **how well**? |
| **Lab 2** — Network test | A *measured* failure (partial failure) and latency (RTT ≈ 1–3 ms → ≈ 200 ms) | **What breaks** on a real network? |
| **Lab 3** — System Spec | 4 components, 2 flows, 4 APIs, 1 table, 7 decisions | **How** is it built? |

The result is a short document a new engineer can read in five minutes and start building from. This README explains every line of that brief, the networking theory under it, a **tested reference implementation**, and interview-ready notes.

**বাংলা।**
এই Lab তিনটা আগের Lab-কে এক করে একটা **System Brief** বানায় — **URL Shortener**-এর জন্য (bit.ly-এর মতো)। Lab 1 বলে **কী** করতে হবে ও **কতটা ভালো**; Lab 2 দেখায় **কোথায় ভাঙে** (বাস্তব network-এ পরীক্ষা করে); Lab 3 বলে **কীভাবে** বানাতে হবে। শেষে এমন একটা সংক্ষিপ্ত document পাওয়া যায়, যা পাঁচ মিনিটে পড়ে কাজ শুরু করা যায়।

### 🎯 One-paragraph mental model

```
User pastes long URL ──► system returns 7-char code ──► anyone opening the code is redirected (302) to the long URL
Goal numbers :  p99 < 100 ms @ 10,000 redirects/s  ·  99.9% uptime  ·  99.999999999% durability @ 100 writes/s
Shape        :  Client → Load Balancer → App Server (stateless) → Database (all state)
```

---

## 2. Module Overview

```mermaid
flowchart LR
    L1["Lab 1<br/>Requirements<br/>(what & how well)"] --> B
    L2["Lab 2<br/>Hello, Distributed System<br/>(what breaks)"] --> B
    L3["Lab 3<br/>Whiteboard to Spec<br/>(how it's built)"] --> B
    B["📄 system-brief.md<br/>one document · 5-minute read"] --> C["Next labs:<br/>render the brief into real code"]
```

| Item | Detail |
|------|--------|
| **Type** | Documentation / consolidation lab — *no code is required* |
| **Task** | Create `system-brief.md` and add all sections (requirements, observed failure, spec) |
| **Why it matters** | In interviews and real teams, a short, accurate brief aligns everyone before code is written |
| **Related notes** | [Module 1 – Delivery Framework](../../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) · [Module 2 – Networking](../../2%20-%20Networking%20in%20System%20Design/README.md) · [Lab – Hello, Distributed System](../Hello%2C%20Distributed%20System/README.md) · [Lab – Whiteboard to Spec](../Whiteboard%20to%20Spec/README.md) |

> ℹ️ **What this README adds beyond the lab:** the lab itself has no code. §9, §15, §17 contain **extra, runnable reference code** (TCP demo + a full SQLite-backed implementation of the brief). They were executed to produce the outputs shown. They are learning aids, **not** part of the official lab.

---

## 3. Learning Outcomes

After this lab you can / এই Lab শেষে আপনি পারবেন:

- ✅ Write a **system brief** that merges requirements, observed failures and a spec / তিনটা উৎস এক document-এ আনতে
- ✅ Separate **FR / NFR / Scope** and attach **numbers** to NFRs / NFR-এ সংখ্যা বসাতে
- ✅ Explain **p99**, **availability budget** (99.9% ≈ 43.2 min / 30 days) and **durability** (11 nines) / এগুলো ব্যাখ্যা করতে
- ✅ Describe client-server communication, **TCP handshake**, ports, sockets, FIN/RST / TCP-র মূল ধারণা বলতে
- ✅ Measure **RTT** and reason about **latency budgets** / RTT মেপে latency budget করতে
- ✅ Turn an *observed* failure into **design rules** (stateless app, budgeted latency, don't trust the network) / দেখা failure থেকে design নিয়ম বের করতে
- ✅ Specify APIs with exact status codes (`201/400/409`, `302/404`) / API spec লিখতে
- ✅ Spot **tensions** inside a spec (e.g. *click per redirect* vs *100 writes/s*) / spec-এর ভেতরের দ্বন্দ্ব ধরতে
- ✅ Do **back-of-envelope** capacity math / হিসাব করে capacity বের করতে
- ✅ Answer interview questions on URL shorteners at beginner → advanced level / Interview-র প্রশ্নের উত্তর দিতে

---

## 4. The System Brief (the deliverable)

> The lab asks you to **create a markdown file named `system-brief.md` and add all contents**. Below is that document (content from the lab; one typo fixed in §2 — see [§26](#26-gaps--inconsistencies-in-the-source-brief)).

```markdown
# System Brief: URL Shortener

This brief pulls together the requirements doc, Observed Failure Mode, and the system
spec into one document so that any new engineer can read and start building from it.
The system turns a long URL into a short code, and redirects anyone who clicks that
code to the original URL.

## 1. Requirements (from Lab 1)

**Problem:** Build a URL shortener like bit.ly. A user pastes a long URL, gets back a
short code. Visiting the short code returns a redirect to the long URL.

**Functional Requirements**
- FR-1: Accept a long URL and return a 7-character short code.
- FR-2: Redirect a short code to the original URL (302).
- FR-3: Return 404 for an unknown short code.
- FR-4: Accept an optional custom alias.
- FR-5: Reject duplicate custom aliases (409).
- FR-6: Record a click (timestamp + user-agent) per redirect.

**Non-Functional Requirements (the 3 drivers)**
| NFR          | Metric            | Target          | Load                 |
|--------------|-------------------|-----------------|----------------------|
| Latency      | Redirect time     | p99 < 100 ms    | 10,000 redirects/sec |
| Availability | Endpoint uptime   | 99.9%           | Same load            |
| Durability   | Link data loss    | 99.999999999%   | 100 writes/sec       |

**Scope**
- In: shorten, redirect, custom aliases, basic clicks.
- Out (v1): login, custom domains, expiry, QR codes, spam detection.
- Stretch: bulk CSV import.

## 2. Observed Failure Mode (from Lab 2)

In the network test, two Node.js processes talked over TCP (one client, one server).
The failure we observed was **partial failure**: the server was killed with SIGKILL while
the client was still alive. The client saw the socket close, logged `line closed`, and
exited cleanly. We also measured latency: RTT was ~1-3 ms on localhost, and ~200 ms when
we added a 200 ms delay on the server side.

What this means for our design:
- The network tells us if the other side is alive. We cannot assume the database or app
  server is reachable at all times.
- Latency is real and must be budgeted (NFR-1: p99 < 100 ms).
- The app server must stay stateless. If one crashes mid-request, the next request should
  just go to another app server and read the same database.

## 3. System Spec (from Lab 3)

**Components (4 boxes):** Client -> Load Balancer -> App Server -> Database.
The database holds all state; everything else is stateless.

**Data Flow**
- Shorten (write): Client -> LB -> App Server -> Database (write {code, long_url}) -> 201 with short URL.
- Redirect (read): Client -> LB -> App Server -> Database (lookup by code) -> 302 with Location: long_url.

**APIs**
- POST /api/shorten -> 201 returns {short_url, code}; 400 on bad input; 409 if alias taken.
- GET /:code -> 302 to long URL, or 404.
- GET /api/links/:code -> metadata (stretch).
- GET /api/links/:code/analytics -> click data (stretch).

**Data Model (one table):** links(code VARCHAR(32) PK, long_url TEXT NOT NULL, created_at TIMESTAMP NOT NULL)

**Key Design Decisions**
- Short code: 7 random base62 chars (~3.5 trillion options).
- App server: stateless, any server can handle any request.
- Database: single table, all state lives here.
- Custom aliases: optional, can collide (409 on duplicate).
- created_at: set by the database clock, not the client.
- Redirect: 302 (not 301), so we can add analytics later.
- v1 has no delete and no auth.

## Conclusion
This brief combines all the requirements: the *what* (FRs, NFRs, a network failure we
observed) and the *how* (4 components, 2 main APIs, one table). Anything not listed here
is out of scope for v1.
```

**বাংলায় সারকথা:** Brief-এর তিন অংশ — (১) **Requirements**: কী করবে + কত ভালো করবে + কোথায় থামবে; (২) **Observed Failure**: Lab 2-তে যা দেখা গেছে এবং তার ফলে design-এ কী নিয়ম আসে; (৩) **System Spec**: কীভাবে বানানো হবে।

---

## 5. Requirements Deep-Dive (FR · NFR · Scope)

### 5.1 Functional Requirements — *"What does it do?"*

| ID | Requirement | সহজ ব্যাখ্যা | HTTP | Example |
|----|-------------|--------------|------|---------|
| **FR-1** | Accept a long URL, return a **7-char** short code | লম্বা URL দিলে ৭ অক্ষরের code পাবেন | `POST /api/shorten` → `201` | `https://example.com/a/very/long/link` → `aB3xd9z` |
| **FR-2** | Redirect code → original URL (**302**) | Short link খুললে আসল site-এ নিয়ে যায় | `GET /:code` → `302` | `GET /aB3xd9z` → `Location: https://example.com/...` |
| **FR-3** | Unknown code → **404** | ভুল code হলে "পাওয়া যায়নি" | `GET /:code` → `404` | `GET /zzzzzzz` → `404` |
| **FR-4** | Optional **custom alias** | নিজের পছন্দের code | body-তে `custom_alias` | `my-course` |
| **FR-5** | Duplicate alias → **409** | alias নেওয়া থাকলে Conflict | `POST` → `409` | দ্বিতীয়বার `my-course` চাইলে |
| **FR-6** | Record **click** (timestamp + user-agent) per redirect | প্রতিটা click-এর সময় ও browser সংরক্ষণ | (redirect-এর পাশে) | `2026-12-01T…Z`, `Chrome` |

**FR-6 — Click tracking:**

| Click | Timestamp | User-Agent |
|:-----:|-----------|------------|
| 1 | 10:00 AM | Chrome |
| 2 | 10:05 AM | Firefox |
| 3 | 10:12 AM | Mobile Browser |

- **Timestamp** = ঘটনা কখন ঘটেছে। **User-Agent** = HTTP request header, যা client software জানায় (যেমন `Mozilla/5.0 … Chrome/…`)।
- ⚠️ User-Agent **নির্ভরযোগ্য পরিচয় নয়** — fake করা যায়।
- ⚠️ **Performance trade-off:** click লিখতে গিয়ে redirect ধীর হতে পারে। *Brief বলেনি এটা sync না async* — এটা implementation-এর সময়ের গুরুত্বপূর্ণ engineering decision (দেখুন [§15](#15-code-deep-dive-reference-implementation))।
- 🔒 Privacy: user-agent/IP ব্যক্তিগত তথ্যের কাছাকাছি — retention নীতি লাগে।

### 5.2 Non-Functional Requirements — *"How well?"* (the 3 drivers)

| NFR | Metric | Target | Load | মানে (বাংলায়) |
|-----|--------|--------|------|----------------|
| **Latency** | Redirect time | **p99 < 100 ms** | **10,000 redirects/sec** | ৯৯% redirect ১০০ ms-এর মধ্যে, প্রতি সেকেন্ডে ১০ হাজার request-এও |
| **Availability** | Endpoint uptime | **99.9%** | একই load | প্রায় সবসময় চালু |
| **Durability** | Link data loss | **99.999999999%** (11 nines) | **100 writes/sec** | একবার save হলে link হারাবে না |

> 🏆 **Golden rule (Module 1):** *A NFR without a number is just a wish.* এই brief-এর সব NFR-এ **metric + target + load** আছে — ঠিক এটাই ভালো NFR।

#### (a) Latency, p99 ও Throughput

- **Latency** = একটা request-এর সম্পূর্ণ হতে সময়। **Throughput** = প্রতি সময়ে কত request সামলায় (10,000/s)। দুটো আলাদা।
- **p99** = ৯৯% request এই সময়ের মধ্যে শেষ। *Average নয়!*

```
10 টা request (ms):  10 10 10 10 10 10 10 10 10 500
Average = (9×10 + 500) / 10 = 59 ms     ← "সব ঠিক আছে" মনে হয়
p90 ≈ 10 ms ... কিন্তু শেষ user পেয়েছে 500 ms ← average এটা লুকায়
```
এজন্য **p95/p99** ব্যবহার হয় — ধীর user-দের অভিজ্ঞতা দেখাতে।

#### (b) Availability — Downtime budget

| Availability | Downtime / 30 days | Downtime / year |
|:------------:|-------------------:|----------------:|
| 99% | 7.2 h | 3.65 days |
| **99.9% ("three nines")** | **43.2 min** | **8.76 h** |
| 99.99% | 4.32 min | 52.6 min |
| 99.999% | 25.9 s | 5.26 min |

*30 দিন = 43,200 মিনিট; 0.1% = 43.2 মিনিট।* ⚠️ বাস্তব SLA-তে কোন সময়-জানালা ও কোন endpoint ধরা হবে তা নির্দিষ্ট করতে হয়।

**Series vs Parallel availability:**

```
Series (সবগুলো কাজ করতেই হবে):   A = A_lb × A_app × A_db
   0.9995 × 0.9995 × 0.9995 ≈ 0.9985  → 99.85%  ❌ target 99.9% মিস!

Parallel (যেকোনো একটা চললেই হয়): A = 1 − (1−a)^n
   2 app server, প্রতিটা 99.9% → 1 − 0.001² = 99.9999%  (✅ কিন্তু শুধু যদি failure স্বাধীন হয়)
```
**শিক্ষা:** component বাড়ালে availability কমে; redundancy (একাধিক app server, replica) দিয়ে তা ফেরাতে হয়। একই power/network/DB-র ওপর নির্ভর করলে redundancy কাজ করে না (shared dependency)।

#### (c) Durability — 11 nines

- **Durability** = save হওয়ার পর data **হারাবে না**। (Availability = *এখন* পাওয়া যায় কিনা; Durability = *কখনো* হারাবে কিনা।)
- 99.999999999% = বছরে প্রতিটা object হারানোর সম্ভাবনা ≈ 10⁻¹¹ (Amazon S3 এই ধরনের লক্ষ্য প্রকাশ করে)। উদাহরণ: ১ কোটি object থাকলে বছরে ≈ 10⁷ × 10⁻¹¹ = 10⁻⁴ → **১০,০০০ বছরে একটা**।
- এটা **শুধু একটা DB দিয়ে হয় না।** লাগে: persistent storage, **WAL (Write-Ahead Log)**, **replication**, **backup**, recovery পরিকল্পনা।

| | **Replication** | **Backup** |
|---|-----------------|------------|
| কী | data-র কপি অন্য node-এ | আলাদা recovery কপি (পুরনো version সহ) |
| সাহায্য করে | দ্রুত failover, availability | ভুল delete/corruption থেকে ফেরা |
| ঝুঁকি | ভুল **delete/corruption replica-তেও ছড়ায** | restore-এ সময় লাগে |

> ✅ Replication ≠ Backup। দুটোই দরকার।

#### (d) Throughput numbers

- **10,000 redirects/s** (read-heavy) বনাম **100 writes/s** (shorten) → **read : write = 100 : 1**। তাই read path-ই সবচেয়ে গুরুত্বপূর্ণ (hot path)।

### 5.3 Scope — *"How far?"*

| ✅ In scope (v1) | 🚫 Out (v1) | 🌱 Stretch |
|------------------|-------------|-----------|
| shorten · redirect · custom alias · basic clicks | login · custom domains · expiry · QR codes · spam detection | bulk CSV import |

> **Module 1 কথা:** Scope = "কতদূর যাবো" — *It's not about how much you know, it's about where to stop.*

---

## 6. Networking Theory

### 6.1 Layers (TCP/IP model) — এই system কোথায় কী ব্যবহার করে

| Layer | কাজ | এই brief-এ |
|-------|-----|-------------|
| **Application** | HTTP, DNS, TLS-এর ওপরের বার্তা | `POST /api/shorten`, `GET /:code`, `302`, `Location`, `User-Agent` |
| **Transport** | TCP/UDP, port, reliability | TCP, port **443** (client↔LB) ও app port (LB↔App) |
| **Internet/Network** | IP address, routing | Client IP → LB IP → App IP → DB IP |
| **Link/Physical** | MAC, তার/Wi-Fi | NIC, ethernet/Wi-Fi |

> OSI-র Layer 5-6-7 ≈ TCP/IP-র Application। (বিস্তারিত: [Module 2](../../2%20-%20Networking%20in%20System%20Design/README.md))

### 6.2 What happens before the first byte of a redirect

```mermaid
sequenceDiagram
    participant B as Browser
    participant D as DNS
    participant L as Load Balancer :443
    B->>D: ① DNS lookup (sho.rt → IP)
    D-->>B: IP address
    B->>L: ② TCP SYN
    L-->>B: SYN-ACK
    B->>L: ACK  (connection ESTABLISHED = 1 RTT)
    B->>L: ③ TLS handshake (TLS 1.3 = 1 RTT)
    L-->>B: certificate + keys
    B->>L: ④ GET /aB3xd9z  (encrypted)
    L-->>B: ⑤ 302 Found + Location   (1 RTT)
```

**RTT গণনা (নতুন connection):** TCP **1** + TLS 1.3 **1** + HTTP request/response **1** = **3 RTT** (TLS 1.2 হলে 4 RTT)। **Keep-alive** connection আবার ব্যবহার করলে শুধু **1 RTT**। → [§11](#11-latency--rtt-analysis)-এ কেন এটা p99 < 100 ms-এর জন্য জরুরি।

### 6.3 HTTP essentials used here

| Concept | মান |
|---------|-----|
| Methods | `POST` (তৈরি), `GET` (পড়া) |
| Status | `200` OK · `201` Created · `302` Found · `400` Bad Request · `404` Not Found · `409` Conflict · `5xx` server error |
| Headers | `Location` (redirect target), `User-Agent` (click tracking), `Content-Type: application/json` |
| 301 vs 302 | 301 = স্থায়ী, browser cache করে (analytics হারায়); **302 = অস্থায়ী → v1 সিদ্ধান্ত** |

### 6.4 TLS termination ও Load Balancer

- **TLS termination:** client-এর HTTPS LB-তে শেষ; ভেতরে LB → App সাধারণ HTTP (বা ইচ্ছে হলে re-encrypt)। Certificate এক জায়গায় থাকে।
- **LB-র কাজ:** route → health-check → healthy app server-এ forward → traffic ভাগ।
- **L4 vs L7:** L4 শুধু IP+port দেখে (দ্রুত); L7 HTTP path/header দেখে (path-based routing, TLS termination)।

---

## 7. Client–Server Communication

| Term | ব্যাখ্যা |
|------|---------|
| **Client** | যে request পাঠায় (browser/mobile) |
| **Server** | যে request প্রক্রিয়া করে response দেয় |
| **আপেক্ষিক** | একই machine এক জায়গায় server, অন্য জায়গায় client — App Server → DB-র সময় App Server = client |

```mermaid
flowchart LR
    C["Client<br/>(browser)"] -- "① HTTPS request" --> LB["Load Balancer<br/>(server to client,<br/>client to app)"]
    LB -- "② HTTP forward" --> A["App Server<br/>(server to LB,<br/>client to DB)"]
    A -- "③ SQL" --> D[("Database<br/>(server)")]
    D -. "④ row / ack" .-> A
    A -. "⑤ 302 / 201 / 4xx" .-> LB
    LB -. "⑥ response" .-> C
```

**Request–Response মডেল:** প্রতিটা তীর (→) একটা **network call** — অর্থাৎ **latency + failure ঝুঁকি**। ৪টা box = অন্তত ৩টা network hop। এজন্যই Lab 2-র শিক্ষা এখানে সরাসরি প্রযোজ্য।

---

## 8. TCP/IP Concepts

### 8.1 TCP vs UDP

| | **TCP** (এই system) | **UDP** |
|---|----------------------|---------|
| Connection | ✅ handshake আগে | ❌ নেই |
| Reliability | ✅ হারালে retransmit, ক্রম ঠিক | ❌ |
| Chunking | segment + sequence number | datagram |
| গতি | তুলনামূলক ধীর | দ্রুত |
| কেন এখানে? | link/redirect **হারালে চলবে না**; HTTP/1.1, HTTP/2 TCP-র ওপর চলে | live video/voice/DNS/gaming |

> HTTP/3 (QUIC) UDP-র ওপর চলে, কিন্তু নিজে reliability যোগ করে — এখানে বিস্তারিত দরকার নেই।

### 8.2 IP, Port, MAC, Socket

| | কী চিহ্নিত করে | উদাহরণ |
|---|-----------------|--------|
| **IP** | network-এ device | `203.0.113.10` |
| **Port** | device-এর ভেতরে application | `443` (HTTPS), `3000` (app) |
| **MAC** | hop-to-hop physical ঠিকানা | `AA:BB:…` |
| **Socket** | IP + Port = connection-এর প্রান্ত | `127.0.0.1:4100` |

**Connection-কে চেনার ৪-tuple:** `(src IP, src port, dst IP, dst port)`। Client-এর **ephemeral port** OS দেয় (Linux ডিফল্ট ≈ 32768–60999)। তাই এক client একই server-এ অনেক connection খুলতে পারে।

### 8.3 3-way handshake ও connection বন্ধ

```
খোলা :  Client ──SYN──► Server
         Client ◄─SYN-ACK─ Server
         Client ──ACK──► Server        ⇒ ESTABLISHED  (1 RTT)

বন্ধ  :  A ──FIN──► B    (আমার পাঠানো শেষ)
         A ◄──ACK── B
         A ◄──FIN── B    (আমারও শেষ)
         A ──ACK──► B    ⇒ CLOSED  (যে পক্ষ আগে বন্ধ করে সে TIME_WAIT-এ কিছুক্ষণ থাকে)

জোরপূর্বক: RST — হঠাৎ বিচ্ছিন্ন (মৃত socket-এ লিখলে / কেউ শোনেনি এমন port-এ SYN গেলে)
```

| Signal / Error | মানে | কখন |
|----------------|------|-----|
| **FIN** | ভদ্র বিদায় | process ঠিকভাবে বন্ধ, বা server **SIGKILL** হলে OS socket বন্ধ করলে (Lab 2) |
| **RST** | জোর করে বিচ্ছিন্ন | মৃত socket-এ লেখা; `ECONNRESET` |
| `ECONNREFUSED` | কেউ ওই port-এ শুনছে না | server চালু হয়নি |
| `ETIMEDOUT` | কোনো সাড়া নেই | firewall/network নেই |

### 8.4 Keep-alive ও ports exhaustion (production সতর্কতা)

- প্রতি request-এ নতুন TCP connection খুললে **১০,০০০ req/s**-এ অসংখ্য connection → ephemeral port ও `TIME_WAIT` ভরে যেতে পারে, CPU খরচ বাড়ে।
- সমাধান: **HTTP keep-alive / connection pooling** (LB↔App, App↔DB), HTTP/2।

---

## 9. Socket Programming

> Lab 2-র মূল ধারণাটা এখানে ছোট করে ধরা হলো। (পূর্ণ lab: [Hello, Distributed System](../Hello%2C%20Distributed%20System/README.md))
> ⚠️ নিচের কোড **এই README-র অতিরিক্ত উদাহরণ** — মূল lab-এর নয়; Node v24-এ চালিয়ে output যাচাই করা।

### 9.1 `tcp-demo.js` — echo server + RTT-মাপা client

```js
"use strict";
// Minimal TCP echo server + client that measures RTT and logs the connection lifecycle.
const net = require("node:net");
const PORT = 4100;
const DELAY_MS = Number(process.env.DELAY_MS || 0);

const server = net.createServer((sock) => {
  console.log(`[server] connection from ${sock.remoteAddress}:${sock.remotePort}`);
  sock.setEncoding("utf8");
  let buf = "";
  sock.on("data", (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) !== -1) {          // newline framing
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      setTimeout(() => sock.write(`echo:${line}\n`), DELAY_MS); // simulated delay
    }
  });
  sock.on("end", () => console.log("[server] client sent FIN (end)"));
  sock.on("close", () => { console.log("[server] socket closed"); server.close(); });
  sock.on("error", (e) => console.error("[server] error:", e.code));
});

server.listen(PORT, "127.0.0.1", () => {
  const client = net.createConnection({ host: "127.0.0.1", port: PORT });
  const sent = new Map();
  const rtts = [];
  let n = 0;
  client.setEncoding("utf8");
  client.setTimeout(3000, () => { console.error("[client] timeout"); client.destroy(); });

  client.on("connect", () => {
    console.log(`[client] connected ${client.localAddress}:${client.localPort} -> ${client.remoteAddress}:${client.remotePort}`);
    sendNext();
  });
  let buf = "";
  client.on("data", (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      const key = line.replace("echo:", "");
      const rtt = Number(process.hrtime.bigint() - sent.get(key)) / 1e6;
      rtts.push(rtt);
      console.log(`[client] ${line}  RTT=${rtt.toFixed(2)}ms`);
      if (n < 3) sendNext(); else client.end(); // FIN: "I'm done sending"
    }
  });
  client.on("end", () => console.log("[client] server sent FIN"));
  client.on("close", () => console.log(`[client] closed. RTTs: [${rtts.map((x) => x.toFixed(1)).join(", ")}] ms`));
  client.on("error", (e) => console.error("[client] error:", e.code));

  function sendNext() {
    const msg = `msg-${++n}`;
    sent.set(msg, process.hrtime.bigint());
    client.write(msg + "\n");
  }
});
```

### 9.2 কোড ব্যাখ্যা — কী করে · কেন · কী আশা করবেন

| Code | কী করে (What) | কেন (Why) |
|------|---------------|-----------|
| `net.createServer(cb)` | TCP server; নতুন connection এলে `cb(socket)` | Server socket = "listening socket"; প্রতি client-এর জন্য আলাদা connection socket |
| `server.listen(PORT, "127.0.0.1")` | port-এ শোনা শুরু (loopback) | `bind` + `listen`; শুধু নিজের machine থেকে access |
| `net.createConnection({host,port})` | client socket + 3-way handshake | `connect` — সফল হলে `'connect'` event |
| `sock.setEncoding("utf8")` | `Buffer`-এর বদলে string | সুবিধা |
| `buf += chunk` + `indexOf("\n")` | **message framing** | TCP **byte stream** — একটা write ≠ একটা `data` event; boundary নিজে বানাতে হয় |
| `setTimeout(..., DELAY_MS)` | নকল delay | Lab 2-র ২০০ ms পরীক্ষা |
| `process.hrtime.bigint()` | উচ্চ-নির্ভুল ঘড়ি | RTT মাপতে; `Date.now()`-এর চেয়ে ভালো (monotonic) |
| `client.setTimeout(3000, …)` | idle timeout | partner হারিয়ে গেলে অনন্ত অপেক্ষা এড়াতে |
| `client.end()` | **FIN** পাঠায় | "আমার পাঠানো শেষ" (half-close) |
| `'end'` / `'close'` / `'error'` | lifecycle event | `end`=অপর পক্ষের FIN; `close`=socket পুরো বন্ধ; `error`=যেমন `ECONNREFUSED` |

### 9.3 Socket API ↔ Node.js ম্যাপিং

| POSIX socket call | Node.js |
|-------------------|---------|
| `socket()` + `bind()` + `listen()` | `net.createServer().listen()` |
| `accept()` | server callback `(socket) => …` |
| `connect()` | `net.createConnection()` |
| `send()` / `recv()` | `socket.write()` / `'data'` event |
| `shutdown(SHUT_WR)` | `socket.end()` |
| `close()` | `socket.destroy()` |

### 9.4 চালান

```bash
node tcp-demo.js                 # কোনো delay নেই
DELAY_MS=200 node tcp-demo.js    # ২০০ ms delay (Windows PowerShell: $env:DELAY_MS=200; node tcp-demo.js)
```

**Output (আসল run — Windows মেশিন):**
```text
[server] connection from 127.0.0.1:64151
[client] connected 127.0.0.1:64151 -> 127.0.0.1:4100
[client] echo:msg-1  RTT=4.84ms
[client] echo:msg-2  RTT=15.37ms
[client] echo:msg-3  RTT=15.60ms
[server] client sent FIN (end)
[server] socket closed
[client] server sent FIN
[client] closed. RTTs: [4.8, 15.4, 15.6] ms
```
```text
# DELAY_MS=200
[client] echo:msg-1  RTT=213.97ms
[client] echo:msg-2  RTT=202.65ms
[client] echo:msg-3  RTT=204.26ms
[client] closed. RTTs: [214.0, 202.6, 204.3] ms
```
> 📌 **ব্যাখ্যা:** delay দিলে RTT ≈ **২০০ ms** — Lab 2-র ফলাফলের সাথে মেলে। *Delay ছাড়া* আমার Windows মেশিনে ৫–১৬ ms এসেছে (Lab 2-র Linux VM-এ ≈ ১–৩ ms)। এই বাড়তি সম্ভবত Windows timer granularity (≈ 15.6 ms) থেকে — আমরা এটা আলাদা করে যাচাই করিনি। **শিক্ষা:** RTT পরিবেশ-নির্ভর; সবসময় নিজের মেশিনে মাপুন।

**Refused test** (কেউ শুনছে না এমন port):
```bash
node -e "require('net').createConnection({host:'127.0.0.1',port:4999}).on('error',e=>console.log('client error:',e.code))"
# client error: ECONNREFUSED
```

---

## 10. Connection Lifecycle

### 10.1 TCP connection state machine (সরল)

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> LISTEN: server listen()
    CLOSED --> SYN_SENT: client connect() / send SYN
    LISTEN --> SYN_RECEIVED: receive SYN / send SYN-ACK
    SYN_SENT --> ESTABLISHED: receive SYN-ACK / send ACK
    SYN_RECEIVED --> ESTABLISHED: receive ACK
    ESTABLISHED --> FIN_WAIT: close() / send FIN
    ESTABLISHED --> CLOSE_WAIT: receive FIN / send ACK
    CLOSE_WAIT --> LAST_ACK: close() / send FIN
    FIN_WAIT --> TIME_WAIT: receive FIN / send ACK
    LAST_ACK --> CLOSED: receive ACK
    TIME_WAIT --> CLOSED: timeout (2×MSL)
    ESTABLISHED --> CLOSED: RST (abort)
```

### 10.2 Node.js event ক্রম (client socket)

```
createConnection → 'lookup' → 'connect' → ('data' …) → [peer FIN] 'end' → 'close'
                                                   └→ [error] 'error' → 'close'
```

### 10.3 একটা redirect request-এর জীবনচক্র

| # | ধাপ | কে | সময় (মোটামুটি) |
|:-:|-----|----|----------------|
| 1 | DNS lookup | Browser | cache থাকলে ≈ 0 |
| 2 | TCP handshake | Browser ↔ LB | 1 RTT |
| 3 | TLS handshake | Browser ↔ LB | 1 RTT (TLS 1.3) |
| 4 | HTTP request | Browser → LB → App | ½ RTT + hop |
| 5 | Route lookup | App → DB | DB query time |
| 6 | Click enqueue | App (in-memory) | ≈ µs |
| 7 | `302 Found` | App → LB → Browser | ½ RTT |
| 8 | Browser নিজে `long_url`-এ যায় | **আমাদের server নয়** | — |

### 10.4 Lifecycle-এর চারটা failure বিন্দু

```mermaid
flowchart TD
    A[Client] -->|DNS fails| X1["❌ ENOTFOUND"]
    A -->|no listener| X2["❌ ECONNREFUSED"]
    A -->|packet drop / firewall| X3["❌ ETIMEDOUT"]
    A -->|server dies mid-request| X4["❌ FIN (end) or RST (ECONNRESET)"]
    A -->|all OK| OK["✅ 302 / 201"]
```

---

## 11. Latency & RTT Analysis

### 11.1 সংজ্ঞা

```
RTT          = (client → server) + (server → client)        [শুধু network]
Latency      = RTT + server processing + queueing           [পুরো request]
Redirect time (NFR-1) = কোথায় মাপা হচ্ছে তা ঠিক করতে হবে!
```

![Data flows: shorten (write) & redirect (read)](assets/data-flows.png)

### 11.2 Lab 2-র মাপা সংখ্যা

| পরীক্ষা | RTT | শিক্ষা |
|---------|-----|--------|
| Localhost, delay নেই | ≈ 1–3 ms (Lab 2 Linux) | network প্রায় বিনা খরচে |
| Server-এ ২০০ ms delay | ≈ 200 ms | server-side delay সরাসরি RTT-তে যোগ হয় |
| আমার মেশিন (Windows) | 5–16 ms / ≈ 203–214 ms | পরিবেশভেদে আলাদা |

### 11.3 Latency budget — p99 < 100 ms কীভাবে ভাগ হবে? *(উদাহরণ — brief-এ নেই)*

| উপাদান | বাজেট (উদাহরণ) | মন্তব্য |
|--------|----------------|---------|
| LB (TLS শেষ + forward) | ≈ 2–5 ms | |
| App (parse + logic) | ≈ 1–3 ms | stateless, হালকা |
| **DB / cache lookup** | ≈ 1–10 ms | index থাকলে; cache থাকলে ≈ 1 ms |
| LB ↔ App ↔ DB network | ≈ 1–3 ms | একই region/AZ |
| Queueing (ভিড়) | বাকিটা | load বাড়লে এটাই p99 বাড়ায় |
| **Client ↔ edge RTT** | **নিয়ন্ত্রণে নেই** | নিচে দেখুন |

### 11.4 ⚠️ Physics: দূরত্ব বনাম 100 ms

আলো optical fiber-এ ≈ **200,000 km/s** (Module 2-এর whiteboard)। তাই:

```
ঢাকা → US East ≈ 12,500 km (সরলরেখা, আনুমানিক)
এক-পথ ≥ 12,500 / 200,000 ≈ 62 ms   ⇒  RTT ≥ ~125 ms (বাস্তব রুট লম্বা, তাই আরও বেশি)
```
**মানে:** user যদি সার্ভার থেকে অনেক দূরে হয়, **client-থেকে-মাপা p99 < 100 ms পদার্থবিজ্ঞানের কারণেই অসম্ভব**। তাই:
1. NFR-এ লিখুন **কোথায় মাপা হচ্ছে** (যেমন *"server-side, LB-তে request ঢোকা থেকে response বেরোনো পর্যন্ত"*)।
2. অথবা user-এর কাছে সার্ভার/**CDN edge** রাখুন।
3. নতুন connection-এ **3 RTT**: RTT = 50 ms হলে শুধু handshake-ই **150 ms** → **keep-alive / HTTP/2 / TLS session resumption** বাধ্যতামূলক।

### 11.5 আমার মাপা read-path performance (reference implementation)

> একই মেশিনে server ও load generator, Windows, Node v24, SQLite (WAL), `GET /course` (302), 64 concurrent keep-alive connection — **শুধু বোঝার জন্য**, আপনার সংখ্যা আলাদা হবে।

| Run | Requests | Errors | RPS | p50 | p95 | **p99** | max |
|-----|---------:|-------:|----:|----:|----:|--------:|----:|
| #1 (warm-up) | 20,000 | 0 | 6,691 | 7.5 ms | 21.7 ms | **30.1 ms** | 140 ms |
| #2 | 20,000 | 0 | 9,191 | 6.0 ms | 11.0 ms | **17.6 ms** | 90 ms |

- ✅ এক Node process প্রায় **৭–৯ হাজার RPS**; p99 ≈ **18–30 ms** (১০০ ms-এর অনেক নিচে) — *কিন্তু* এটা localhost, নেটওয়ার্ক-হীন, load-generator একই মেশিনে।
- 🧮 **10,000 RPS** পেতে ≥ ২টা instance + LB দরকার (নিরাপদে ৪–৫, N+1)।
- `max` অনেক বড় (90–140 ms): **tail latency** — GC, warm-up, scheduler। এজন্য average নয়, p99 দেখি।

---

## 12. Observed Failure Mode → Design Consequences

### 12.1 Lab 2-তে কী ঘটেছিল

```mermaid
sequenceDiagram
    participant X as chaos.sh
    participant S as server.js
    participant C as client.js
    C->>S: hello-1
    S-->>C: ack (≈200 ms delay)
    X->>S: kill -9 (SIGKILL) 💀
    Note over S: process vanishes instantly — no goodbye
    S--xC: OS closes socket → FIN
    C->>C: 'end' → "line closed", exit 0
    Note over C: Client still alive. Server gone = PARTIAL FAILURE
```

| শব্দ | ব্যাখ্যা |
|------|----------|
| **Partial failure** | সিস্টেমের একটা অংশ গেল, বাকিটা চলছে |
| **SIGKILL** | ধরা/উপেক্ষা করা যায় না এমন "মেরে ফেলো" signal — crash/power-loss নকল করে |
| **cleanly exit** | client কোনো crash ছাড়াই `process.exit(0)` করেছে |
| **client সব সময় তাৎক্ষণিক টের পায় না** | পরের communication-এর সময় FIN (`end`) বা RST (`ECONNRESET`) দেখে |

### 12.2 Brief-এর তিনটি সিদ্ধান্ত ← Lab 2-র তিনটি প্রমাণ

| Lab 2-র পর্যবেক্ষণ | Brief-এর নিয়ম | URL Shortener-এ কীভাবে প্রয়োগ |
|--------------------|----------------|-------------------------------|
| Server মরলেও client চলে; আমরা জানি **পরেরবার** কথা বলতে গেলে | **"We cannot assume the DB or app server is reachable at all times"** | প্রতিটা hop-এ **timeout + error handling**; LB **health check**; DB error → `5xx` + retry |
| RTT ≈ 200 ms যোগ হলে latency লাফায় | **"Latency is real and must be budgeted (p99 < 100 ms)"** | latency budget ([§11.3](#113-latency-budget--p99--100-ms-কীভাবে-ভাগ-হবে-উদাহরণ--brief-এ-নেই)); click লেখা hot path-এর **বাইরে** |
| দুই process-এর আলাদা memory/PID | **"App server must stay stateless"** | যেকোনো app server যেকোনো request সামলায়; সব state DB-তে |

```mermaid
flowchart LR
    LB[Load Balancer] --> A1["App #1 💀 crashed"]
    LB --> A2["App #2 ✅"]
    A1 -.-> DB[(Shared DB)]
    A2 --> DB
    classDef dead fill:#fdd,stroke:#c00;
    class A1 dead;
```
**Request retry:** App #1 মাঝপথে মরলে পরের request App #2-তে যায়, **একই DB** থেকে একই উত্তর দেয় — ডেটা হারায় না, কারণ memory-তে কিছু ছিল না।

> ⚠️ Stateless **সব** failure সমাধান করে না। LB, DB, retry, failure handling আলাদাভাবে design করতে হয়।

---

## 13. System Spec: Architecture, Flows, APIs, Data Model

### 13.1 Architecture — 4 boxes

![Client → Load Balancer → App Server → Database](assets/architecture-four-boxes.png)

| Component | Job | State? |
|-----------|-----|:------:|
| **Client** | URL paste, short link open, `302` follow | — |
| **Load Balancer** | TLS terminate, route, forward, (পরে) traffic ভাগ | ❌ |
| **App Server** | validate, code তৈরি, DB read/write, `201/302/4xx` | ❌ stateless |
| **Database** | `code → long_url` (+ created_at) স্থায়ীভাবে | ✅ **একমাত্র state** |

### 13.2 Flows

**Shorten (write):**
```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant L as Load Balancer
    participant A as App Server
    participant D as Database
    C->>L: POST /api/shorten {long_url, custom_alias?}
    L->>A: forward
    A->>A: validate · code = alias ?? random 7 base62
    A->>D: INSERT (code, long_url)
    alt PRIMARY KEY conflict
        D-->>A: duplicate
        A-->>C: 409 Conflict (alias) / retry new code (random)
    else saved
        D-->>A: OK (created_at = DB clock)
        A-->>C: 201 Created {short_url, code}
    end
```

**Redirect (read) — click async:**
```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant L as Load Balancer
    participant A as App Server
    participant D as Database
    C->>L: GET /aB3xd9z
    L->>A: forward
    A->>D: SELECT long_url WHERE code = ?
    alt found
        D-->>A: row
        A->>A: enqueue click (timestamp + user-agent)
        A-->>C: 302 Found · Location: long_url
        A--)D: later: batched INSERT clicks
    else not found
        D-->>A: empty
        A-->>C: 404 Not Found
    end
```

### 13.3 APIs

| # | API | Success | Errors | Notes |
|:-:|-----|---------|--------|-------|
| 1 | `POST /api/shorten` | `201 {short_url, code}` | `400` bad input · `409` alias taken | body: `long_url` (বাধ্যতামূলক), `custom_alias` (ঐচ্ছিক) |
| 2 | `GET /:code` | `302 Location: long_url` | `404` | **hot path** |
| 3 | `GET /api/links/:code` | `200` metadata | `404` | stretch |
| 4 | `GET /api/links/:code/analytics` | click data | `404` | stretch |

### 13.4 Data model

![links table](assets/schema-links-table.png)

| Column | Type | Constraint | Notes |
|--------|------|------------|-------|
| `code` | `VARCHAR(32)` | **PK** | 7 random base62 chars, বা custom alias |
| `long_url` | `TEXT` | `NOT NULL` | আসল URL |
| `created_at` | `TIMESTAMP` | `NOT NULL` | **DB clock** set করে |

> FR-6 (click) রাখতে হলে **দ্বিতীয় table** (`clicks`) দরকার — brief-এর "one table" model এটা ধরেনি ([§26](#26-gaps--inconsistencies-in-the-source-brief))। আমাদের reference code `clicks` table যোগ করেছে।

### 13.5 Design decisions

| Decision | কেন |
|----------|-----|
| 7 random **base62** (62⁷ = 3,521,614,606,208 ≈ 3.5 trillion) | ছোট, টাইপ-যোগ্য, অনেক code। Collision সম্ভব → unique PK + retry |
| **Stateless** app | যেকোনো server যেকোনো request; crash সহনীয়; scale সহজ |
| **Single table** (DB-তে সব state) | key lookup, join নেই |
| Custom alias optional, **409** | alias = শুধু user-বাছা `code` |
| `created_at` = **DB clock** | client বিশ্বাসযোগ্য নয় |
| **302** (not 301) | পরে analytics/target-বদল সম্ভব; 301 browser-এ চিরকাল cache |
| No delete, no auth (v1) | scope ছোট রাখা |

---

## 14. Capacity & Back-of-Envelope Math

> সব সংখ্যা brief-এর NFR থেকে **নেওয়া হিসাব**, আর যেখানে "ধরে নিলাম" বলা আছে সেগুলো **আমার অনুমান**।

| বিষয় | গণনা | ফল |
|-------|------|-----|
| Redirects / দিন (যদি সবসময় 10k/s) | 10,000 × 86,400 | **864 M/day** |
| Shorten / দিন | 100 × 86,400 | **8.64 M/day** |
| Read : Write | 10,000 : 100 | **100 : 1** |
| Links / বছর | 8.64 M × 365 | ≈ **3.15 B** |
| 5 বছরে | × 5 | ≈ **15.8 B links** |
| Code space ব্যবহার (5 বছর) | 15.8 B / 3.52 T | ≈ **0.45%** |
| `links` storage (ধরে নিলাম ≈ 500 B/row) | 15.8 B × 500 B | ≈ **7.9 TB** |
| 302 response bandwidth (≈ 400 B) | 10,000 × 400 B | ≈ **4 MB/s (~32 Mbit/s)** |
| App instance (ধরে নিলাম ≈ 3,000 RPS/instance) | 10,000 / 3,000 → 4, N+1 | **≈ 5** |
| Cache hit 95% হলে DB read | 10,000 × 5% | ≈ **500 reads/s** |

### 🚨 সবচেয়ে বড় আবিষ্কার: FR-6 বনাম NFR-3 লোড

```
FR-6: "Record a click per redirect"
Redirect rate = 10,000/s   ⇒   click write = 10,000 rows/s   (NFR-3-এ লেখা 100 writes/s-এর 100 গুণ!)

প্রতি click ≈ 200 B (ধরে নিলাম): 864 M/day × 200 B ≈ 173 GB/day ≈ 63 TB/year
```
**ফলাফল:** প্রতি click-কে প্রধান DB-তে সরাসরি লেখা **100 writes/s বাজেটের বাইরে** এবং redirect latency নষ্ট করবে। বিকল্প:

| পদ্ধতি | সুবিধা | ঝুঁকি |
|--------|--------|-------|
| **Async buffer + batch insert** (আমাদের code) | সহজ, hot path-এ ≈ 0 খরচ | process crash-এ buffer-র click হারায় (**লাখ নয়, শেষ ≤ 100 ms**) |
| **Queue (Kafka/SQS) → consumer → analytics store** | durable, scale হয় | অতিরিক্ত component |
| **Sampling / aggregation** (counter per code per minute) | storage অনেক কম | raw click হারায় |
| **আলাদা analytics DB (columnar)** | বিশ্লেষণে দ্রুত | জটিলতা |

> 🎯 **Interview সোনা:** requirement-এর ভেতরের সংখ্যাগুলো একে অপরের সাথে মিলিয়ে দেখা — এটাই senior-দের লক্ষণ।

---

## 15. Code Deep-Dive (Reference Implementation)

> ⚠️ **এটা মূল lab-এর নয়।** Brief-কে সরাসরি code-এ নামালে কী হয় তা দেখাতে একটা **zero-dependency Node.js + SQLite** সার্ভার।
> • Node **≥ 22.5** (`node:sqlite` — এখনো experimental; production-এ PostgreSQL/MySQL ব্যবহার করুন)।
> • আমরা Node v24-এ চালিয়ে [§17](#17-hands-on-examples--expected-outputs)-এর সব output যাচাই করেছি।
> • **Graceful-shutdown (`SIGTERM`) handler** Windows মেশিনে যাচাই করা যায়নি (Windows-এ `kill` সরাসরি process মারে); Linux-এ `kill -TERM <pid>` দিয়ে পরীক্ষা করুন।

### 15.1 `brief-server.js`

```js
"use strict";
const http = require("node:http");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const DB_PATH = process.env.DB_PATH || "brief.db";
const FLUSH_MS = 100;      // how often buffered clicks are written
const FLUSH_BATCH = 500;   // ...or as soon as this many are buffered

const ALPHABET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; // base62
const ALIAS_RE = /^[A-Za-z0-9_-]{1,32}$/;
const RESERVED = new Set(["api", "healthz"]);

// ---------- Database (the ONLY place with state) ----------
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;            -- write-ahead log: durability + concurrent reads
  CREATE TABLE IF NOT EXISTS links (
    code       TEXT PRIMARY KEY,        -- 7 random base62 chars, or a custom alias (<= 32)
    long_url   TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))  -- DB clock
  );
  CREATE TABLE IF NOT EXISTS clicks (   -- FR-6
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    code       TEXT NOT NULL,
    clicked_at TEXT NOT NULL,
    user_agent TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_clicks_code ON clicks(code);
`);
const q = {
  insertLink: db.prepare("INSERT INTO links (code, long_url) VALUES (?, ?)"),
  getLink: db.prepare("SELECT code, long_url, created_at FROM links WHERE code = ?"),
  insertClick: db.prepare("INSERT INTO clicks (code, clicked_at, user_agent) VALUES (?, ?, ?)"),
  countClicks: db.prepare("SELECT COUNT(*) AS n FROM clicks WHERE code = ?"),
  recentClicks: db.prepare(
    "SELECT clicked_at, user_agent FROM clicks WHERE code = ? ORDER BY id DESC LIMIT 10",
  ),
};

// ---------- Click recording: OFF the redirect hot path ----------
let clickBuf = [];
function flushClicks() {
  if (clickBuf.length === 0) return;
  const batch = clickBuf;
  clickBuf = [];
  try {
    db.exec("BEGIN");
    for (const c of batch) q.insertClick.run(c.code, c.at, c.ua);
    db.exec("COMMIT");
  } catch (err) {
    try { db.exec("ROLLBACK"); } catch {}
    console.error("click flush failed, dropping batch:", err.message);
  }
}
const flushTimer = setInterval(flushClicks, FLUSH_MS);

// ---------- Helpers ----------
function randomCode(len = 7) {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[crypto.randomInt(62)];
  return s;
}
function json(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(data),
  });
  res.end(data);
}
function readJson(req, limit = 100_000) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const chunks = [];
    req.on("data", (c) => {
      n += c.length;
      if (n > limit) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString() || "{}")); }
      catch { reject(new Error("bad json")); }
    });
    req.on("error", reject);
  });
}
const isHttpUrl = (s) => {
  try { const u = new URL(s); return u.protocol === "http:" || u.protocol === "https:"; }
  catch { return false; }
};
const isDuplicateKey = (err) => /UNIQUE|PRIMARY KEY/i.test(err.message);

// ---------- HTTP server ----------
const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  const parts = pathname.split("/").filter(Boolean);
  try {
    if (req.method === "GET" && pathname === "/healthz") return json(res, 200, { ok: true });

    // FR-1 / FR-4 / FR-5 : POST /api/shorten
    if (req.method === "POST" && pathname === "/api/shorten") {
      let body;
      try { body = await readJson(req); } catch { return json(res, 400, { error: "invalid JSON body" }); }
      if (!body.long_url || !isHttpUrl(body.long_url))
        return json(res, 400, { error: "long_url is required" });

      const alias = body.custom_alias;
      if (alias !== undefined && (!ALIAS_RE.test(alias) || RESERVED.has(alias)))
        return json(res, 400, { error: "invalid custom_alias" });

      for (let attempt = 0; attempt < 5; attempt++) {
        const code = alias ?? randomCode();
        try {
          q.insertLink.run(code, body.long_url); // PRIMARY KEY enforces uniqueness
        } catch (err) {
          if (!isDuplicateKey(err)) throw err;
          if (alias !== undefined)
            return json(res, 409, { error: `alias '${alias}' is already taken` });
          continue; // random-code collision -> try a fresh code
        }
        const row = q.getLink.get(code); // created_at comes from the DB clock
        return json(res, 201, {
          short_url: `${BASE_URL}/${code}`, code,
          long_url: row.long_url, created_at: row.created_at,
        });
      }
      return json(res, 503, { error: "could not allocate a code, retry" });
    }

    // stretch: metadata + analytics
    if (req.method === "GET" && parts[0] === "api" && parts[1] === "links") {
      const row = q.getLink.get(parts[2] ?? "");
      if (!row) return json(res, 404, { error: "link not found" });
      flushClicks(); // read-your-clicks
      const total = q.countClicks.get(row.code).n;
      if (parts[3] === "analytics")
        return json(res, 200, { code: row.code, total_clicks: total, recent: q.recentClicks.all(row.code) });
      return json(res, 200, { ...row, short_url: `${BASE_URL}/${row.code}`, clicks: total });
    }

    // FR-2 / FR-3 / FR-6 : GET /:code  (HOT PATH)
    if (req.method === "GET" && parts.length === 1) {
      const row = q.getLink.get(parts[0]);
      if (!row) return json(res, 404, { error: "link not found" });
      clickBuf.push({ code: row.code, at: new Date().toISOString(), ua: req.headers["user-agent"] ?? null });
      if (clickBuf.length >= FLUSH_BATCH) setImmediate(flushClicks);
      res.writeHead(302, { Location: row.long_url });
      return res.end();
    }
    json(res, 404, { error: "not found" });
  } catch (err) {
    console.error(err);
    json(res, 500, { error: "internal error" });
  }
});
server.requestTimeout = 10_000; // total time allowed to receive a request
server.headersTimeout = 5_000;
server.keepAliveTimeout = 5_000;

server.listen(PORT, () => console.log(`brief server on ${BASE_URL} (db: ${DB_PATH})`));

// ---------- Graceful shutdown ----------
function shutdown() {
  console.log("shutting down: stop accepting, flush clicks, close db");
  clearInterval(flushTimer);
  server.close(() => { flushClicks(); db.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
```

### 15.2 Brief → Code ম্যাপ

| Brief item | কোড কোথায় | কীভাবে |
|------------|-----------|--------|
| **FR-1** 7-char code | `randomCode()` | `crypto.randomInt(62)` × 7, base62 |
| **FR-2** redirect 302 | `GET /:code` | `res.writeHead(302, { Location })` |
| **FR-3** 404 | `GET /:code` / `getLink` empty | `json(res, 404, …)` |
| **FR-4** custom alias | `custom_alias` → `code = alias ?? randomCode()` | regex + reserved তালিকা |
| **FR-5** 409 | `isDuplicateKey` | **DB PRIMARY KEY**-ই আসল রক্ষক (race-safe) |
| **FR-6** click | `clickBuf` + `flushClicks()` | batch transaction, hot path-এর বাইরে |
| **NFR-1** latency | prepared statements, async click, keep-alive timeout | পড়ার পথ ছোট |
| **NFR-2** availability | `GET /healthz`, stateless, graceful shutdown | LB health-check |
| **NFR-3** durability | `PRAGMA journal_mode = WAL`, persistent file | (replication/backup প্রোডাকশনে আলাদা) |
| `created_at` = DB clock | `DEFAULT (strftime(...))` | client থেকে নেয় না |
| Stateless app | সব লিঙ্ক DB-তে | in-memory শুধু click buffer |

### 15.3 গুরুত্বপূর্ণ কোড-সিদ্ধান্ত — কেন

| কোড | কী করে | কেন |
|-----|--------|-----|
| `try { INSERT } catch (duplicate)` | আগে check না করে সরাসরি insert | **check-then-insert race** এড়ায়। ১০টা parallel request একই alias চাইলে ঠিক **১টা** `201`, বাকি `409` (আমরা পরীক্ষা করেছি) |
| retry loop (৫ বার) | random code collision-এ নতুন code | Brief-এর ফাঁক পূরণ |
| `RESERVED = {api, healthz}` | alias হিসেবে বন্ধ | `/api`, `/healthz` route-এর সাথে সংঘর্ষ এড়াতে |
| `isHttpUrl` | শুধু `http/https` | `javascript:`/`file:` ইত্যাদি ঠেকাতে |
| `readJson(limit)` | body আকার সীমা | বড় body-র আক্রমণ |
| `clickBuf` + `setInterval` + batch transaction | click ব্যাচে লেখা | hot path-এ DB write নেই; ৫০০টা একসাথে এক transaction-এ |
| `flushClicks()` on metadata | নিজের click নিজে দেখা | read-your-writes |
| `server.requestTimeout/headersTimeout/keepAliveTimeout` | timeout | slow-client, অনন্ত অপেক্ষা ঠেকাতে |
| `SIGTERM` handler | graceful shutdown | চলমান request শেষ + click flush + DB close |

### 15.4 ⚖️ Trade-off (সৎভাবে)

- **Click buffer in-memory:** process crash হলে শেষ ≤ 100 ms-এর click হারায়। FR-6 "basic clicks" বলায় গ্রহণযোগ্য — কিন্তু **link data (`links`)** কখনো buffer-এ থাকে না (NFR-3 রক্ষিত)।
- **SQLite = single node:** NFR-2 (availability) ও NFR-3 (11 nines) এখানে পূরণ হয় **না**। প্রোডাকশনে managed DB + replication/backup লাগে।
- **Stateless?** একাধিক instance চালালে প্রত্যেকের নিজস্ব click buffer — ঠিক আছে (প্রত্যেকে নিজের click লেখে); কিন্তু SQLite ফাইল শেয়ার করা যায় না → shared DB ছাড়া scale-out নয়।

---

## 16. Step-by-Step Walkthrough

### Part A — `system-brief.md` তৈরি (lab-এর কাজ)

1. Folder-এ যান: `cd "System Brief URL Shortener"`
2. ফাইল বানান: `touch system-brief.md` (Windows PowerShell: `New-Item system-brief.md`)
3. [§4](#4-the-system-brief-the-deliverable)-এর কনটেন্ট paste করুন।
4. **Requirements** অংশ লিখুন (FR-1…6, NFR টেবিল, Scope)।
5. **Observed Failure Mode** লিখুন — *কী ঘটেছিল* + *design-এ কী মানে*।
6. **System Spec** লিখুন — components, flows, APIs, data model, decisions।
7. **Conclusion** লিখুন।
8. যাচাই (checklist):
   - [ ] সব FR আছে (6টা)?
   - [ ] NFR-এ metric + target + load আছে?
   - [ ] scope in/out/stretch আছে?
   - [ ] failure mode থেকে ৩টা design নিয়ম বেরিয়েছে?
   - [ ] 4 box, 2 flow, 4 API, 1 table আছে?
   - [ ] "anything not listed is out of scope" বাক্য আছে?

### Part B — (ঐচ্ছিক) Reference code চালান

1. `tcp-demo.js` চালান ([§9](#9-socket-programming)) — RTT দেখুন।
2. `brief-server.js` সংরক্ষণ করে চালান:
   ```bash
   PORT=3000 DB_PATH=brief.db node brief-server.js
   ```
3. [§17](#17-hands-on-examples--expected-outputs)-এর `curl` কমান্ড একে একে চালিয়ে output মেলান।
4. Load দিন (§17.3) এবং p99 দেখুন।
5. Server restart করে দেখুন link ও click থেকে গেছে (durability)।

---

## 17. Hands-On Examples & Expected Outputs

> নিচের সব output **আসল run** থেকে (ধরণ আপনার random code/সময় আলাদা হবে)।

### 17.1 `curl` পরীক্ষা

```bash
H='Content-Type: application/json'
curl -s localhost:3000/healthz
curl -i -X POST localhost:3000/api/shorten -H "$H" -d '{"long_url":"https://example.com/very/long/path","custom_alias":"course"}'
curl -s -X POST localhost:3000/api/shorten -H "$H" -d '{"long_url":"https://example.com/b"}'
curl -i -X POST localhost:3000/api/shorten -H "$H" -d '{"long_url":"https://x.com","custom_alias":"course"}'
curl -i -X POST localhost:3000/api/shorten -H "$H" -d '{"long_url":"ftp://x"}'
curl -s -X POST localhost:3000/api/shorten -H "$H" -d '{"long_url":"https://x.com","custom_alias":"api"}'
for ua in Chrome Firefox Safari; do curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" -A "$ua" localhost:3000/course; done
curl -i localhost:3000/nope
curl -s localhost:3000/api/links/course
curl -s localhost:3000/api/links/course/analytics
```

**Expected:**

| # | Command | Status | Body / Output |
|---|---------|:------:|---------------|
| 1 | health | 200 | `{"ok":true}` |
| 2 | shorten + alias `course` | **201** | `{"short_url":"http://localhost:3000/course","code":"course","long_url":"https://example.com/very/long/path","created_at":"2026-12-01T16:39:03.551Z"}` |
| 3 | shorten (random) | **201** | `{"short_url":"http://localhost:3000/LmUP2sz","code":"LmUP2sz",…}` ← ৭ অক্ষর |
| 4 | duplicate alias | **409** | `{"error":"alias 'course' is already taken"}` |
| 5 | `ftp://x` | **400** | `{"error":"long_url is required"}` |
| 6 | alias `api` | **400** | `{"error":"invalid custom_alias"}` |
| 7 | redirect ×3 (UA: Chrome, Firefox, Safari) | **302** | `302 https://example.com/very/long/path` (তিনবার) |
| 8 | unknown code | **404** | `{"error":"link not found"}` |
| 9 | metadata | 200 | `{"code":"course","long_url":"https://example.com/very/long/path","created_at":"…","short_url":"http://localhost:3000/course","clicks":3}` |
| 10 | analytics | 200 | `{"code":"course","total_clicks":3,"recent":[{"clicked_at":"…","user_agent":"Safari"},{…"Firefox"},{…"Chrome"}]}` |

> ✅ FR-1 থেকে FR-6 — সব পূরণ হয়েছে; `user_agent` ও `clicked_at` সংরক্ষিত।

### 17.2 Race test — FR-5 (একই alias, ১০ parallel request)

```bash
for i in $(seq 1 10); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:3000/api/shorten \
    -H 'Content-Type: application/json' -d '{"long_url":"https://race.com","custom_alias":"race"}' &
done | sort | uniq -c
```
```text
      1 201
      9 409
```
**ব্যাখ্যা:** ঠিক **একজন** জেতে। কারণ uniqueness যাচাই করে **database-এর PRIMARY KEY** (application-এর `if exists` নয়) — **race condition-safe**।

### 17.3 Load test (NFR-1 এর মাপ)

```bash
node loadtest.js http://localhost:3000/course 20000 64     # মোট 20,000 request, 64 concurrent
```
```json
{"requests":20000,"concurrency":64,"errors":0,"seconds":2.18,"rps":9191,"p50_ms":5.99,"p95_ms":11.01,"p99_ms":17.55,"max_ms":89.54}
```
- ২০,০০০ টা request-এর পর metadata: `"clicks":40000` (দুই run মিলিয়ে) — **কোনো click হারায়নি**।
- Server restart করে আবার metadata চাইলে **একই `clicks:40000`** — data টিকে আছে (WAL + persistent file)।

> `loadtest.js`: ছোট helper (≈ ৪০ লাইন): `http.Agent({ keepAlive: true })`, `process.hrtime.bigint()` দিয়ে প্রতি request-এর সময় মেপে sort করে p50/p95/p99 বের করে। কঠিন প্রয়োজনে `autocannon`, `wrk`, `k6` ব্যবহার করুন।

---

## 18. Terminal Command Breakdown

| Command | কী করে | বিস্তারিত |
|---------|--------|-----------|
| `touch system-brief.md` | খালি ফাইল বানায় | PowerShell: `New-Item system-brief.md` |
| `PORT=3000 DB_PATH=brief.db node brief-server.js` | env variable সহ server চালায় | PowerShell: `$env:PORT=3000; $env:DB_PATH="brief.db"; node brief-server.js` |
| `curl -s URL` | silent GET | progress লুকায় |
| `curl -i URL` | **header সহ** response | status line, `Location` দেখতে |
| `curl -X POST` | method `POST` | `-d` দিলে curl নিজেই POST ধরে |
| `curl -H "Header: v"` | header যোগ | `Content-Type: application/json` অবশ্যই |
| `curl -d '{...}'` | request body | JSON string |
| `curl -A "Chrome"` | `User-Agent` সেট | FR-6 পরীক্ষা |
| `curl -o /dev/null` | body ফেলে | শুধু status দেখতে |
| `curl -w "%{http_code} %{redirect_url}\n"` | নির্দিষ্ট তথ্য ছাপে | status ও redirect target |
| `curl -L` | redirect follow করে | `-L` ছাড়া curl 302-এ থামে |
| `… & … \| sort \| uniq -c` | পরপর parallel request; ফলাফল গুনে | race test |
| `kill -TERM <pid>` | graceful shutdown signal (Linux/macOS) | handler `flushClicks()` চালায় |
| `kill -9 <pid>` | SIGKILL — handler চলে না | crash নকল (Lab 2) |
| `nc -z 127.0.0.1 3000` | port খোলা কিনা probe | health check-এর আদিম রূপ |
| `ss -tan` (Linux) / `netstat -an` | TCP connection state দেখা | `ESTABLISHED`, `TIME_WAIT` |
| `node -e "…"` | এক-লাইন JS | ECONNREFUSED পরীক্ষা |

> **Windows:** Git Bash/WSL-এ উপরের Bash কমান্ড চলে; PowerShell-এ `curl` আসলে `Invoke-WebRequest` — `curl.exe` ব্যবহার করুন।

---

## 19. Common Errors & Fixes

| # | Error / Symptom | কারণ | সমাধান |
|---|-----------------|------|--------|
| 1 | `EADDRINUSE :::3000` | port ব্যস্ত | `PORT=3100 …` বা পুরনো process বন্ধ |
| 2 | `ECONNREFUSED` | server চালু নেই / ভুল port | আগে server চালান; port মিলিয়ে নিন |
| 3 | `ECONNRESET` | মৃত/বন্ধ socket-এ লেখা (RST) | retry (backoff সহ); server লগ দেখুন |
| 4 | `ETIMEDOUT` | সাড়া নেই (firewall/network) | timeout রাখুন; network/security group দেখুন |
| 5 | `400 long_url is required` অথচ URL দিয়েছেন | `Content-Type` নেই / JSON ভাঙা / scheme `ftp:` | `-H 'Content-Type: application/json'`; `http(s)://` দিন |
| 6 | `409` প্রথমবারেই | আগের run-এর alias DB-তে আছে | `rm brief.db*` (শুধু পরীক্ষায়) বা অন্য alias |
| 7 | curl redirect-এ থামে | `-L` নেই | `-L` বা `-i` |
| 8 | `Cannot find module 'node:sqlite'` | Node < 22.5 | Node ≥ 22.5; বা DB driver বদলান |
| 9 | `database is locked` | SQLite-এ একাধিক writer | WAL ব্যবহার (আছে); প্রোডাকশনে client-server DB |
| 10 | Click গুনতিতে কম | buffer flush হয়নি / crash | ≤ 100 ms অপেক্ষা; metadata call `flushClicks()` চালায় |
| 11 | RTT অস্বাভাবিক বেশি (≈ 15 ms) Windows-এ | timer granularity (সম্ভবত) | Linux/WSL-এ মাপুন; `hrtime` ব্যবহার |
| 12 | `ExperimentalWarning: SQLite` | `node:sqlite` এখনো experimental | প্রোডাকশনে ভিন্ন DB |
| 13 | PowerShell-এ JSON quote ভাঙে | `"` escape | `curl.exe` + single-quoted JSON, বা Git Bash |
| 14 | `502/504` LB-র পেছনে | app ধীর/মৃত | LB health check, timeout, app লগ |
| 15 | Spec-এ "API-র response নেই" | শুধু success লেখা | সব error code লিখুন |

### 🧯 Debug checklist

```bash
node --version                         # ≥ 22.5 (sqlite) / ≥ 18 (বাকি)
curl -s localhost:3000/healthz         # {"ok":true} এলে server জীবিত
curl -i localhost:3000/nope            # 404 এলে routing কাজ করছে
ss -tan | grep 3000                    # connection state (Linux)
```

---

## 20. Interview Questions (Beginner → Advanced)

### 🟢 Beginner

**Q1. System brief কী এবং কেন দরকার?**
**A:** Requirements + observed failure + spec এক document-এ — নতুন engineer ৫ মিনিটে পড়ে কাজ শুরু করতে পারে। ভুল বোঝাবুঝি কমায়, scope ঠিক রাখে।

**Q2. FR আর NFR-এর পার্থক্য?**
**A:** FR = *কী* করে (verb: shorten, redirect)। NFR = *কত ভালো* (adjective + number: p99 < 100 ms, 99.9% uptime)। FR → features; NFR → architecture।

**Q3. p99 কী? Average-এর চেয়ে ভালো কেন?**
**A:** ৯৯% request এই সময়ের মধ্যে শেষ। Average ধীর user-দের লুকায় (10×10 ms + 1×500 ms-এর average 59 ms)।

**Q4. 302 আর 301-এর পার্থক্য? কোনটা কেন?**
**A:** 301 স্থায়ী (browser cache করে), 302 অস্থায়ী। v1-এ 302 — যাতে click tracking/target-বদল সম্ভব থাকে।

**Q5. 99.9% availability মানে কত downtime?**
**A:** 30 দিনে ≈ 43.2 মিনিট; বছরে ≈ 8.76 ঘণ্টা।

**Q6. Partial failure কী?**
**A:** সিস্টেমের একটা অংশ ব্যর্থ, বাকিটা চালু (Lab 2: server মরল, client বেঁচে রইল)।

**Q7. Stateless মানে?**
**A:** App server request-এর মাঝে নিজের memory-তে স্থায়ী ডেটা রাখে না; সব state DB-তে।

### 🟡 Intermediate

**Q8. Latency আর Throughput কি একই?**
**A:** না। Latency = একটা request-এর সময়; Throughput = প্রতি সেকেন্ডে কত request। কম latency সত্ত্বেও throughput কম হতে পারে, উল্টোটাও।

**Q9. TCP handshake কী এবং latency-তে তার প্রভাব?**
**A:** SYN→SYN-ACK→ACK = 1 RTT; TLS 1.3 আরও 1 RTT; তারপর request-response 1 RTT। নতুন connection-এ ≈ 3 RTT। তাই **keep-alive/connection pooling/HTTP2** দরকার।

**Q10. FIN আর RST-এর পার্থক্য?**
**A:** FIN = ভদ্র বন্ধ (`end`)। RST = জোর করে (`ECONNRESET`), যেমন মৃত socket-এ লিখলে।

**Q11. Custom alias-এ race condition কীভাবে সামলাবেন?**
**A:** "check then insert" নয়; DB-র **PRIMARY KEY/UNIQUE constraint**-এ সরাসরি `INSERT` করে conflict ধরে `409` দিন। আমরা ১০ parallel request-এ ঠিক ১টা `201` পেয়েছি।

**Q12. Random 7-char code collision কীভাবে সামলাবেন?**
**A:** PK unique + insert conflict হলে নতুন code দিয়ে retry (সীমিত বার)। 62⁷ ≈ 3.5 T; ১০০ কোটি link-এ প্রথমবারে collision সম্ভাবনা ≈ 0.03%।

**Q13. Replication আর Backup কি এক?**
**A:** না। Replication দ্রুত failover ও availability দেয়, কিন্তু ভুল delete/corruption ছড়ায়। Backup পুরনো কপি থেকে recovery দেয়। দুটোই লাগে।

**Q14. কেন `created_at` DB set করে?**
**A:** Client-এর ঘড়ি/ইনপুট বিশ্বাসযোগ্য নয়; DB clock একক সত্যের উৎস।

### 🔴 Advanced

**Q15. FR-6 (প্রতি redirect-এ click) আর NFR-3 (100 writes/s)-এর মধ্যে কী দ্বন্দ্ব?**
**A:** 10,000 redirects/s ⇒ 10,000 click writes/s, যা 100 writes/s-এর 100 গুণ। সমাধান: hot path থেকে সরিয়ে async/batch, queue (Kafka/SQS) + consumer + আলাদা analytics store, sampling/aggregation। Brief-এ sync/async নির্দিষ্ট নেই — এটা requirement স্পষ্ট করার সুযোগ।

**Q16. 11 nines durability কীভাবে অর্জন করবেন?**
**A:** একাধিক AZ/region-এ synchronous/quorum replication, WAL, নিয়মিত backup + restore পরীক্ষা, checksum/scrubbing, immutable snapshot। এক DB node-এ সম্ভব নয়। (Replication ≠ backup।)

**Q17. 99.9% কীভাবে অর্জন করবেন?**
**A:** Series availability গুণ হয়, তাই component বাড়ালে কমে। Redundancy: একাধিক app server (N+1), LB জোড়া/managed LB, DB primary+replica auto-failover, multi-AZ, health check, graceful deploy, timeout/retry/circuit breaker। Shared dependency এড়াতে হবে।

**Q18. `p99 < 100 ms` কোথায় মাপবেন?**
**A:** NFR-এ স্পষ্ট করুন। Server-side (LB ingress→egress) মাপা যায়; client-measured দূরত্বের কারণে (fiber ≈ 200,000 km/s, ঢাকা↔US East RTT ≥ ~125 ms) অসম্ভব হতে পারে → CDN/edge, regional deployment, keep-alive।

**Q19. Hot path দ্রুত করতে কী করবেন?**
**A:** Cache (Redis/in-memory/CDN edge) 95%+ hit, DB index (PK আছে), read replica, connection pooling, ছোট response, click async, কম hop। মনে রাখুন 302 হলে প্রতিবার server-এ আসে — cache বাঁচায়; 301 হলে browser cache করে কিন্তু analytics যায়।

**Q20. Sharding কীভাবে করবেন?**
**A:** `code` দিয়ে hash/range sharding (সব lookup code-ভিত্তিক) — hot shard এড়াতে consistent hashing। Cross-shard query (analytics) আলাদা store-এ।

**Q21. Code generation-এর বিকল্প?**
**A:** (ক) random base62 + retry (সহজ); (খ) counter → base62 (collision নেই, কিন্তু অনুমানযোগ্য ও distributed counter জটিল); (গ) hash(long_url) (dedupe, কিন্তু collision); (ঘ) pre-generated key service।

**Q22. Idempotency `POST /api/shorten`-এ?**
**A:** Retry-তে একই URL-এর জন্য একাধিক code হতে পারে। Idempotency-Key header বা (user, long_url) dedupe দিয়ে সামলান।

### 🏗️ System Design Interview Perspective

**Q23. "Design a URL Shortener" — এই brief কীভাবে কাজে লাগবে?**

| Delivery Framework ধাপ | সময় | এই brief থেকে |
|------------------------|------|---------------|
| **Requirements** | ৫–৭ মি. | FR-1…6, NFR (সংখ্যা সহ), Scope out |
| **Entities** | ৩–৫ মি. | Link (+ Click) |
| **API** | ৫–৭ মি. | `POST /api/shorten`, `GET /:code` |
| **High-level design** | ১০–১৫ মি. | Client → LB → stateless App → DB (+ Cache) |
| **Deep dive** | ১০–১৫ মি. | code generation, 301/302, cache, click pipeline, sharding, availability/durability |

**Q24. ট্র্যাফিক ১০ গুণ হলে কী বদলাবেন?**
**A:** (১) App horizontally scale (stateless বলে সহজ) → (২) cache layer → (৩) read replicas → (৪) click pipeline আলাদা (queue) → (৫) sharding → (৬) CDN/multi-region। প্রতিটা ধাপে trade-off বলুন।

**Q25. তিনটা NFR-এর মধ্যে কোনটা architecture-কে সবচেয়ে বেশি প্রভাবিত করে?**
**A:** 10k RPS + p99 < 100 ms → cache/replica/scale-out; 99.9% → redundancy/health check; 11 nines → replication/backup। *Read-heavy* (100:1) হওয়ায় read path-এ বিনিয়োগ করুন।

---

## 21. System Design Connections

### 21.1 Brief → Interview Framework (Module 1)

| Module 1 ধারণা | এই lab-এ |
|-----------------|----------|
| FR/NFR/Scope | Brief §1 |
| Golden rule: NFR-এ সংখ্যা | `p99 < 100 ms`, `99.9%`, `11 nines` |
| NFR trade-offs (negotiation) | Latency ↔ Consistency (cache), Availability ↔ Cost (redundancy), click durability ↔ latency |
| Assumptions/Constraints/Dependencies | "কোথায় latency মাপা?", NFR-3-র load কোন ধরনের write? |
| Entities → API → HLD → Deep dive | Brief §3 + [§13](#13-system-spec-architecture-flows-apis-data-model) |

### 21.2 Brief → Networking (Module 2) → Distributed Systems (Lab 2)

| Concept | Brief-এ |
|---------|---------|
| Client-Server, request-response | প্রতিটা তীর |
| Latency, RTT | NFR-1, [§11](#11-latency--rtt-analysis) |
| Partial failure | §2 Observed Failure |
| Independence (no shared memory) | stateless app |
| Port, socket, TCP | LB:443, app port |

### 21.3 Evolution roadmap (v1 → scale)

```mermaid
flowchart LR
    V1["v1<br/>Client → LB → App → DB"] --> V2["+ Cache<br/>(Redis / in-process)<br/>hot codes"]
    V2 --> V3["+ Read replicas<br/>+ Multi-AZ DB<br/>(availability, durability)"]
    V3 --> V4["+ Click pipeline<br/>(Queue → consumer → analytics store)"]
    V4 --> V5["+ Sharding by code<br/>+ CDN / multi-region<br/>(latency, scale)"]
```

| Step | সমাধান করে | Trade-off |
|------|------------|-----------|
| Cache | NFR-1 (latency), DB read কমে | stale/invalidation (Performance ↔ Consistency) |
| Replicas/Multi-AZ | NFR-2, NFR-3 | খরচ, replication lag |
| Click queue | FR-6 vs 100 writes/s | eventual consistency, আরও component |
| Sharding / CDN | scale, geo-latency | জটিলতা, hot shard |

### 21.4 CAP/Consistency-র ইঙ্গিত

Network partition/partial failure হলে সিদ্ধান্ত: **উত্তর দিয়ে (available) পুরনো data দেখাবো, নাকি ঠিক data নিশ্চিত না হওয়া পর্যন্ত ব্যর্থ (consistent)?** URL shortener-এ সাধারণত **availability-কে অগ্রাধিকার** (redirect চালু থাকুক), কিন্তু **alias uniqueness (FR-5)** strong consistency চায় — একই সিস্টেমে দুই ধরনের প্রয়োজন।

---

## 22. Production Best Practices

| # | Practice | কেন |
|:-:|----------|-----|
| 1 | **প্রতিটা network call-এ timeout** (client, LB, app→DB) | partner মরলে অনন্ত অপেক্ষা নয় |
| 2 | **Retry with exponential backoff + jitter**, সীমিত বার | thundering herd এড়াতে |
| 3 | **Idempotency** (`Idempotency-Key`, unique constraint) | retry নিরাপদ |
| 4 | **Health checks** (`/healthz`) + LB-তে auto-eject | মৃত instance বাদ |
| 5 | **Graceful shutdown** (drain → flush → close) | deploy-তে request হারায় না |
| 6 | **Connection pooling / keep-alive** | handshake খরচ ও port exhaustion এড়ায় |
| 7 | **Stateless service + stateful store** | scale ও crash-সহনীয় |
| 8 | **Uniqueness DB-তে enforce করুন** | race-safe |
| 9 | **Input validation** (scheme `http/https`, length, alias regex, reserved words) | security |
| 10 | **Rate limiting, abuse/URL-safety check** (v2) | spam/phishing |
| 11 | **Structured logs + metrics + tracing** (RPS, error rate, **p50/p95/p99**, saturation) | সমস্যা ধরা |
| 12 | **SLO + error budget** (99.9% → 43.2 min/month) | সিদ্ধান্ত বাস্তবসম্মত |
| 13 | **Backup + restore drill** (replication ≠ backup) | durability |
| 14 | **TLS termination LB-তে, secret/certificate ব্যবস্থাপনা** | নিরাপত্তা |
| 15 | **Privacy:** IP/user-agent retention, anonymization | আইন/নীতি |
| 16 | **Load/chaos test** (Lab 2-এর মতো) | failure আগে ঘটিয়ে দেখা |
| 17 | **Spec-ই সত্যের উৎস; Git-এ রাখুন** | drift এড়ানো |
| 18 | **`localhost` ≠ production:** নকল delay/packet loss দিয়ে পরীক্ষা | বাস্তবসম্মত ফল |

---

## 23. Cheat Sheet / এক নজরে

```
SYSTEM BRIEF = Requirements (Lab1) + Observed Failure (Lab2) + System Spec (Lab3)   → 5-minute read

FR  : 1 long→7-char code | 2 redirect 302 | 3 unknown→404 | 4 custom alias | 5 dup alias→409 | 6 click (ts+UA)
NFR : Latency p99<100ms @10k redirects/s | Availability 99.9% | Durability 11 nines @100 writes/s
SCOPE: in shorten·redirect·alias·clicks | out login·domains·expiry·QR·spam | stretch bulk CSV

NUMBERS
  99.9% = 43.2 min/30d = 8.76 h/yr      p99 ≠ average      read:write = 100:1
  62^7 = 3,521,614,606,208 ≈ 3.5 T      10k rps = 864 M/day   100 w/s = 8.64 M/day
  series: A = A1×A2×A3  (কমে)           parallel: 1−(1−a)^n  (বাড়ে, যদি স্বাধীন)

NETWORK
  DNS → TCP (1 RTT) → TLS1.3 (1 RTT) → HTTP (1 RTT)  = 3 RTT new conn ; keep-alive = 1 RTT
  FIN = polite end | RST = abort (ECONNRESET) | ECONNREFUSED = nobody listening | ETIMEDOUT = no reply
  fiber ≈ 200,000 km/s → 12,500 km ⇒ RTT ≥ ~125 ms
  TCP = byte stream → framing লাগে | IP=device · Port=app · MAC=hop · Socket=IP+Port

ARCHITECTURE   Client → LB (TLS, route) → App (stateless) → DB (only state)
APIs           POST /api/shorten 201|400|409   GET /:code 302|404   GET /api/links/:code   …/analytics
DATA           links(code PK VARCHAR(32), long_url TEXT NN, created_at TIMESTAMP NN=DB clock)  [+ clicks for FR-6]
DECISIONS      7 base62 · stateless · single table · alias optional→409 · DB clock · 302 not 301 · no delete/auth

FAILURE→DESIGN  can't trust network → timeouts/health-checks | latency real → budget | memory not shared → stateless
KEY TENSION     FR-6 click/redirect (10k/s) vs 100 writes/s → async/batch/queue/sample
PROD            timeout · retry+backoff+jitter · idempotency · health · graceful shutdown · pooling · SLO · backup≠replica
```

---

## 24. Revision Notes / দ্রুত ঝালাই

### 🧠 ৫ মিনিটের revision

1. **Brief কী?** তিন Lab-এর সারাংশ → what + how well + what breaks + how built।
2. **FR (৬টা)** → shorten, redirect, 404, alias, 409, click।
3. **NFR (৩টা, সংখ্যাসহ)** → p99 <100 ms @10k/s; 99.9%; 11 nines @100 w/s।
4. **Scope** → in / out (v1) / stretch।
5. **Failure → rule:** নেটওয়ার্ক বিশ্বাস নয়; latency বাজেট; app stateless।
6. **Architecture:** 4 box; DB-ই একমাত্র state।
7. **APIs:** ৪টা; status code মুখস্থ রাখুন।
8. **Decisions:** base62, stateless, 1 table, 409, DB clock, 302, no delete/auth।
9. **দ্বন্দ্ব:** FR-6 vs 100 writes/s।
10. **Latency:** 3 RTT; keep-alive; দূরত্বের physics।

### ❓ Self-test (নিজেকে প্রশ্ন করুন)

- [ ] p99 আর average-এর পার্থক্য উদাহরণসহ বলতে পারি?
- [ ] 99.9% ⇒ 43.2 min হিসাব করে দেখাতে পারি?
- [ ] ৩-way handshake আঁকতে ও RTT গুনতে পারি?
- [ ] FIN বনাম RST বলতে পারি?
- [ ] 301 বনাম 302 কেন বলতে পারি?
- [ ] race-safe alias uniqueness কীভাবে বলতে পারি?
- [ ] click tracking hot path-এ কেন সমস্যা — সমাধান বলতে পারি?
- [ ] replication ≠ backup ব্যাখ্যা করতে পারি?
- [ ] বই বন্ধ করে ৪ box, ২ flow, ৪ API আঁকতে পারি?

### 🔑 Mnemonics

- **NFR drivers = "L-A-D"** → **L**atency, **A**vailability, **D**urability।
- **Brief = "R-F-S"** → **R**equirements, **F**ailure, **S**pec।
- **Redirect cost = "3-1"** → নতুন connection 3 RTT, keep-alive 1 RTT।

---

## 25. Key Takeaways

1. 📄 **একটা ভালো brief ছোট, সংখ্যাযুক্ত, ও কার্যকর** — পাঁচ মিনিটে পড়ে কাজ শুরু।
2. 🔢 **NFR = metric + target + load**; সংখ্যা ছাড়া শুধু ইচ্ছা।
3. 📉 **p99 > average** — ধীর user-রাই সমস্যা দেখায়।
4. 🧮 **সংখ্যা একে অপরের সাথে মিলিয়ে দেখুন** — 10k clicks/s vs 100 writes/s।
5. 🌐 **প্রতিটা তীর একটা network call** — latency ও failure দুটোই আছে।
6. 💥 **Lab 2-র observed failure** সরাসরি design-এ নিয়ম হয়ে ঢোকে।
7. 🧊 **Stateless app + stateful DB** = scale + crash-সহনীয়।
8. 🛡 **Uniqueness DB-তে enforce করুন** — race condition-safe।
9. 🔀 **302 = ভবিষ্যৎ নমনীয়তা**, 301 = cache কিন্তু analytics-হীন।
10. 🗄 **Replication ≠ Backup**; 11 nines এক DB-তে হয় না।
11. ⏱ **নতুন connection ≈ 3 RTT; keep-alive বাঁচায়; দূরত্ব physics-এর বিষয়।**
12. 🚫 *"Anything not listed here is out of scope."* — কোথায় থামতে হয় জানাই আসল skill।

---

## 26. Gaps & Inconsistencies in the Source Brief

> একজন ভালো reviewer হিসেবে source-এ পাওয়া কিছু ফাঁক (এগুলো ধরা নিজেই interview-র অনুশীলন):

| # | পর্যবেক্ষণ | কোথায় | ধারণা |
|:-:|------------|--------|-------|
| 1 | **Typo:** "RTT was ~1-3 ms **on**, and ~200 ms…" — *"on localhost"* বাদ পড়েছে | Brief §2 | এই README-র §4-এ ঠিক করা হয়েছে |
| 2 | **FR-6 বনাম NFR-3:** প্রতি redirect-এ click লিখলে ≈ 10,000 writes/s, কিন্তু NFR-3 লোড 100 writes/s | FR-6, NFR table | click-এর পথ (async/queue/sample) ও durability নীতি স্পষ্ট করুন |
| 3 | **Click storage:** data model-এ "one table" — FR-6-এর click রাখার জায়গা নেই | Data Model | দ্বিতীয় table/store (`clicks`) যোগ করুন |
| 4 | **Latency কোথায় মাপা** — client না server-side? | NFR-1 | measurement point লিখুন |
| 5 | **Durability 11 nines** কিন্তু spec-এ **single DB**, replication/backup নেই | NFR-3 vs Spec | replication ও backup spec-এ যোগ করুন |
| 6 | **Availability 99.9%** কিন্তু v1-এ একাধিক LB/DB redundancy বলা নেই | NFR-2 | LB/DB redundancy ও failover উল্লেখ করুন |
| 7 | **Random code collision** handling নির্দিষ্ট নেই | Decisions | unique PK + retry |
| 8 | **Alias নিয়ম** (অক্ষর, ≤ 32, reserved words) নেই | API 1 | regex + reserved তালিকা |
| 9 | **URL-এর সর্বোচ্চ দৈর্ঘ্য/allowed scheme** নেই | API 1 | সীমা ও `http/https` only |
| 10 | **Retry/timeout নীতি** (client→LB→App→DB) নেই | Observed Failure | প্রতি hop-এ timeout/retry বাজেট |
| 11 | "Durability 99.999999999%"-এর **সময়-জানালা/ধরন** (per object per year?) নেই | NFR-3 | সংজ্ঞা লিখুন |
| 12 | Lab 1 (requirements) ও Lab 3-র মধ্যে **NFR spec-এর অংশ নয়** — spec-এ NFR-based সিদ্ধান্ত (cache, replica) নেই | Spec | v2 roadmap যোগ করুন |

---

## 27. Additional Resources

| Resource | নোট |
|----------|-----|
| *Designing Data-Intensive Applications* — Martin Kleppmann | Ch. 1 (reliability, scalability, **percentiles**), Ch. 5 (replication), Ch. 8 (distributed system trouble) |
| *System Design Interview* — Alex Xu | "Design a URL Shortener" |
| Google SRE Book — *Service Level Objectives* | SLI/SLO/SLA, error budget — <https://sre.google/sre-book/service-level-objectives/> |
| MDN — HTTP redirects | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections> |
| MDN — HTTP status codes | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Status> |
| Node.js `net` | <https://nodejs.org/api/net.html> |
| Node.js `http` | <https://nodejs.org/api/http.html> |
| Node.js `node:sqlite` | <https://nodejs.org/api/sqlite.html> |
| SQLite WAL | <https://www.sqlite.org/wal.html> |
| Fallacies of Distributed Computing | "The network is reliable", "Latency is zero"… |
| Practical Networking (YouTube) | <https://www.youtube.com/watch?v=bj-Yfakjllc&list=PLIFyRwBY_4bRLmKfP1KnZA6rZbRHtxmXi> |
| সংশ্লিষ্ট নোট | [Module 1](../../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) · [Module 2](../../2%20-%20Networking%20in%20System%20Design/README.md) · [Hello, Distributed System](../Hello%2C%20Distributed%20System/README.md) · [Whiteboard to Spec](../Whiteboard%20to%20Spec/README.md) |

---

## 28. Folder Contents

```
System Brief URL Shortener/
├── README.md                          ← এই ডকুমেন্ট
├── raw content.docx                   # মূল lab (system-brief.md-এর কনটেন্ট + diagrams)
├── System Brief URL Shortener.docx    # বাংলা ব্যাখ্যা (FR/NFR/failure/spec বিস্তারিত)
└── assets/                            # README-তে ব্যবহৃত diagram (raw content.docx থেকে)
    ├── system-brief-overview.png      # Requirements + Network Observation + System Spec → Brief
    ├── architecture-four-boxes.png    # Client → LB → App → DB
    ├── data-flows.png                 # Shorten flow & Redirect flow
    └── schema-links-table.png         # links table schema
```

> 📝 **Note (সততার জন্য):**
> • **মূল lab থেকে:** Brief-এর সব কনটেন্ট (FR, NFR, scope, failure mode, spec, decisions) `raw content.docx` থেকে।
> • **এই README-র অতিরিক্ত:** §6–§11-এর networking তত্ত্ব, §9-এর `tcp-demo.js`, §14-এর capacity গণনা (অনুমানগুলো "ধরে নিলাম" চিহ্নিত), §15-এর `brief-server.js` + `loadtest.js`, §20–§24 ও §26।
> • **যাচাই:** `tcp-demo.js`, `brief-server.js`, `loadtest.js` Node v24 / Windows-এ চালানো হয়েছে; §9, §11.5, §17-এর output আসল। Load-test সংখ্যা একই মেশিনে localhost-এ — প্রোডাকশনের প্রতিনিধি নয়। `SIGTERM` graceful-shutdown পথ Windows-এ যাচাই করা যায়নি।
> • FR-6-র async click buffering আমাদের **নকশা-সিদ্ধান্ত**; brief এটা নির্দিষ্ট করেনি।
