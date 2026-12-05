# 🛰️ Lab: Hello, Distributed System

> **Course:** System Design and Backend Engineering with AWS
> **Module:** Introduction to System Design & Interview Strategy → Lab
> **Level / লেভেল:** Beginner (শুরুর স্তর)
> **Duration / সময়:** ≈ 1 hr 39 min
> **Stack:** Node.js (≥ v18) · TCP (`net` module) · Bash · Ubuntu 20.04
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়)
> **Sources / সোর্স:** `raw content.docx` (original lab: code, commands, outputs) · `Distributed System.docx` (Bengali explanation)

> *"The wire makes it distributed, not the number of machines."*
> — তার (network) টাই system-কে distributed বানায়, machine-এর সংখ্যা নয়।

---

## 📑 Table of Contents / সূচিপত্র

1. [Overview / সংক্ষিপ্ত পরিচিতি](#1-overview--সংক্ষিপ্ত-পরিচিতি)
2. [Learning Objectives / শেখার লক্ষ্য](#2-learning-objectives--শেখার-লক্ষ্য)
3. [Prerequisites / পূর্বশর্ত](#3-prerequisites--পূর্বশর্ত)
4. [Topics Covered / যা যা শিখবেন](#4-topics-covered--যা-যা-শিখবেন)
5. [What is a Distributed System?](#5-what-is-a-distributed-system-distributed-system-কী)
6. [Networking Fundamentals Used in This Lab](#6-networking-fundamentals-used-in-this-lab)
7. [The Three Challenges](#7-the-three-challenges-তিনটি-মূল-চ্যালেঞ্জ)
8. [Walkie-Talkie Analogy](#8-walkie-talkie-analogy-ওয়াকিটকি-উপমা)
9. [Architecture & Diagrams](#9-architecture--diagrams)
10. [Lab Walkthrough (Step 1 → Step 6)](#10-lab-walkthrough-step-1--step-6)
11. [Code Deep Dive](#11-code-deep-dive)
12. [Command Explanations](#12-command-explanations)
13. [Expected Outputs](#13-expected-outputs)
14. [Error Analysis & Troubleshooting](#14-error-analysis--troubleshooting)
15. [Practical Exercises](#15-practical-exercises)
16. [Common Mistakes](#16-common-mistakes)
17. [Best Practices](#17-best-practices)
18. [Real-World Use Cases](#18-real-world-use-cases)
19. [Interview Questions & Answers](#19-interview-questions--answers)
20. [Cheat Sheet](#20-cheat-sheet--এক-নজরে)
21. [Key Takeaways](#21-key-takeaways)
22. [Additional Resources](#22-additional-resources)
23. [Summary](#23-summary--সারসংক্ষেপ)
24. [Folder Contents](#24-folder-contents)

---

## 1. Overview / সংক্ষিপ্ত পরিচিতি

**English:**
In this lab you build a tiny *distributed system* from scratch: **two independent Node.js programs** (`server.js` and `client.js`) that talk over **one TCP connection** on `127.0.0.1:4000`. Each program has its **own memory, timer and process ID (PID)**. They chat until one of them "walks away mid-sentence" — and that is exactly when the real problems of distributed systems appear.

**বাংলা:**
এই Lab-এ আপনি নিজের হাতে একটা ছোট *Distributed System* বানাবেন। দুইটা আলাদা Node.js program (`server.js` ও `client.js`) **একটা TCP connection**-এর মাধ্যমে কথা বলবে। দুই program-এর **নিজস্ব memory, timer ও PID** আছে। এরা কথা বলতে বলতে হঠাৎ একজন "চলে যাবে" — আর তখনই distributed system-এর আসল সমস্যাগুলো চোখের সামনে দেখা যাবে।

![Distributed System — Node A and Node B exchanging messages](assets/distributed-system.gif)

*Node A ↔ Node B: দুইটা স্বাধীন node, মাঝে শুধু network।*

### 🎯 Deliverables / জমা দেওয়ার জিনিস

| # | Deliverable | বিবরণ |
|---|-------------|--------|
| 1 | **Minimal two-process toy** | `server.js` + `client.js` (TCP) |
| 2 | **A written log of the first observed failure** | Chaos test-এ প্রথম যে failure দেখলেন তার লিখিত log/ব্যাখ্যা |

---

## 2. Learning Objectives / শেখার লক্ষ্য

By the end of this lab you will be able to / এই Lab শেষে আপনি পারবেন:

- ✅ Explain what a distributed system is in plain words / Distributed System কী সহজ ভাষায় বলতে
- ✅ Create a **TCP server** and **TCP client** using Node.js `net` / `net` module দিয়ে TCP server ও client বানাতে
- ✅ Measure **RTT (Round-Trip Time)** from code / Code থেকে RTT মাপতে
- ✅ Observe **latency** by injecting an artificial delay / Delay বসিয়ে latency অনুভব করতে
- ✅ Prove two programs are **independent processes** (own PID, memory, timers) / দুই process যে স্বাধীন তা প্রমাণ করতে
- ✅ Trigger and observe a **partial failure** using a **chaos test** (`SIGKILL`) / Chaos test দিয়ে partial failure দেখতে
- ✅ Use **timeouts** and **error handlers** correctly / Timeout ও error handler ঠিকভাবে ব্যবহার করতে
- ✅ Connect the toy to real **system design** thinking / এই ছোট উদাহরণকে বাস্তব system design-এর সাথে যুক্ত করতে

---

## 3. Prerequisites / পূর্বশর্ত

| Requirement | Details |
|-------------|---------|
| **Node.js** | v18.x.x বা নতুন (`node --version` দিয়ে দেখুন) |
| **OS** | Linux (Ubuntu 20.04 lab VM) — `ps`, `pkill`, `nc`, `bash` লাগবে |
| **Editor** | VS Code (lab VM-এ pre-installed) |
| **Terminal** | একসাথে **৩টি terminal** (Server / Client / Check) |
| **Basic knowledge** | JavaScript বেসিক; [Module 2 – Networking in System Design](../../2%20-%20Networking%20in%20System%20Design/README.md)-এর ধারণা (client-server, IP, port, TCP) |

> 💡 **Windows ব্যবহার করলে:** `chaos.sh`, `ps`, `pkill`, `nc` সরাসরি PowerShell-এ চলবে না। **WSL (Ubuntu)** বা Git Bash ব্যবহার করুন। সবচেয়ে সহজ উপায়: course-এর lab VM।

---

## 4. Topics Covered / যা যা শিখবেন

| Area | Topics |
|------|--------|
| **Distributed Systems** | Node, process, message passing, independence |
| **Networking** | Client–Server, TCP, socket, port, loopback (`127.0.0.1`), connection, FIN/RST, handshake |
| **Reliability** | Latency, RTT, partial failure, timeouts (idle & hard), error handling |
| **Node.js** | `net.createServer`, `net.createConnection`, socket events (`data`, `end`, `error`), `setTimeout`, `process.pid`, `process.argv` |
| **Linux** | `mkdir`, `cd`, `ps -ef`, `grep`, `kill -9`, `pkill`, `nc -z`, `chmod`, background jobs (`&`), `$!`, `wait` |
| **Testing** | Chaos testing (`chaos.sh`) |
| **System Design** | Timeouts, retries, health checks, failure domains, observability |

---

## 5. What is a Distributed System? (Distributed System কী?)

> **English:** A distributed system is a group of **independent computers** that talk over a **network**, send messages to each other, and from the outside look like **one system**.
>
> **বাংলা:** Distributed System হলো একাধিক **স্বাধীন computer বা process**, যারা **network**-এর মাধ্যমে message পাঠিয়ে কথা বলে এবং বাইরে থেকে **একটাই system** মনে হয়।

```
অনেকগুলো স্বাধীন অংশ  →  Network দিয়ে যোগাযোগ  →  একসাথে একটা System-এর মতো কাজ
```

### 🌍 সহজ উদাহরণ — Facebook-এ ছবি Upload

আপনি একটা ছবি upload করলেন। পেছনে একটা কম্পিউটার সব করে না:

| Component | কাজ |
|-----------|------|
| Server 1 | আপনার request গ্রহণ করে |
| Server 2 | ছবিটা store করে |
| Server 3 | Notification পাঠায় |
| Server 4 | আপনার Feed তৈরি করে |

আলাদা আলাদা machine, কিন্তু আপনার কাছে মনে হয় "একটাই Facebook"।

### ⚖️ Single Computer vs Distributed System

| | **Single Computer** | **Distributed System** |
|---|---------------------|------------------------|
| Memory | Program গুলো একই memory/resource share করতে পারে | প্রতিটা node-এর **আলাদা memory** |
| যোগাযোগ | Function call / shared variable | **Network-এর মাধ্যমে message** |
| Failure | সব একসাথে বন্ধ (সাধারণত) | **এক অংশ বন্ধ, বাকি চলতে পারে** |
| সময় (Clock) | একটাই | প্রতিটা node-এর নিজস্ব clock |
| জটিলতা | কম | **বেশি** (latency, partial failure, independence) |

> 🔑 **মূল কথা:** দুই machine লাগবেই — এমন না। **দুইটা process যখন network ব্যবহার করে**, তখনই message-এ সময় লাগে এবং যেকোনো পক্ষ হারিয়ে যেতে পারে। তাই এই lab-এ একই কম্পিউটারে দুইটা process দিয়েই distributed system "mock" করা হয়েছে।

---

## 6. Networking Fundamentals Used in This Lab

### 6.1 Client–Server (Request–Response)

- **Client** = যে প্রথমে কথা শুরু করে/request পাঠায় (এই lab-এ `client.js` = **Kid A**)
- **Server** = যে শোনে ও উত্তর দেয় (এই lab-এ `server.js` = **Kid B**)

> Client/Server আপেক্ষিক শব্দ — যে request করছে সে client, যে উত্তর দিচ্ছে সে server।

### 6.2 IP, Port, Socket

| Term | এই lab-এ | ব্যাখ্যা |
|------|----------|---------|
| **IP** | `127.0.0.1` | **Loopback** address — "আমার নিজের কম্পিউটার"। ডেটা বাইরের network-এ যায় না, কিন্তু OS-এর TCP stack ঠিকই ব্যবহার হয় |
| **Port** | `4000` | কম্পিউটারের ভেতরে **কোন application**-এর সাথে কথা হবে তার "দরজা" |
| **Socket** | `net.Socket` | **IP + Port** দিয়ে তৈরি connection-এর প্রান্ত (endpoint) |
| **Address** | `127.0.0.1:4000` | Server-এর পূর্ণ ঠিকানা |

### 6.3 TCP vs UDP

| | **TCP** (এই lab) | **UDP** |
|---|------------------|---------|
| Connection | ✅ Connection-oriented (আগে handshake) | ❌ Connectionless |
| Reliability | ✅ Delivery নিশ্চিত, ক্রম ঠিক, হারালে retransmit | ❌ Delivery নিশ্চিত নয় |
| Speed | তুলনামূলক ধীর | দ্রুত |
| ব্যবহার | Web (HTTP), DB, Payment, Chat message | Live video, voice call, DNS, gaming |
| Node.js module | `net` | `dgram` |

এই lab-এ **TCP** ব্যবহার হয়েছে কারণ আমরা চাই message হারালে বা connection ভাঙলে তা **বোঝা যাক** — ঠিক এজন্যই partial failure পর্যবেক্ষণ করা সহজ।

### 6.4 TCP Connection ও Handshake

Client `net.createConnection()` কল করলে OS **3-way handshake** করে:

```mermaid
sequenceDiagram
    participant C as Client (client.js)
    participant S as Server (server.js)
    C->>S: SYN  ("আমি কথা বলতে চাই")
    S->>C: SYN-ACK  ("ঠিক আছে, আমিও প্রস্তুত")
    C->>S: ACK  ("নিশ্চিত")
    Note over C,S: ✅ Connection ESTABLISHED
    S->>C: greeting (application message)
    C->>S: hello-1
    S->>C: ack (application message)
```

> ⚠️ **Application ACK ≠ TCP ACK:** এই lab-এ server যে `{"type":"ack"}` JSON পাঠায় সেটা **আমাদের নিজের code-এর** reply। TCP protocol-এর নিজস্ব ACK আলাদা জিনিস, যা OS ভেতরে ভেতরে পাঠায়।

### 6.5 Message Framing — `"\n"` কেন?

**TCP একটা byte stream** — message-এর সীমা (boundary) জানে না। একসাথে পাঠানো দুইটা message একটা `data` event-এ আসতে পারে, আবার একটা message দুই ভাগ হয়ে আসতে পারে।

এজন্য code-এ প্রতিটা JSON message-এর শেষে `"\n"` বসানো হয়েছে এবং receiver একটা `buffer`-এ জমিয়ে `"\n"` দেখে দেখে লাইন ভাগ করে:

```
আসা bytes:   {"type":"ack",...}\n{"type":"ack"...   ← দ্বিতীয়টা অসম্পূর্ণ
              └───── লাইন ১ ✅ ─────┘└── buffer-এ থাকবে, পরের chunk-এ পূর্ণ হবে
```

### 6.6 Latency ও RTT

![Round Trip Time diagram](assets/rtt-diagram.png)

| Symbol | মানে |
|:------:|------|
| `t0` | Client message পাঠালো |
| `t1` | Server message পেলো |
| `t2` | Server reply পাঠালো |
| `t3` | Client reply পেলো |

```
RTT = t3 − t0   =   (যাওয়ার delay) + (server processing) + (ফেরার delay)
```

- **Latency** = network দিয়ে message যেতে যে delay লাগে
- **RTT** = পাঠানো থেকে reply ফেরত পাওয়া পর্যন্ত **মোট সময়** (`Client → Server → Client`)
- Localhost-এ RTT ≈ **১–৩ ms**; আমরা কৃত্রিমভাবে ২০০ ms বাড়িয়ে দেখবো

### 6.7 Timeouts

| Timeout | মান | কোথায় | কাজ |
|---------|-----|--------|------|
| `IDLE_TIMEOUT_MS` | **5000 ms** | Server ও Client দুই জায়গায় | ৫ সেকেন্ড কিছু না এলে line বন্ধ করে ("কথা বলার কেউ নেই") |
| `HARD_TIMEOUT_MS` | **8000 ms** | শুধু Client | যাই হোক, ৮ সেকেন্ডে Client জোর করে বন্ধ (কখনো আটকে থাকবে না) |

> **নিয়ম:** Network-এ কাজ করলে সবসময় **timeout** রাখুন। নাহলে partner হারিয়ে গেলে আপনার program অনন্তকাল অপেক্ষা করবে।

### 6.8 Connection বন্ধ হওয়ার ধরন: FIN বনাম RST

| Signal | মানে | Client কী দেখে |
|--------|------|----------------|
| **FIN** | "ভদ্রভাবে বিদায়" — পক্ষ connection বন্ধ করছে | `end` event → `line closed`, **exit 0** |
| **RST** | "জোর করে বিচ্ছিন্ন" — মৃত socket-এ লিখতে গেলে | `error` event → `ECONNRESET`, **exit 1** |

Server `SIGKILL` হলে OS ওই process-এর socket বন্ধ করে দেয় (সাধারণত FIN পাঠায়)। Client সেই মুহূর্তে idle থাকলে **FIN** পায়; আর মৃত socket-এ নতুন করে লিখলে **RST** পায়। (`chaos.sh`-এর comment-এও এটাই বলা আছে।)

---

## 7. The Three Challenges / তিনটি মূল চ্যালেঞ্জ

> দুইটা process network-এ কথা বললেই এই তিনটা সমস্যা **সবসময়** আসবে। এদের সরানো যায় না — পরের প্রতিটা lab এদের **handle** করা নিয়ে।

### ⏱ A. Latency — Message পৌঁছাতে সময় লাগে

![RTT](assets/rtt-diagram.png)

- Message তাৎক্ষণিক পৌঁছায় না; যাওয়া-আসায় সময় লাগে। একে **RTT** দিয়ে মাপা হয়।
- **Lab-এ দেখবেন:** localhost-এ RTT ≈ 1–3 ms → server-এ ২০০ ms delay দিলে RTT ≈ **200 ms**।

### 💥 B. Partial Failure — অন্য পাশ যেকোনো সময় থেমে যেতে পারে

![Partial failure animation](assets/partial-failure.gif)

- কোনো **আগাম সতর্কবার্তা** নেই। আপনি জানতে পারেন **পরেরবার কথা বলতে গেলে**।
- আপনার code চলছে, কিন্তু অন্য পাশ "উধাও"।
- **Lab-এ দেখবেন:** `SIGKILL` দিয়ে server মেরে ফেললে client তখনো চলছে।

### 🧱 C. Independence — কেউ কারো খবর রাখে না

- প্রতিটা side-এর নিজস্ব **memory, timer, PID**। দুইজনের মধ্যে শুধু **তার (wire)** শেয়ার্ড।
- Client-এর variable server **সরাসরি** দেখতে পারে না (উল্টোটাও)। তথ্য দিতে হলে **message পাঠাতে হবে**।
- **Lab-এ দেখবেন:** `ps` দিয়ে ২টা আলাদা PID; client বন্ধ হলেও server চলছে।

> **এক লাইনে:** *Messages are slow, partners can vanish, and no one shares memory.*
> **বাংলায়:** message ধীর, partner হারিয়ে যেতে পারে, আর কেউ memory শেয়ার করে না।

---

## 8. Walkie-Talkie Analogy / ওয়াকিটকি উপমা

> *Two kids. Two walkie-talkies. One channel. Anyone can walk away.*

![Two kids with walkie-talkies](assets/walkie-talkie-kids.png)

এখন দুই বাচ্চাকে দুইটা Node.js process ভাবুন, তারা TCP দিয়ে কথা বলছে:

![Client and Server processes over TCP](assets/process-architecture.png)

| Distributed Concept | Walkie-Talkie বাস্তবতা | Code-এ |
|---------------------|------------------------|--------|
| **Kid A** | বাচ্চা A | `client.js` (Client process) |
| **Kid B** | বাচ্চা B | `server.js` (Server process) |
| **Walkie-Talkie channel** | রেডিও চ্যানেল | TCP connection (`127.0.0.1:4000`) |
| **কথা বলা** | বোতাম চেপে বলা | `socket.write(...)` |
| **Reply শোনা** | উত্তর শোনা | `socket.on("data", ...)` |
| **Latency (RTT)** | বোতাম চাপো → একটু অপেক্ষা → উত্তর শোনো। সেই অপেক্ষাই "wire" | `Date.now() - sent` |
| **Partial Failure** | B বাক্যের মাঝখানে চলে গেল; আপনি জানলেন আবার বলতে গিয়ে শুধু *static* শুনে | Server `SIGKILL` → `line closed` / error |
| **Independence** | প্রত্যেকের নিজের ব্যাটারি, ঘড়ি, চ্যানেল; শুধু *বাতাস* জুড়েছে | আলাদা memory, timer, PID |

---

## 9. Architecture & Diagrams

### 9.1 System Architecture

```mermaid
flowchart LR
    subgraph T2["Terminal B"]
        C["client.js<br/>own memory · own 5s timer · own PID"]
    end
    subgraph T1["Terminal A"]
        S["server.js<br/>own memory · own 5s timer · own PID"]
    end
    C -- "TCP · 127.0.0.1:4000<br/>JSON + newline frames" --> S
    S -- "greeting / ack<br/>JSON + newline frames" --> C
```

### 9.2 Process Map While Talking

![Process map](assets/process-map.png)

### 9.3 Full Message Sequence (Happy Path)

```mermaid
sequenceDiagram
    autonumber
    participant C as client.js (Kid A)
    participant S as server.js (Kid B)
    C->>S: TCP connect (3-way handshake)
    S-->>C: {"type":"greeting","pid":S,"counter":1}
    Note over C: waits 250 ms, then sendNext()
    C->>S: "hello-1\n"   (t0 saved)
    S-->>C: {"type":"ack","echo":"hello-1"}  → RTT = now − t0
    Note over C: waits 1 s
    C->>S: "hello-2\n"
    S-->>C: {"type":"ack","echo":"hello-2"}
    Note over C: waits 1 s
    C->>S: "hello-3\n"
    S-->>C: {"type":"ack","echo":"hello-3"}
    Note over C,S: ~5 s idle → idle timer fires
    C-xS: socket.end()  (FIN) → "line closed"
```

### 9.4 Chaos Test Timeline

```mermaid
sequenceDiagram
    autonumber
    participant X as chaos.sh
    participant S as server.js
    participant C as client.js
    X->>S: start (background, log → server.log)
    X->>S: nc -z 127.0.0.1 4000 (wait until port is up)
    X->>C: start (background, log → client.log)
    C->>S: hello-1
    S-->>C: ack (≈ 200 ms delay)
    Note over X: sees 'heard ack for "hello-1"'
    X->>S: kill -9 (SIGKILL)  💀
    Note over S: process vanishes instantly — no goodbye
    S--xC: OS closes socket → FIN
    C->>C: 'end' event → "line closed", exit 0
    Note over C: ❗ Client survived. Server is gone. = PARTIAL FAILURE
```

### 9.5 Failure Decision Flow (Client Side)

```mermaid
flowchart TD
    A[Client sends message] --> B{Server alive?}
    B -- yes --> C[Ack arrives → RTT recorded]
    B -- "died, client idle" --> D[FIN received → 'end' → line closed, exit 0]
    B -- "died, client writes" --> E[RST received → 'error' ECONNRESET, exit 1]
    B -- "hung / no reply" --> F{5 s idle?}
    F -- yes --> G[idle timer → socket.end]
    F -- "still stuck" --> H[8 s hard timeout → destroy + exit 1]
```

### 9.6 Where This Fits in Real Systems

```
 User ──► Load Balancer ──► Order Service ──► Payment Service ──► Database
                                  │                  │
                                  └──► Notification ─┘
   ↑ প্রতিটা তীর (→) = একটা network call = latency + partial failure ঝুঁকি
```

---

## 10. Lab Walkthrough (Step 1 → Step 6)

### Step 1 — Create the Lab Folder / Folder তৈরি

```bash
mkdir sd-lab-02 && cd sd-lab-02
node --version
```

**Expected:** `v18.x.x` বা তার নতুন।

### Step 2 — Write `server.js` (Kid B Listens)

Server code লিখুন → বিস্তারিত ব্যাখ্যা [§11.1](#111-serverjs--kid-b)।

### Step 3 — Write `client.js` (Kid A Talks First)

Client code লিখুন → বিস্তারিত ব্যাখ্যা [§11.2](#112-clientjs--kid-a)।

### Step 4 — Run Both Kids Talking / দুইজনকে কথা বলান

**Terminal A — Server:**
```bash
node server.js
```
![Server listening](assets/server-listening.png)

**Terminal B — Client:**
```bash
node client.js
```
![Client output](assets/client-output.png)

**Terminal C — প্রমাণ করুন এরা দুইটা আলাদা process:**
```bash
ps -ef | grep -E 'node (server|client)\.js' | grep -v grep
```

> Client ~৫ সেকেন্ড idle থাকলে নিজেই বন্ধ হয়ে যায়, তাই `ps`-এ **শুধু server** দেখা যাবে। কিছুক্ষণ পরে আবার চালালেও server-ই বাকি থাকে।

![ps output — only the server remains](assets/ps-output.png)

> 🧠 **Independence-এর প্রমাণ:** Client বন্ধ, কিন্তু Server চলছে। দুইটা আলাদা PID, দুইটা আলাদা process।

### Step 5 — Feel the Latency / Latency অনুভব করুন

**লক্ষ্য:** network delay বাড়লে RTT কীভাবে বাড়ে দেখা। Localhost-এ RTT প্রায় শূন্য; তাই নকল delay বসাই।

`server.js`-এ `ack` write-টাকে `setTimeout`-এ মুড়ে দিন:

```js
setTimeout(() => {
  socket.write(
    JSON.stringify({
      type: "ack",
      pid: process.pid,
      counter: ++messageCounter,
      echo: line,
    }) + "\n",
  );
}, 200);
```

Server **restart** করুন (Terminal A-তে `Ctrl+C`, তারপর `node server.js`) এবং আবার client চালান।

**Expected:** প্রতি message-এ RTT ≈ **200 ms**।

![Latency ≈ 200 ms](assets/latency-output.png)

### Step 6 — Kid B Walks Away (Chaos Test) / Server হঠাৎ উধাও

> **এটাই lab-এর প্রাণ।** লক্ষ্য: এক পক্ষ উধাও হলে অন্য পক্ষ চলতে থাকে — আর OS (kernel) কী সিদ্ধান্ত নেয় তা দেখা।

`chaos.sh` লিখুন → [§11.3](#113-chaossh--the-chaos-test)।

**চালানোর আগে — পুরনো server সরান (না হলে `EADDRINUSE`):**
```bash
pkill -9 -f 'node server.js' 2>/dev/null
```

**Port ফাঁকা কিনা যাচাই:**
```bash
(echo > /dev/tcp/127.0.0.1/4000) 2>&1 | grep -q 'refused' && echo "port free" || echo "port still busy"
```
![Port check](assets/port-check.png)

**Executable করে চালান:**
```bash
chmod +x chaos.sh && ./chaos.sh
```

![Chaos output](assets/chaos-output.png)

**কী দেখলেন (বিশ্লেষণ):**
- `server.log`-এ `client connected`, `received "hello-1"` আছে — কিন্তু **`client hung up` বা `idle` নেই** → server মাঝপথে **মারা গেছে** (ভদ্রভাবে বন্ধ হয়নি)।
- `client.log`-এ `line closed` আছে, `Client exited with code 0` → **Client বেঁচে আছে** → ✅ **এটাই Partial Failure**।

### ✍️ Deliverable: "Written log of the first observed failure"

নিজের output দিয়ে এভাবে লিখুন:

```text
Observed failure log
--------------------
Time      : <date/time>
Setup     : server.js (pid=28061, port 4000, ack delayed 200 ms) + client.js (pid=28126)
Trigger   : chaos.sh sent SIGKILL to the server right after the ack for "hello-1"
Observed  : server.log stops at `received "hello-1"` (no "client hung up")
            client.log shows `heard ack for "hello-1", RTT=206ms` then `line closed`
Exit code : client exited with code 0
Meaning   : the server vanished without saying goodbye; the client process kept
            running and only learned about it via the closed connection (FIN)
            → partial failure (one side down, other side alive)
Lesson    : never assume the other side is alive; use timeouts + error handling
```

---

## 11. Code Deep Dive

> For every snippet: **কী করে → কেন দরকার → expected behavior → গুরুত্বপূর্ণ API/Network concept**

### 11.1 `server.js` — Kid B

```js
"use strict";
const net = require("net");
const PORT = 4000;
const IDLE_TIMEOUT_MS = 5000;
let messageCounter = 0;

const server = net.createServer((socket) => {
  console.log(`[server pid=${process.pid}] client connected`);

  // Attach error handler FIRST. If a client RSTs during handshake, Node crashes
  // if no 'error' listener is attached before the first socket.write().
  socket.on("error", (err) =>
    console.error(
      `[server pid=${process.pid}] socket error: ${err.code || err.message}`,
    ),
  );

  socket.on("end", () => {
    clearTimeout(idleTimer);
    console.log(`[server pid=${process.pid}] client hung up`);
  });

  socket.write(
    JSON.stringify({
      type: "greeting",
      pid: process.pid,
      counter: ++messageCounter,
    }) + "\n",
  );

  let buffer = "";
  socket.setEncoding("utf8");

  let idleTimer = setTimeout(() => {
    console.log(
      `[server pid=${process.pid}] idle for ${IDLE_TIMEOUT_MS}ms, dropping the line`,
    );
    socket.end();
  }, IDLE_TIMEOUT_MS);

  socket.on("data", (chunk) => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      console.log(
        `[server pid=${process.pid}] idle for ${IDLE_TIMEOUT_MS}ms, dropping the line`,
      );
      socket.end();
    }, IDLE_TIMEOUT_MS);

    buffer += chunk;
    let idx;
    while ((idx = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      console.log(`[server pid=${process.pid}] received "${line}"`);
      socket.write(
        JSON.stringify({
          type: "ack",
          pid: process.pid,
          counter: ++messageCounter,
          echo: line,
        }) + "\n",
      );
    }
  });
});

server.listen(PORT, "127.0.0.1", () =>
  console.log(`[server pid=${process.pid}] listening on 127.0.0.1:${PORT}`),
);

process.on("SIGINT", () => server.close(() => process.exit(0)));
```

**কী করে (What):** `4000` port-এ TCP connection-এর জন্য অপেক্ষা করে। Client connect হলে একটা `greeting` পাঠায়; তারপর client-এর প্রতিটা লাইনের জন্য একটা `ack` ফেরত দেয়।

**কেন (Why):** এটাই "Kid B" — যে রেডিও ধরে শোনে ও উত্তর দেয়।

**লাইন-বাই-লাইন:**

| Code | ব্যাখ্যা |
|------|----------|
| `"use strict"` | ভুল কম হয়, কড়া নিয়মে JS চলে |
| `require("net")` | Node-এর বিল্ট-ইন **TCP** module (HTTP নয়, তাই একদম নিচের স্তর) |
| `PORT = 4000` | Server যে দরজায় অপেক্ষা করবে |
| `IDLE_TIMEOUT_MS = 5000` | ৫ সেকেন্ড নীরব থাকলে line বন্ধ |
| `messageCounter` | Server যত message পাঠায় তার গণনা (server-এর **নিজস্ব memory**, client এটা দেখতে পারে না) |
| `net.createServer(cb)` | নতুন connection এলেই `cb(socket)` চলে। `socket` = ওই client-এর সাথে duplex যোগাযোগের পথ |
| `process.pid` | OS-এর দেওয়া এই process-এর ID (**independence**-এর প্রমাণ) |
| `socket.on("error")` | ⚠️ **সবার আগে** বসানো। না থাকলে handshake-এর সময় client RST পাঠালে বা প্রথম `write` fail করলে **Node crash** করে |
| `socket.on("end")` | Client ভদ্রভাবে বিদায় নিলে (FIN) timer পরিষ্কার করে log দেয় |
| `JSON.stringify(...) + "\n"` | Message-কে **JSON** করে শেষে `\n` দিয়ে **frame** করা |
| `socket.setEncoding("utf8")` | `data` event-এ Buffer-এর বদলে string আসে |
| `idleTimer = setTimeout(...)` | ৫ সেকেন্ড চুপ থাকলে `socket.end()` |
| `socket.on("data")` | বাইট আসলে: timer **রিসেট** → `buffer`-এ জমা → `\n` ধরে লাইন কেটে প্রক্রিয়া |
| `while (idx = buffer.indexOf("\n"))` | একসাথে একাধিক বা অর্ধেক message এলে সামলানোর লুপ |
| `server.listen(PORT, "127.0.0.1")` | শুধু **loopback**-এ শুনছে → বাইরের কম্পিউটার এখানে পৌঁছাতে পারবে না (নিরাপদ) |
| `process.on("SIGINT", ...)` | `Ctrl+C` দিলে server সুন্দরভাবে বন্ধ হয় |

**Expected behavior:**
```
[server pid=4810] listening on 127.0.0.1:4000
[server pid=4810] client connected
[server pid=4810] received "hello-1"
[server pid=4810] received "hello-2"
[server pid=4810] received "hello-3"
[server pid=4810] client hung up      ← (বা idle timeout log, যেটা আগে ঘটে)
```
*(শেষ দুই লাইন কোড অনুযায়ী প্রত্যাশিত আচরণ; screenshot-এ শুধু প্রথম লাইন দেখানো হয়েছে।)*

**গুরুত্বপূর্ণ API / Concept:** `net.createServer`, `server.listen`, `socket.write`, events `data` / `end` / `error`, `setTimeout`/`clearTimeout`, **loopback**, **framing**, **idle timeout**।

> 📝 **কোড নোট:** `idleTimer` `let` দিয়ে socket handler-এর *পরে* ঘোষিত, কিন্তু `end`/`data` callback চলে অনেক পরে — তাই কাজ করে। নতুনদের জন্য নিরাপদ অভ্যাস: timer variable ফাংশনের **শুরুতেই** ঘোষণা করুন।

---

### 11.2 `client.js` — Kid A

```js
"use strict";
const net = require("net");
const HOST = "127.0.0.1";
const PORT = 4000;
const MESSAGES = process.argv[2]
  ? [process.argv[2]]
  : ["hello-1", "hello-2", "hello-3"];
const HARD_TIMEOUT_MS = 8000;
const IDLE_TIMEOUT_MS = 5000;

const sendTimes = new Map();
const rtts = [];

const socket = net.createConnection({ host: HOST, port: PORT }, () => {
  console.log(`[client pid=${process.pid}] connected to ${HOST}:${PORT}`);
});

let buffer = "";
socket.setEncoding("utf8");

let idleTimer = setTimeout(() => {
  console.log(`[client pid=${process.pid}] idle ${IDLE_TIMEOUT_MS}ms, ending`);
  socket.end();
}, IDLE_TIMEOUT_MS);

socket.on("data", (chunk) => {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    console.log(
      `[client pid=${process.pid}] idle ${IDLE_TIMEOUT_MS}ms, ending`,
    );
    socket.end();
  }, IDLE_TIMEOUT_MS);

  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      continue;
    }
    if (msg.type === "greeting") {
      console.log(
        `[client pid=${process.pid}] heard greet from server pid=${msg.pid}`,
      );
      setTimeout(sendNext, 250);
    } else if (msg.type === "ack") {
      const sent = sendTimes.get(msg.echo);
      const rtt = sent ? Date.now() - sent : -1;
      rtts.push(rtt);
      console.log(
        `[client pid=${process.pid}] heard ack for "${msg.echo}", RTT=${rtt}ms`,
      );
    }
  }
});

let sentIdx = 0;
function sendNext() {
  if (sentIdx >= MESSAGES.length) return;
  const text = MESSAGES[sentIdx++];
  sendTimes.set(text, Date.now());
  console.log(`[client pid=${process.pid}] -> saying "${text}"`);
  socket.write(text + "\n");
  if (sentIdx < MESSAGES.length) setTimeout(sendNext, 1000); // 1s between sends; kill window is ~1 second wide after the first ack
}

const hardTimeout = setTimeout(() => {
  const msg = `[client pid=${process.pid}] hard timeout ${HARD_TIMEOUT_MS}ms, forcing exit\n`;
  try {
    require("fs").writeSync(2, msg);
  } catch (_) {}
  socket.destroy();
  process.exit(1);
}, HARD_TIMEOUT_MS);

socket.on("end", () => {
  clearTimeout(idleTimer);
  clearTimeout(hardTimeout);
  console.log(
    `[client pid=${process.pid}] line closed. RTT samples: [${rtts.join(", ")}] ms`,
  );
  process.exit(0);
});

socket.on("error", (err) => {
  clearTimeout(idleTimer);
  clearTimeout(hardTimeout);
  // Use stderr (unbuffered) and fs.writeSync (sync I/O) to make sure the
  // error message survives process.exit(). console.error to a redirected file
  // can be lost because Node's stdout/stderr are buffered.
  const msg = `[client pid=${process.pid}] socket error: ${err.code || err.message}\n`;
  try {
    require("fs").writeSync(2, msg);
  } catch (_) {}
  process.exit(1);
});
```

**কী করে (What):** Server-এ connect করে, `greeting` শোনার ২৫০ ms পরে প্রথম message পাঠায়, তারপর প্রতি ১ সেকেন্ডে একটা করে (`hello-1`, `hello-2`, `hello-3`), প্রতিটার **RTT মাপে**।

**কেন (Why):** এটাই "Kid A" — যে কথা শুরু করে এবং **উত্তর আসতে কত সময় লাগলো** তা পরিমাপ করে।

**মূল অংশগুলো:**

| Code | ব্যাখ্যা |
|------|----------|
| `process.argv[2]` | কমান্ড লাইনে একটা message দিলে (`node client.js slow-payload`) শুধু সেটাই যায়; না দিলে ৩টা ডিফল্ট |
| `net.createConnection({host, port}, cb)` | Server-এর সাথে **TCP connection** (3-way handshake) খোলে; সফল হলে `cb` চলে |
| `sendTimes` (`Map`) | কোন message কখন পাঠানো হয়েছে (`text → timestamp`) |
| `rtts` (`Array`) | সব RTT-র তালিকা, শেষে ছাপা হয় |
| `msg.type === "greeting"` | Server-এর প্রথম বার্তা পেলে ২৫০ ms পর `sendNext()` |
| `msg.type === "ack"` | `RTT = Date.now() − sendTimes.get(msg.echo)` |
| `JSON.parse` in `try/catch` | ভাঙা/অর্ধেক লাইন এলে crash না করে এড়িয়ে যায় |
| `sendNext()` | একটা message পাঠায়, বাকি থাকলে ১ সেকেন্ড পর নিজেকে আবার ডাকে |
| `HARD_TIMEOUT_MS = 8000` | **নিরাপত্তা জাল** — যাই হোক ৮ সেকেন্ডে `destroy()` + `exit(1)` |
| `socket.on("end")` | অন্য পাশ line বন্ধ করলে (FIN): timer পরিষ্কার → `line closed` → **exit 0** |
| `socket.on("error")` | Connection error (যেমন `ECONNRESET`, `ECONNREFUSED`) → stderr-এ লিখে **exit 1** |
| `fs.writeSync(2, msg)` | `process.exit()`-এর আগে error message হারিয়ে না যায় তাই **synchronous** লেখা (stderr = fd 2) |

**Expected behavior (screenshot-এর output):**
```
[client pid=5118] connected to 127.0.0.1:4000
[client pid=5118] heard greet from server pid=4810
[client pid=5118] -> saying "hello-1"
[client pid=5118] heard ack for "hello-1", RTT=3ms
[client pid=5118] -> saying "hello-2"
[client pid=5118] heard ack for "hello-2", RTT=2ms
[client pid=5118] -> saying "hello-3"
[client pid=5118] heard ack for "hello-3", RTT=2ms
[client pid=5118] idle 5000ms, ending
[client pid=5118] line closed. RTT samples: [3, 2, 2] ms
```

**গুরুত্বপূর্ণ API / Concept:** `net.createConnection`, `socket.write`/`end`/`destroy`, `Date.now()`, `Map`, **RTT measurement**, **hard timeout**, **error handling**, exit code (0 = ঠিক, 1 = ব্যর্থ)।

> 📝 **কোড নোট:** `sendTimes` message-এর **টেক্সট** দিয়ে key করা — তাই একই টেক্সট দুইবার পাঠালে আগেরটা ওভাররাইট হয়ে যাবে। বাস্তব system-এ প্রতিটা request-এ একটা unique **request ID** দেওয়া হয়। আর `Date.now()` মিলিসেকেন্ডের; আরও নিখুঁত মাপতে `performance.now()` ভালো।

---

### 11.3 `chaos.sh` — The Chaos Test

```bash
#!/usr/bin/env bash
set -u
cd "$(dirname "${BASH_SOURCE[0]}")"
echo "=== chaos.sh starting ==="

# Remove stale logs from any previous run. Otherwise the grep loops below
# may match a leftover "saying" or "heard ack" from a prior chaos.sh run.
rm -f server.log client.log

node server.js > server.log 2>&1 &
SERVER_PID=$!
echo "Server started, pid=$SERVER_PID"

# Use `nc -z` instead of `echo > /dev/tcp/...`. The echo form opens a TCP
# socket and never closes it, leaking one file descriptor per retry. nc -z
# just probes the port and exits cleanly.
for i in $(seq 1 20); do
  nc -z 127.0.0.1 4000 2>/dev/null && { echo "Server is up"; break; }
  sleep 0.1
done

# Optional: pass one arg to send a single custom message, e.g. ./chaos.sh slow-payload
if [ "$#" -gt 0 ]; then
  node client.js "$1" > client.log 2>&1 &
else
  node client.js > client.log 2>&1 &
fi
CLIENT_PID=$!
echo "Client started, pid=$CLIENT_PID"

for i in $(seq 1 50); do grep -q 'saying' client.log 2>/dev/null && break; sleep 0.1; done

# Wait for hello-1's ack. With 200ms server delay + localhost, hello-1 ack
# is logged at ~450ms after connect. After this, the client sits idle for
# ~1 second before sending hello-2. Killing NOW means the server is dead
# before hello-2 fires. The fail sound depends on what the client does next:
#   - Client is idle (within 1s): server process dies, kernel sends FIN.
#     Client gets `line closed`, exit 0.
#   - Client writes hello-2 at a slow pace (5s+): that write hits the dead
#     socket before FIN, kernel sends RST. Client gets `ECONNRESET`, exit 1.
for i in $(seq 1 30); do grep -q 'heard ack for "hello-1"' client.log 2>/dev/null && break; sleep 0.1; done

# Brief pause so the server's ack has fully flushed to the client before we kill.
sleep 0.1

echo ">>> Killing server pid=$SERVER_PID with SIGKILL ..."
kill -9 "$SERVER_PID" 2>/dev/null || echo "(server already gone)"

wait "$CLIENT_PID" 2>/dev/null
CLIENT_EXIT=$?
echo "Client exited with code $CLIENT_EXIT"

echo; echo "=== server.log ==="; cat server.log
echo; echo "=== client.log ==="; cat client.log
```

**কী করে (What):** একটা স্বয়ংক্রিয় পরীক্ষা: server ও client **background**-এ চালায় → client প্রথম ack পাওয়ার ঠিক পরে server-কে `SIGKILL` দিয়ে মেরে ফেলে → দেখে client কী করলো → দুই log ছাপায়।

**কেন (Why):** হাতে হাতে "ঠিক সময়ে" server বন্ধ করা কঠিন (kill window ≈ ১ সেকেন্ড)। Script দিয়ে **repeatable** পরীক্ষা হয় — এটাই **chaos engineering**-এর ছোট রূপ।

**ধাপে ধাপে:**

| # | Code | কাজ |
|---|------|-----|
| 1 | `#!/usr/bin/env bash` | Bash দিয়ে চলবে |
| 2 | `set -u` | অঘোষিত variable ব্যবহার করলে error |
| 3 | `cd "$(dirname "${BASH_SOURCE[0]}")"` | Script যে folder-এ আছে সেখানে যায় (`server.js`/`client.js` পাওয়ার জন্য) |
| 4 | `rm -f server.log client.log` | আগের run-এর পুরনো log মুছে ফেলে (ভুল match এড়াতে) |
| 5 | `node server.js > server.log 2>&1 &` | Server **background**-এ; stdout+stderr → `server.log` |
| 6 | `SERVER_PID=$!` | সদ্য চালানো background process-এর PID |
| 7 | `nc -z 127.0.0.1 4000` loop (সর্বোচ্চ ২০ × 0.1s) | Port **খোলা না হওয়া পর্যন্ত** অপেক্ষা। `-z` শুধু probe করে, connection খোলা রাখে না |
| 8 | `node client.js ... &` | Client background-এ → `client.log` |
| 9 | `grep -q 'saying' client.log` loop | Client কথা বলা শুরু না করা পর্যন্ত অপেক্ষা |
| 10 | `grep -q 'heard ack for "hello-1"'` loop | প্রথম ack আসা পর্যন্ত অপেক্ষা |
| 11 | `sleep 0.1` | ack পুরো flush হওয়ার সময় |
| 12 | `kill -9 "$SERVER_PID"` | **SIGKILL** — process-কে কিছু করার সুযোগ না দিয়ে সাথে সাথে মেরে ফেলা |
| 13 | `wait "$CLIENT_PID"` ও `$?` | Client শেষ হওয়া পর্যন্ত অপেক্ষা, তার **exit code** ধরা |
| 14 | `cat server.log` / `cat client.log` | ফলাফল দেখানো |

**`kill -9` / SIGKILL কেন?** `Ctrl+C` (`SIGINT`) দিলে server `process.on("SIGINT")` দিয়ে ভদ্রভাবে বন্ধ হতো। `SIGKILL` **ধরা যায় না** — process তাৎক্ষণিক মারা যায়, যেন বিদ্যুৎ চলে গেল বা machine crash করলো। বাস্তব crash-এর সবচেয়ে কাছাকাছি।

**Expected output:** [§13](#13-expected-outputs)।

---

## 12. Command Explanations

| Command | কী করে | বিস্তারিত |
|---------|--------|-----------|
| `mkdir sd-lab-02 && cd sd-lab-02` | Folder বানায় ও ঢোকে | `&&` = আগেরটা সফল হলে তবেই পরেরটা |
| `node --version` | Node-এর সংস্করণ | ≥ v18 লাগবে |
| `node server.js` | Server চালায় | **Terminal A**-তে; `Ctrl+C` দিয়ে থামান |
| `node client.js [msg]` | Client চালায় | ঐচ্ছিক argument = একটাই custom message |
| `ps -ef` | সব process-এর পূর্ণ তালিকা | `-e` সব process, `-f` full format (PID, PPID, command) |
| `... \| grep -E 'node (server\|client)\.js'` | শুধু আমাদের দুই script ছাঁকে | `-E` = extended regex; `(a\|b)` = a অথবা b; `\.` = আক্ষরিক বিন্দু |
| `... \| grep -v grep` | `grep` নিজের লাইনটা বাদ দেয় | `-v` = invert match (যে লাইনে `grep` আছে সেগুলো বাদ) |
| `pkill -9 -f 'node server.js'` | Command-line মিলিয়ে process মারে | `-9` = SIGKILL; `-f` = শুধু process-নাম নয়, **পুরো command line** মেলায় |
| `(echo > /dev/tcp/127.0.0.1/4000) 2>&1 \| grep -q 'refused' && echo "port free" \|\| echo "port still busy"` | Port ফাঁকা কিনা যাচাই | Bash-এর বিশেষ `/dev/tcp` দিয়ে connect চেষ্টা; "refused" মানে কেউ শুনছে না = **ফাঁকা** |
| `nc -z 127.0.0.1 4000` | Port খোলা কিনা probe | `-z` = শুধু scan, ডেটা পাঠায় না; খোলা থাকলে exit 0 |
| `command > file 2>&1 &` | Output ফাইলে + background | `>` stdout → file; `2>&1` stderr-ও একই জায়গায়; `&` background |
| `$!` | শেষ background process-এর PID | |
| `wait PID` | ওই process শেষ না হওয়া পর্যন্ত অপেক্ষা | পরে `$?` = তার exit code |
| `kill -9 PID` | SIGKILL পাঠায় | ধরা/উপেক্ষা করা যায় না |
| `chmod +x chaos.sh` | Script-কে executable বানায় | তারপর `./chaos.sh` |
| `./chaos.sh [msg]` | Chaos test চালায় | ঐচ্ছিক: একটা custom message |

**Signals সংক্ষেপে:**

| Signal | চালু করার উপায় | ধরা যায়? | এই lab-এ |
|--------|-----------------|:---------:|----------|
| `SIGINT` | `Ctrl+C` | ✅ | Server সুন্দরভাবে বন্ধ (`server.close`) |
| `SIGTERM` | `kill PID` | ✅ | — |
| `SIGKILL` | `kill -9 PID` | ❌ | **Chaos test**-এ crash নকল করতে |

---

## 13. Expected Outputs

### 13.1 Normal run (Step 4)

**Server (Terminal A):**
```text
[server pid=4810] listening on 127.0.0.1:4000
```

**Client (Terminal B):**
```text
[client pid=5118] connected to 127.0.0.1:4000
[client pid=5118] heard greet from server pid=4810
[client pid=5118] -> saying "hello-1"
[client pid=5118] heard ack for "hello-1", RTT=3ms
[client pid=5118] -> saying "hello-2"
[client pid=5118] heard ack for "hello-2", RTT=2ms
[client pid=5118] -> saying "hello-3"
[client pid=5118] heard ack for "hello-3", RTT=2ms
[client pid=5118] idle 5000ms, ending
[client pid=5118] line closed. RTT samples: [3, 2, 2] ms
```
**ব্যাখ্যা:** RTT ≈ **১–৩ ms** (localhost, কোনো delay নেই)। (PID আপনার মেশিনে আলাদা হবে।)

### 13.2 Process check

```text
poridhi+    4810    3185  0 14:12 pts/2    00:00:00 node server.js
```
**ব্যাখ্যা:** শুধু server বাকি (client নিজে idle হয়ে বন্ধ)।

### 13.3 With 200 ms delay (Step 5)

```text
[client pid=15855] connected to 127.0.0.1:4000
[client pid=15855] heard greet from server pid=15749
[client pid=15855] -> saying "hello-1"
[client pid=15855] heard ack for "hello-1", RTT=204ms
[client pid=15855] -> saying "hello-2"
[client pid=15855] heard ack for "hello-2", RTT=202ms
[client pid=15855] -> saying "hello-3"
[client pid=15855] heard ack for "hello-3", RTT=204ms
[client pid=15855] line closed. RTT samples: [204, 202, 204] ms
```
**ব্যাখ্যা:** RTT ≈ **200 ms** — এই বাড়তি সময়টা ঠিক আমাদের বসানো delay; Node বা Linux-এর দোষ নয়।

### 13.4 Chaos test (Step 6)

```text
=== chaos.sh starting ===
Server started, pid=28061
Client started, pid=28126
>>> Killing server pid=28061 with SIGKILL ...
Client exited with code 0

=== server.log ===
[server pid=28061] listening on 127.0.0.1:4000
[server pid=28061] client connected
[server pid=28061] received "hello-1"

=== client.log ===
[client pid=28126] connected to 127.0.0.1:4000
[client pid=28126] heard greet from server pid=28061
[client pid=28126] -> saying "hello-1"
[client pid=28126] heard ack for "hello-1", RTT=206ms
[client pid=28126] line closed. RTT samples: [206] ms
```

**কীভাবে পড়বেন:**

| পর্যবেক্ষণ | মানে |
|-----------|------|
| `server.log`-এ `client hung up` / `idle…` **নেই** | Server **ভদ্রভাবে বন্ধ হয়নি**, মাঝপথে মারা গেছে |
| `client.log`-এ `line closed` | Client OS থেকে "connection বন্ধ" সংকেত (FIN) পেয়েছে |
| `Client exited with code 0` | Client নিজে ঠিকঠাক চলেছে — **বেঁচে ছিল** |
| `RTT=206ms` | এই run-এও ২০০ ms delay সক্রিয় ছিল |

➡️ **সিদ্ধান্ত:** সিস্টেমের এক অংশ (server) গেল, অন্য অংশ (client) চললো = **Partial Failure**।

### 13.5 Summary table (lab-এর শেষ সারসংক্ষেপ)

| Concept | আপনি কী দেখলেন |
|---------|------------------|
| **Latency** | RTT দুইবার মাপলেন: প্রথমে ≈ **১–৩ ms**, delay বসানোর পর ≈ **২০০ ms**। এটা network delay — Node বা Linux নয় |
| **Partial Failure** | Server-কে `SIGKILL` করা হলো। এক পক্ষ উধাও, অন্য পক্ষ চলছে |
| **Independence** | **২টা PID, ২টা timer, ২টা memory**। তার পার হওয়ার মুহূর্তেই "সহজে ডেটা শেয়ার"-এর সুযোগ হারালেন |

> **Conclusion:** *In this lab you turned one program into two programs on a wire. That is a distributed system.*

---

## 14. Error Analysis & Troubleshooting

| # | Symptom / Error | কারণ | সমাধান |
|---|-----------------|------|--------|
| 1 | `Error: listen EADDRINUSE: address already in use 127.0.0.1:4000` | পুরনো server এখনো port 4000 ধরে আছে (যেমন Step 4–5-এর server, chaos.sh-এর আগে) | `pkill -9 -f 'node server.js'` তারপর port-check command |
| 2 | `Error: connect ECONNREFUSED 127.0.0.1:4000` | Client চালানোর সময় server চালু নেই | আগে **Terminal A**-তে `node server.js` চালান |
| 3 | `socket error: ECONNRESET` (exit 1) | Client মৃত/বন্ধ socket-এ লিখতে গিয়েছিল → RST | এটা **প্রত্যাশিত failure**; production-এ retry/reconnect লজিক রাখুন |
| 4 | Server হঠাৎ crash: `Unhandled 'error' event` | `socket.on("error")` বসানো হয়নি বা `write`-এর **পরে** বসানো | Error handler **সবার আগে** বসান (code-এ comment দেখুন) |
| 5 | Client কিছুই ছাপায় না / আটকে থাকে | Server আছে কিন্তু সাড়া দিচ্ছে না | ৫s idle বা ৮s hard timeout-এর জন্য অপেক্ষা; `hard timeout 8000ms, forcing exit` দেখবেন |
| 6 | RTT `-1ms` | `ack`-এর `echo` মান `sendTimes`-এ নেই (key মেলেনি) | Message টেক্সট ঠিক আছে কিনা দেখুন; client/server একই সংস্করণের কিনা দেখুন |
| 7 | RTT এখনো ≈ ২ ms (Step 5-এর পরে) | Server **restart** করা হয়নি — পুরনো code চলছে | `Ctrl+C` → `node server.js` আবার |
| 8 | `bash: ./chaos.sh: Permission denied` | executable permission নেই | `chmod +x chaos.sh` |
| 9 | `bad interpreter: /usr/bin/env bash^M` | Windows **CRLF** line ending | `sed -i 's/\r$//' chaos.sh` অথবা VS Code-এ line ending `LF` করুন |
| 10 | `nc: command not found` | `netcat` ইনস্টল নেই | `sudo apt install netcat-openbsd` |
| 11 | `ps`/`pkill` কাজ করে না (Windows) | PowerShell-এ এগুলো নেই | **WSL/Ubuntu** ব্যবহার করুন |
| 12 | chaos.sh-এ ফলাফল আলাদা (`ECONNRESET`, exit 1) | Kill-এর সময় client **লেখার** মুহূর্তে ছিল → FIN-এর আগেই RST | স্বাভাবিক! script-এর comment দেখুন; কয়েকবার চালান |
| 13 | `server.log` ফাঁকা | Server শুরুই হয়নি (যেমন port busy) | `cat server.log` দেখুন, EADDRINUSE সমাধান করুন |
| 14 | `SyntaxError` / `node: command not found` | Node নেই বা পুরনো সংস্করণ | Node ≥ 18 ইনস্টল করুন |

### 🧯 Debug checklist

```bash
node --version                          # Node ≥ 18?
ps -ef | grep -E 'node (server|client)\.js' | grep -v grep   # কে চলছে?
(echo > /dev/tcp/127.0.0.1/4000) 2>&1 | grep -q 'refused' && echo "port free" || echo "port still busy"
cat server.log client.log               # chaos.sh-এর পর কী ঘটলো?
```

---

## 15. Practical Exercises

### 🟢 Beginner

1. **নিজের message পাঠান:** `node client.js "my-first-message"` — কী ছাপা হয়? কয়টা ack?
2. **Delay বদলান:** `200` → `500` → `50` করে RTT কীভাবে বদলায় লিখুন (প্রতিবার server restart)।
3. **PID খুঁজুন:** `ps -ef | grep ...` দিয়ে server ও client-এর PID বের করে নোট করুন (client চলাকালীন দ্রুত চালাতে হবে)।

### 🟡 Intermediate

4. **Client মারুন, server নয়:** Client চলাকালীন `kill -9 <client-pid>` করুন। Server কী লগ করে? (*Hint: `client hung up` বা `socket error`*)
5. **দুইটা client একসাথে:** দুইটা terminal-এ `node client.js` — server-এর `messageCounter` কীভাবে বাড়ে? PID কয়টা? (*এটাই server-এর "shared state"*)
6. **Timeout পরীক্ষা:** `IDLE_TIMEOUT_MS` বদলে `1500` করুন। কী হয়? কেন client ২য় message পাঠানোর আগেই line বন্ধ হয়ে যেতে পারে?
7. **`chaos.sh slow-payload`:** একটাই custom message দিয়ে চালান — kill-এর সময় আচরণ বদলায় কি?

### 🔴 Advanced

8. **Delay সরাসরি ফেলুন:** Server-এ delay `6000` ms দিন → client কোন timeout-এ কী ছাপে? (*Idle 5s নাকি Hard 8s?*)
9. **Reconnect logic:** Client-কে এমন বানান যাতে `line closed`/`ECONNRESET`-এর পর ১ সেকেন্ড অপেক্ষা করে সর্বোচ্চ ৩ বার আবার connect চেষ্টা করে (**exponential backoff**: 1s, 2s, 4s)।
10. **Request ID:** `sendTimes`-এর key টেক্সটের বদলে unique `id` করুন; message format হবে `{id, text}`। Server সেই `id` ack-এ ফেরত দেবে।
11. **UDP সংস্করণ:** `net`-এর বদলে `dgram` দিয়ে একই lab বানান এবং chaos test চালান — client কি **কিছুই টের পায়**? (নিচের স্টার্টার দেখুন)
12. **Heartbeat:** প্রতি ১ সেকেন্ডে `ping` পাঠিয়ে `pong` না এলে "server dead" ঘোষণা করুন।

<details>
<summary>📎 Exercise 11 — UDP starter (আমাদের অতিরিক্ত উদাহরণ, মূল lab-এর অংশ নয়)</summary>

```js
// udp-server.js
const dgram = require("dgram");
const server = dgram.createSocket("udp4");
server.on("message", (msg, rinfo) => {
  console.log(`[udp-server] got "${msg}" from ${rinfo.address}:${rinfo.port}`);
  server.send(`ack:${msg}`, rinfo.port, rinfo.address);
});
server.bind(4001, "127.0.0.1", () => console.log("[udp-server] listening on 4001"));
```

```js
// udp-client.js
const dgram = require("dgram");
const client = dgram.createSocket("udp4");
const sent = Date.now();
client.on("message", (msg) => {
  console.log(`[udp-client] ${msg} RTT=${Date.now() - sent}ms`);
  client.close();
});
client.send("hello-udp", 4001, "127.0.0.1");
setTimeout(() => { console.log("[udp-client] no reply (lost? server dead?)"); client.close(); }, 2000);
```

**লক্ষ্য করুন:** Server বন্ধ থাকলে UDP client-এ `ECONNREFUSED`-এর মতো কোনো **connection error নেই** — শুধু timeout। TCP-তে connection ভাঙা *জানা যায়*; UDP-তে আপনাকে নিজে timeout দিয়ে অনুমান করতে হয়।
</details>

---

## 16. Common Mistakes

| ❌ ভুল | ✅ সঠিক |
|--------|---------|
| ধরে নেওয়া অন্য পাশ সবসময় বেঁচে আছে | সবসময় **failure** ধরে নিয়ে code লিখুন (timeout + error handler) |
| `socket.on("error")` না বসানো | সবার আগে বসান — নাহলে Node crash |
| Timeout না রাখা | Idle + hard timeout দুটোই |
| TCP-তে ভাবা "একবার `write` = একবার `data`" | TCP stream — **framing** (`\n`) ও buffer লাগে |
| Localhost-এর RTT দেখে ভাবা "network দ্রুত" | বাস্তবে cross-region RTT ১০০+ ms; localhost অবাস্তব |
| Code বদলে server **restart** না করা | পুরনো process পুরনো code চালায় |
| পুরনো server না মেরে আবার চালানো | `EADDRINUSE` — আগে `pkill`/`Ctrl+C` |
| Application `ack`-কে TCP ACK মনে করা | দুটো আলাদা; app-ack মানে "আমার code প্রক্রিয়া করেছে" |
| `Ctrl+C` দিয়ে crash নকল করা | সেটা graceful। আসল crash নকল করতে `kill -9` |
| Error log `console.error` + `process.exit` একসাথে (buffer হারায়) | `fs.writeSync(2, …)` — synchronous লেখা |
| একই টেক্সট দিয়ে `sendTimes` key করা | Unique request ID ব্যবহার করুন |
| Server `0.0.0.0`-এ খুলে দেওয়া (অনিচ্ছাকৃত) | Dev-এ `127.0.0.1` ব্যবহার করুন — বাইরে expose হয় না |

---

## 17. Best Practices

1. 🕒 **Timeout সবসময়** — প্রতিটা network call-এ। কোনো call "অনন্তকাল" অপেক্ষা করবে না।
2. 🧯 **Error handler আগে, কাজ পরে** — socket তৈরির সাথে সাথে `error` listener।
3. 📦 **Message framing** — length-prefix বা delimiter (`\n`)। TCP-কে message-aware ভাববেন না।
4. 🆔 **Request ID** — প্রতিটা request-response মেলাতে ও tracing-এর জন্য।
5. 🔁 **Retry with backoff + jitter** — ব্যর্থ হলে সাথে সাথে বারবার নয়; ধীরে ধীরে বাড়ান।
6. ♻️ **Idempotency** — retry করলেও ফলাফল একই হবে (যেমন একই payment দুইবার কাটবে না)।
7. ❤️ **Heartbeat / health check** — partner বেঁচে আছে কিনা সক্রিয়ভাবে যাচাই।
8. 🪵 **Log with PID + timestamp** — কে কী করলো আলাদা করা যায় (code-এর `[server pid=…]` prefix এজন্যই)।
9. 💥 **Chaos test করুন** — failure আসার *আগেই* নিজে ঘটিয়ে দেখুন কী হয়।
10. 🧪 **Local ≠ Production** — নকল delay দিয়ে হলেও বাস্তবসম্মত latency দিয়ে পরীক্ষা করুন।
11. 🔒 **ন্যূনতম exposure** — শুধু যেখানে দরকার সেই interface-এ bind করুন।
12. 🧹 **Cleanup** — timer ও socket সঠিকভাবে `clear`/`close` করুন (leak এড়াতে)।

---

## 18. Real-World Use Cases

| ক্ষেত্র | কীভাবে এই lab-এর ধারণা কাজে লাগে |
|---------|----------------------------------|
| **Food Express (Module 1 উদাহরণ)** | Order Service → Payment Service call: Payment ধীর (**latency**) বা down (**partial failure**) হলে order আটকে যাবে? Timeout + retry + fallback |
| **Microservices** | ১০–১০০টা service একে অপরকে call করে; প্রতিটা call একটা network hop |
| **Load Balancer + Health Check** | মৃত server শনাক্ত করে traffic সরিয়ে নেয় (partial failure handling) |
| **Databases (Replication)** | Primary ডাউন হলে replica takeover — "কে বেঁচে আছে?" নির্ণয় |
| **Message Queues (Kafka/SQS)** | Producer–Consumer আলাদা process; একটা ডাউন থাকলেও বার্তা জমে থাকে |
| **Payments** | Timeout হলে "টাকা কাটলো কিনা" অনিশ্চিত → idempotency key অপরিহার্য |
| **CDN / Caching** | Latency কমাতে ডেটা ব্যবহারকারীর কাছে রাখা |
| **Chat/Streaming (WebSocket/UDP)** | দীর্ঘস্থায়ী connection ভাঙলে reconnect; real-time-এ UDP |
| **Kubernetes/AWS** | Pod/instance যেকোনো সময় মরতে পারে; self-healing, auto-restart |
| **Chaos Engineering (Netflix-style)** | Production-এ ইচ্ছাকৃত failure ঘটিয়ে resilience পরীক্ষা |

---

## 19. Interview Questions & Answers

### 🟢 Beginner

**Q1. Distributed system কী?**
**A:** একাধিক স্বাধীন computer/process যারা network-এর মাধ্যমে message পাঠিয়ে সমন্বিতভাবে কাজ করে এবং ব্যবহারকারীর কাছে একটা system মনে হয়। (উদাহরণ: Facebook, Food Express।)

**Q2. Client ও Server কী?**
**A:** যে request পাঠায় সে client, যে processing করে response দেয় সে server। এটা আপেক্ষিক — একই machine এক জায়গায় client, অন্য জায়গায় server হতে পারে (যেমন ChatGPT → Google MCP server)।

**Q3. Latency ও RTT কী?**
**A:** Latency = network-এ message যেতে delay। RTT = request পাঠানো থেকে response ফিরে পাওয়া পর্যন্ত মোট সময় (`Client → Server → Client`)।

**Q4. Socket কী?**
**A:** IP + Port দিয়ে তৈরি যোগাযোগের endpoint। TCP-তে client-server-এর মধ্যে একটা reliable connection-এর প্রান্ত।

**Q5. `127.0.0.1` কী?**
**A:** Loopback address — নিজের কম্পিউটার। Packet বাইরের network-এ যায় না, কিন্তু OS-এর TCP/IP stack ব্যবহার হয়।

**Q6. TCP vs UDP?**
**A:** TCP: connection-oriented, reliable, ordered, ধীর। UDP: connectionless, delivery নিশ্চিত নয়, দ্রুত। Payment/order → TCP; live video/voice → UDP।

**Q7. এই lab-এ তিনটি চ্যালেঞ্জ কী কী?**
**A:** Latency, Partial Failure, Independence।

### 🟡 Intermediate

**Q8. Partial failure কী এবং কেন কঠিন?**
**A:** System-এর একটা অংশ ব্যর্থ, বাকিটা চলছে। কঠিন কারণ (১) কোনো আগাম সতর্কতা নেই, (২) "ধীর" আর "মৃত" আলাদা করা যায় না (timeout-এর ওপর নির্ভর), (৩) অনিশ্চিত অবস্থা — request পৌঁছেছিল কিনা জানা নেই।

**Q9. TCP কি message boundary রাখে? Framing কেন লাগে?**
**A:** না, TCP byte stream। একাধিক write এক `data`-তে আসতে পারে, একটা write ভেঙে যেতে পারে। তাই delimiter (`\n`) বা length-prefix + buffer দিয়ে message আলাদা করতে হয়।

**Q10. FIN আর RST-এর পার্থক্য?**
**A:** FIN = ভদ্র, স্বাভাবিক বন্ধ (`end` event)। RST = হঠাৎ বিচ্ছিন্ন, যেমন মৃত socket-এ ডেটা পাঠালে (`ECONNRESET`)।

**Q11. `SIGKILL` আর `SIGTERM`/`SIGINT`-এর পার্থক্য?**
**A:** SIGTERM/SIGINT ধরা যায় — graceful shutdown সম্ভব। SIGKILL ধরা যায় না, process তাৎক্ষণিক মারা যায় — ঠিক crash/power loss-এর মতো।

**Q12. Idle timeout আর hard timeout-এর পার্থক্য?**
**A:** Idle: নির্দিষ্ট সময় কোনো কার্যকলাপ না থাকলে। Hard (absolute): মোট সময় যাই হোক পার হলে বন্ধ। Hard timeout ভুল/অনন্ত অপেক্ষা থেকে রক্ষা করে।

**Q13. কেন `socket.on("error")` সবার আগে বসাতে হয়?**
**A:** Node-এ `error` event-এর listener না থাকলে uncaught exception হয়ে process crash করে। Handshake-এর সময় RST এলে বা প্রথম `write` fail করলে এটা ঘটতে পারে।

**Q14. Application-level ACK আর TCP ACK কি একই?**
**A:** না। TCP ACK OS-এর transport স্তরে byte পৌঁছানোর নিশ্চিতকরণ। Application ACK আমাদের code-এর reply যা বলে "message process হয়েছে"। TCP ACK পেলেও app মরে থাকতে পারে।

### 🔴 Advanced

**Q15. Timeout হলে কী করবেন, যখন জানেন না request সফল হয়েছিল কিনা?**
**A:** এটা "two generals"-জাতীয় অনিশ্চয়তা। সমাধান: **idempotent** operation + **idempotency key** যাতে নিরাপদে retry করা যায়; পরে state যাচাই (query by request ID)।

**Q16. Retry করার সময় কী কী সাবধানতা?**
**A:** Exponential backoff + jitter (thundering herd এড়াতে), retry সীমা, শুধু idempotent/transient error-এ retry, circuit breaker, retry budget।

**Q17. Circuit breaker কী?**
**A:** বারবার ব্যর্থ হওয়া dependency-কে কিছুক্ষণ call বন্ধ রাখা (Open → Half-open → Closed) যাতে cascading failure না ঘটে ও সেটি সেরে উঠার সময় পায়।

**Q18. Localhost-এ পরীক্ষা করে কী কী সমস্যা ধরা পড়ে না?**
**A:** বাস্তব latency/jitter, packet loss, bandwidth সীমা, partition, clock skew, DNS/TLS খরচ। তাই নকল delay, `tc netem`, chaos tooling ব্যবহার করা হয়।

**Q19. Clock/timer কেন distributed system-এ সমস্যা?**
**A:** প্রতিটা node-এর নিজস্ব clock (drift/skew থাকে)। তাই timestamp তুলনা করে ঘটনার ক্রম নির্ধারণ বিপজ্জনক; logical clock / sequence number / consensus লাগে।

**Q20. `Date.now()` দিয়ে RTT মাপার সীমাবদ্ধতা?**
**A:** ms রেজোলিউশন, system clock বদলালে (NTP adjust) ভুল হতে পারে। Monotonic clock (`performance.now()`/`process.hrtime`) বেশি নির্ভরযোগ্য।

### 🏗️ System Design Interview Perspective

**Q21. "Food Express"-এ Payment Service ধীর বা ডাউন। আপনি কী করবেন?**
**A (কাঠামো):**
1. **Timeout** বসাই (যেমন p95 ≈ ৫০০ ms-এর ভিত্তিতে)।
2. **Retry** (backoff + jitter) শুধু idempotent call-এ; `idempotency-key` দিয়ে double-charge ঠেকাই।
3. **Circuit breaker** + **fallback** (যেমন Cash on Delivery অপশন, বা order "Pending" রেখে async নিশ্চিত)।
4. **Async queue** দিয়ে decouple (Kafka/SQS) যাতে Order Service আটকে না যায়।
5. **Health check + Load balancer** মৃত instance বাদ দেয়; **replicas** দিয়ে availability।
6. **Observability:** latency/error rate metric, distributed tracing, alerts।
7. **NFR উল্লেখ:** "৯৫% request ≤ ৫০০ ms, uptime ≥ ৯৯.৯%" (Module 1-এর golden rule)।

**Q22. "Network reliable" ধরে নেওয়ার ভুল কোনটা?**
**A:** এটা Fallacies of Distributed Computing-এর প্রথমটি। বাকিগুলো: latency শূন্য, bandwidth অসীম, network নিরাপদ, topology বদলায় না, একজন admin আছে, transport cost শূন্য, network সমজাতীয় — কোনোটিই সত্য নয়।

**Q23. Availability ও Consistency-র trade-off (CAP) এই lab-এর সাথে কীভাবে যুক্ত?**
**A:** Network partition/partial failure হলে সিদ্ধান্ত নিতে হয়: উত্তর দিয়ে (available) পুরনো ডেটা দেখাবো, নাকি ঠিক ডেটা নিশ্চিত না হওয়া পর্যন্ত অপেক্ষা/ব্যর্থ (consistent)? Partial failure এই প্রশ্নের জন্ম দেয়।

**Q24. দুইটা service-এর মধ্যে কোন protocol/API বেছে নেবেন — REST না RPC?**
**A:** User-facing/external → REST (browser/mobile native সাপোর্ট)। Internal microservice → RPC/gRPC (binary, দ্রুত, ছোট overhead)। উভয়েই TCP-র ওপর; failure/timeout-এর সমস্যা একই।

---

## 20. Cheat Sheet / এক নজরে

```
DISTRIBUTED SYSTEM = স্বাধীন node + network + message passing  →  একটাই system-এর মতো দেখায়

৩ চ্যালেঞ্জ
  Latency          : message-এ সময় লাগে          → RTT = t3 − t0
  Partial Failure  : এক পাশ মরে, অন্যপাশ চলে      → timeout + error handling
  Independence     : আলাদা memory/timer/PID       → শুধু message দিয়ে যোগাযোগ

LAB ARCHITECTURE
  client.js (Kid A) ⇄ TCP 127.0.0.1:4000 ⇄ server.js (Kid B)
  Message = JSON + "\n" (framing)    Types: greeting · ack(echo)
  Timeouts: idle 5000 ms (দুই পাশে) · hard 8000 ms (client)

STEPS
  1  mkdir sd-lab-02 && cd sd-lab-02 ; node --version      (≥ v18)
  2  write server.js
  3  write client.js
  4  node server.js | node client.js | ps -ef | grep -E 'node (server|client)\.js' | grep -v grep
  5  server-এ setTimeout(..., 200) → RTT ≈ 200 ms (server restart!)
  6  pkill -9 -f 'node server.js' ; chmod +x chaos.sh && ./chaos.sh

OUTCOMES
  RTT localhost ≈ 1–3 ms | with delay ≈ 200 ms
  Chaos: server.log-এ "client hung up" নেই + client "line closed", exit 0  ⇒ Partial Failure

TCP
  3-way handshake: SYN → SYN-ACK → ACK
  FIN = ভদ্র বিদায় ('end') | RST = জোর করে বিচ্ছিন্ন ('error' ECONNRESET)
  Byte stream → framing লাগে | protocol no. 6 (UDP = 17)

NODE.JS API
  net.createServer(cb) · server.listen(port, host) · net.createConnection({host,port})
  socket.write/end/destroy · setEncoding · on('data'|'end'|'error') · process.pid · process.argv

SIGNALS
  SIGINT(Ctrl+C) ধরা যায় | SIGTERM ধরা যায় | SIGKILL(-9) ধরা যায় না → crash নকল

ERRORS
  EADDRINUSE  → port busy → পুরনো server মারুন
  ECONNREFUSED→ server চালু নেই
  ECONNRESET  → মৃত socket-এ লিখেছিলেন (RST)

BEST PRACTICE
  timeout everywhere · error handler আগে · framing · request ID · retry+backoff+jitter
  idempotency · heartbeat · log with PID · chaos test · "never trust the network"
```

---

## 21. Key Takeaways

1. 🧩 **Distributed system = স্বাধীন অংশ + network।** Network ঢুকলেই সবকিছু বদলে যায়।
2. ⏱ **Latency অনিবার্য** — localhost-এ প্রায় শূন্য, বাস্তবে নয়। RTT মেপে দেখুন।
3. 💥 **Partial failure স্বাভাবিক** — অন্য পাশ বিনা নোটিসে উধাও হতে পারে; আপনি জানবেন **পরেরবার কথা বলতে গিয়ে**।
4. 🧱 **Independence** — কেউ কারো memory দেখে না; শুধু message-ই সেতু।
5. 🛡 **Timeout + error handler = বেঁচে থাকার ন্যূনতম বর্ম।**
6. 📦 **TCP stream-এ framing নিজে করতে হয়।**
7. 🧪 **Chaos test** দিয়ে failure নিজে ঘটিয়ে শিখুন — production-এ অপ্রত্যাশিতভাবে নয়।
8. 🔗 **System design-এর প্রতিটা তীর (→) একটা network call** — সেখানে latency ও failure ঝুঁকি আছে।
9. 🎯 *"You cannot remove these challenges. Every later lab is about handling them."*

---

## 22. Additional Resources

| Resource | লিংক / নোট |
|----------|-----------|
| Node.js `net` docs | <https://nodejs.org/api/net.html> |
| Node.js `dgram` (UDP) docs | <https://nodejs.org/api/dgram.html> |
| Node.js Process Signals | <https://nodejs.org/api/process.html#signal-events> |
| Practical Networking – *Networking Fundamentals* (YouTube playlist, Module 2-এ সুপারিশকৃত) | <https://www.youtube.com/watch?v=bj-Yfakjllc&list=PLIFyRwBY_4bRLmKfP1KnZA6rZbRHtxmXi> |
| *Designing Data-Intensive Applications* — Martin Kleppmann | Ch. 8: *The Trouble with Distributed Systems* |
| *System Design Interview* — Alex Xu | Interview strategy ও component-গুলো |
| **Fallacies of Distributed Computing** (L. Peter Deutsch ও অন্যান্য) | "The network is reliable" ইত্যাদি ৮টি ভুল ধারণা |
| Chaos Engineering | Netflix *Chaos Monkey* ধারণা |
| পূর্ববর্তী নোট | [Module 1 – Delivery Framework](../../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) · [Module 2 – Networking](../../2%20-%20Networking%20in%20System%20Design/README.md) |

---

## 23. Summary / সারসংক্ষেপ

**English:**
You built two independent Node.js processes that talk over a single TCP connection. By measuring RTT before and after injecting a 200 ms delay you *felt* **latency**. By killing the server with `SIGKILL` while the client kept running you *saw* **partial failure**. By inspecting PIDs, timers and memory you confirmed **independence**. These three problems appear in every distributed system, and every later topic — timeouts, retries, replication, load balancing, queues, consensus — exists to handle them.

**বাংলা:**
আপনি দুইটা স্বাধীন Node.js process বানিয়ে একটা TCP connection-এ কথা বলালেন। ২০০ ms delay বসিয়ে RTT মেপে **latency** অনুভব করলেন; client চলাকালীন `SIGKILL` দিয়ে server মেরে **partial failure** দেখলেন; PID, timer ও memory আলাদা দেখে **independence** নিশ্চিত করলেন। এই তিন সমস্যা প্রতিটা distributed system-এ থাকবেই — আর পরের সব বিষয় (timeout, retry, replication, load balancing, queue, consensus) এগুলো **সামলানোর** জন্যই।

> 🏁 *In this lab you turned one program into two programs on a wire. That is a distributed system.*

---

## 24. Folder Contents

```
Hello, Distributed System/
├── README.md                    ← এই ডকুমেন্ট
├── raw content.docx             # মূল lab (code, commands, outputs, diagrams)
├── Distributed System.docx      # বাংলা ব্যাখ্যা (Walkie-Talkie, RTT, chaos test)
└── assets/                      # README-তে ব্যবহৃত ছবি ও GIF (docx থেকে বের করা)
    ├── distributed-system.gif   # Node A ↔ Node B
    ├── partial-failure.gif      # Partial failure animation
    ├── rtt-diagram.png          # Round Trip Time diagram
    ├── walkie-talkie-kids.png   # Kid A ↔ Kid B
    ├── process-architecture.png # client.js ⇄ TCP 127.0.0.1:4000 ⇄ server.js
    ├── process-map.png          # Terminal 1/2 process map
    ├── server-listening.png     # server output
    ├── client-output.png        # client output (RTT 2–3 ms)
    ├── ps-output.png            # ps output
    ├── latency-output.png       # client output (RTT ≈ 200 ms)
    ├── port-check.png           # port free check
    └── chaos-output.png         # chaos.sh output
```

> 📝 **Note:** Source code (`server.js`, `client.js`, `chaos.sh`) এবং commands অক্ষরে অক্ষরে `raw content.docx` থেকে নেওয়া। "Code নোট", UDP starter, Exercise, Interview Q&A, Troubleshooting ও Mermaid diagram — শেখার সুবিধার জন্য যোগ করা (মূল lab-এ নেই)। Screenshot-এর PID/timing আপনার মেশিনে আলাদা হবে।
