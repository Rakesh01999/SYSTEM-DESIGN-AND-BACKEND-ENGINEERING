# 🌐 Module 2 — Networking in System Design

> **Course:** System Design and Backend Engineering with AWS
> **Module:** Introduction to System Design & Interview Strategy → Class 2 (≈ 1 hr 55 min live class)
> **Level / লেভেল:** Beginner → Intermediate
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়, উদাহরণসহ)
> **Source material / সোর্স:** live-class transcript (`raw content/script.txt`) · Excalidraw whiteboard + 7 screenshots · `materials.txt` · `2 - Networking in System Design - Copy.docx`
> **Use it as:** Course Notes · Developer Documentation · Networking Study Guide · Interview Handbook · Revision Material

> *"Networking না জানলে system কীভাবে একে অপরের সাথে কথা বলে বোঝা যায় না। বইয়ের মুখস্থ নয় — concept মনে রাখুন; তথ্য ভুলে গেলে খুঁজে নেওয়া যায়।"*
> — class takeaway

---

## 📑 Table of Contents / সূচিপত্র

1. [Executive Summary](#1-executive-summary)
2. [Module Overview](#2-module-overview)
3. [Learning Outcomes](#3-learning-outcomes)
4. [Networking Theory](#4-networking-theory)
5. [Client–Server Communication](#5-clientserver-communication)
6. [TCP/IP Concepts](#6-tcpip-concepts)
7. [Socket Programming](#7-socket-programming)
8. [Connection Lifecycle](#8-connection-lifecycle)
9. [Latency & RTT Analysis](#9-latency--rtt-analysis)
10. [Practical Labs](#10-practical-labs)
11. [Code Deep-Dive](#11-code-deep-dive)
12. [Step-by-Step Explanations](#12-step-by-step-explanations)
13. [Sequence Diagrams](#13-sequence-diagrams)
14. [Mermaid Diagrams (Architecture, State, Flow)](#14-mermaid-diagrams-architecture-state-flow)
15. [Hands-On Examples](#15-hands-on-examples)
16. [Terminal Command Breakdown](#16-terminal-command-breakdown)
17. [Common Errors & Fixes](#17-common-errors--fixes)
18. [Interview Questions (Beginner → Advanced)](#18-interview-questions-beginner--advanced)
19. [System Design Connections](#19-system-design-connections)
20. [Production Best Practices](#20-production-best-practices)
21. [Cheat Sheet](#21-cheat-sheet--এক-নজরে)
22. [Revision Notes](#22-revision-notes--দ্রুত-ঝালাই)
23. [Key Takeaways](#23-key-takeaways)
24. [Class Q&A Highlights](#24-class-qa-highlights)
25. [Corrections, Simplifications & Open Points](#25-corrections-simplifications--open-points)
26. [Additional Resources](#26-additional-resources)
27. [Folder Contents](#27-folder-contents)

---

## 1. Executive Summary

**English.**
A system is only as good as the way its parts talk to each other. This class gives the **big picture of networking** for system design: who is the *client* and who is the *server*, what actually happens in the fraction of a second between a click and a response, how data is wrapped in **7 OSI layers** and turned into **0s and 1s**, how **IP, port and MAC** addresses find the right device and the right application, why **TCP** is reliable and **UDP** is fast, and how **routers** stitch small networks into the internet. Everything is tied to three ideas that every distributed system must live with: **latency**, **partial failure** and **independence**.

**বাংলা।**
একটা system-এর অংশগুলো কীভাবে একে অপরের সাথে কথা বলে — এটাই networking। এই class-এ আমরা বড় ছবি দেখেছি: client-server কী, একটা click থেকে response পর্যন্ত ভেতরে কী কী ঘটে, ডেটা কীভাবে **৭ স্তরে (OSI)** মোড়ানো হয়ে **0/1** হয়ে যায়, **IP / Port / MAC** কীভাবে ঠিক device ও ঠিক application খুঁজে নেয়, কেন **TCP** নির্ভরযোগ্য আর **UDP** দ্রুত, এবং **router** কীভাবে ছোট network জুড়ে ইন্টারনেট বানায়। সব কিছু তিনটা ধারণার সাথে যুক্ত: **Latency, Partial Failure, Independence**।

### 🎯 The module in one picture

```
You click ► DNS ► TCP+TLS handshake ► Request ► [Server work] ► Response ► You see it
            │                          │             ▲
            └── all outside your control ┘             └── the ONLY part you control (your backend)

Data wrapping:  Application data → +TCP header (segment) → +IP header (packet) → +MAC (frame) → bits
```

| Question | Short answer |
|----------|--------------|
| Who is client / server? | Whoever **requests** / **responds** — relative terms |
| What do I control? | Only the **server-side work** (code, DB, design) |
| How does data find the app? | **IP** → device, **Port** → application, **MAC** → next hop |
| TCP or UDP? | **TCP** when data must arrive intact; **UDP** when speed > perfection |
| What can always go wrong? | Slow messages, vanished partners, no shared memory |

---

## 2. Module Overview

| Item | Detail |
|------|--------|
| **Format** | Live class (intro level, "networking is a huge theme — one class can't cover it"). TCP, UDP, IP, connections and ports are revisited in depth in labs |
| **Recap of last class** | Delivery Framework, requirement analysis (FR / NFR / scope) → [Module 1 notes](../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) |
| **Lab released** | Low-level client–server communication in Node.js (bytes, sockets) → [Lab: Hello, Distributed System](../Lab/Hello%2C%20Distributed%20System/README.md) |
| **Material** | Practical Networking — *Networking Fundamentals* playlist ([link](#26-additional-resources)) |
| **Next class** | How networks are built, MAC addresses and hop-by-hop delivery, router/network hierarchy |

### 🗺 Class timeline (from the transcript)

| Time | Topic |
|------|-------|
| 0:00 – 3:50 | Intro, lab announcement, recap |
| 3:50 – 8:55 | Client–server, request–response, ChatGPT/MCP example |
| 8:55 – 19:37 | What happens under the hood of one request (DNS, TCP+TLS, travel, server work); HTTPS in a café |
| 19:56 – 25:20 | REST = stateless, WebSocket; **Latency, Partial failure, Independence** |
| 25:49 – 54:00 | OSI model, DevTools demo, network cards, physical path, encapsulation / decapsulation |
| 54:00 – 1:12:52 | IP, Port, MAC, TCP vs UDP, Socket |
| 1:12:52 – 1:30:14 | Layer-by-layer encapsulation, devices, what happens inside the PC |
| 1:30:14 – 1:48:17 | Protocol match, chunking, MAC & hops, public/private IP, routers |
| 1:48:17 – 1:55:26 | Is networking a must?, lab/video policy, next class |

---

## 3. Learning Outcomes

After this module you can / এই module শেষে আপনি পারবেন:

- ✅ Explain **client–server** and **request–response**, including chains (mobile app → ChatGPT → Google MCP server) / client-server ব্যাখ্যা করতে
- ✅ List every step between a click and a response and say **which one you control** / কোন ধাপ আপনার নিয়ন্ত্রণে বলতে
- ✅ Explain **HTTPS/TLS** with the café example / HTTPS কেন দরকার বোঝাতে
- ✅ Draw the **OSI model**, and explain **encapsulation / decapsulation** / OSI আঁকতে ও encapsulation বোঝাতে
- ✅ Distinguish **IP vs Port vs MAC vs Socket** with an example / এই চারটার পার্থক্য উদাহরণসহ বলতে
- ✅ Compare **TCP vs UDP** and justify a choice / TCP বনাম UDP বেছে নিতে
- ✅ Explain **chunking, sequence numbers, segments, packets, frames** / chunk ও sequence number বোঝাতে
- ✅ Describe **public vs private IP**, routers and the network hierarchy / public-private IP ও router বোঝাতে
- ✅ Write a **TCP client/server** in Node.js and read its lifecycle events / Node.js-এ TCP socket লিখতে
- ✅ **Measure RTT** and break latency into phases / RTT মাপতে ও latency ভাগ করতে
- ✅ Connect networking to **system design** (LB, timeouts, keep-alive, partial failure) / system design-এর সাথে যুক্ত করতে
- ✅ Answer networking **interview questions** from beginner to advanced / interview-র প্রশ্নের উত্তর দিতে

---

## 4. Networking Theory

### 4.1 The big idea / মূল ধারণা

> **Network = কিছু device যারা নির্দিষ্ট নিয়ম (protocol) মেনে bits পাঠায়।**
> **Protocol = দুই পক্ষ যে নিয়মে কথা বলে।** (HTTP, TCP, IP, DNS, TLS…)

### 4.2 OSI model — 7 layers

![OSI Model](raw%20content/5.png)

| Layer | নাম | কাজ (সহজ কথায়) | Unit (PDU) | Protocol / উদাহরণ |
|:----:|------|------------------|:----------:|--------------------|
| **7** | **Application** | যা App সরাসরি ব্যবহার করে | Data | HTTP, DNS, WebSocket, JSON |
| 6 | Presentation | ডেটার format *(এখন গুরুত্বহীন)* | Data | encoding/encryption format |
| 5 | Session | session ব্যবস্থাপনা *(এখন গুরুত্বহীন)* | Data | |
| **4** | **Transport** | chunk করা, **port** বসানো, reliability | **Segment** | **TCP, UDP** |
| **3** | **Network** | source/destination **IP**, routing | **Packet** | IP |
| 2 | Data Link | **MAC address**, hop-to-hop | **Frame** | Ethernet, Wi-Fi |
| 1 | Physical | **0/1** → voltage / আলো / radio | **Bits** | তার, fiber, Wi-Fi |

> ⭐ **সবচেয়ে গুরুত্বপূর্ণ তিন layer: 7 (Application), 4 (Transport), 3 (Network)।**
> Layer **5, 6, 7 = "Application data"** — Session/Presentation নিয়ে এখন চিন্তা নেই।

**OSI vs TCP/IP model:**

| TCP/IP layer | OSI layer(s) | উদাহরণ |
|--------------|--------------|--------|
| Application | 7 + 6 + 5 | HTTP, DNS, TLS |
| Transport | 4 | TCP, UDP |
| Internet | 3 | IP |
| Link | 2 + 1 | Ethernet, Wi-Fi |

### 4.3 Encapsulation & Decapsulation

![Encapsulation](raw%20content/6.png)

| | দিক | মানে |
|---|-----|------|
| **Encapsulation** | ⬇ Layer 7 → 1 (পাঠানোর সময়) | প্রতি layer নিজের **header** যোগ করে; শেষে binary |
| **Decapsulation** | ⬆ Layer 1 → 7 (গ্রহণের সময়) | প্রতি layer নিজের header **খোলে**; শেষে app-readable data |

```
Layer 7/6/5 :  [ DATA ]                                           ← JSON request
Layer 4     :  [TCP hdr][ DATA ]                                  ← Segment  (src/dst port, sequence no.)
Layer 3     :  [IP hdr][TCP hdr][ DATA ]                          ← Packet   (src/dst IP)
Layer 2     :  [MAC hdr][IP hdr][TCP hdr][ DATA ][FCS]            ← Frame    (MAC, error check)
Layer 1     :  0101001010101…                                     ← Bits → signal
```
প্রতিটা request ও response-এ এটা অবিরাম ঘটে।

### 4.4 Which device reads how far? / কোন device কতটুকু খোলে

| Device | Layer | কী দেখে |
|--------|:-----:|---------|
| **Hub** | 1 | কিছু না — bits এগিয়ে দেয় |
| **Switch** | 2 | MAC address |
| **Router** | 3 | IP address |
| Firewall / L4 LB | 4 | IP + Port |
| L7 LB / proxy / server | 7 | HTTP path, header |

> একটা device **যতটুকু layer দরকার ততটুকুই** খোলে — router application data পড়ে না।
> 📝 ক্লাসে switch/hub-কে "L1" বলা হয়েছিল; পাঠ্যপুস্তকের মান **Hub = L1, Switch = L2, Router = L3** ([§25](#25-corrections-simplifications--open-points))।

### 4.5 Addresses — IP, Port, MAC, Socket

| | কী চিহ্নিত করে | উপমা (বাড়ি) | Layer | বদলায়? |
|---|----------------|--------------|:-----:|---------|
| **IP address** | network-এ **device** | বাড়ির ঠিকানা | 3 | হ্যাঁ (logical) |
| **Port** | device-এর ভেতরে **application** | নির্দিষ্ট দরজা/ঘর | 4 | হ্যাঁ (client-এর) |
| **MAC address** | **hop-to-hop** physical ঠিকানা | গেটের সিরিয়াল নম্বর | 2 | না (hardware) |
| **Socket** | **IP + Port** = connection-এর প্রান্ত | দরজা-সহ ঠিকানা | 4 | — |

**ক্লাসের উদাহরণ — একই PC, অনেক App:**

PC-র IP ধরুন `64.67.108.01` (whiteboard-এর উদাহরণ):

| Application | Port | পূর্ণ ঠিকানা |
|-------------|:----:|--------------|
| Chrome | 1200 | `64.67.108.01 : 1200` |
| WhatsApp | 5000 | `64.67.108.01 : 5000` |
| Brave | 2000 | `64.67.108.01 : 2000` |
| Zoom | 1201 | `64.67.108.01 : 1201` |

**Response কীভাবে ঠিক App-এ পৌঁছায়?**
1. Server-এর reply প্রথমে **home router**-এ আসে
2. Router **IP** দেখে ঠিক device-এ পাঠায় (বাসায় আরও phone/laptop আছে)
3. PC-তে **Port** দেখে ঠিক App-কে দেয়
4. Request-এ **source port** ছিল, তাই server ওই `IP:Port`-এই উত্তর দেয় → Chrome-এর ডেটা কখনো WhatsApp-এ যায় না

**Well-known ports:** `80` HTTP · `443` HTTPS · `53` DNS · `22` SSH · `5432` PostgreSQL · `3306` MySQL · `6379` Redis। *(এগুলো সুপরিচিত convention — client-এর port ভিন্ন, **ephemeral**।)*

### 4.6 DNS — নাম থেকে IP

- মানুষ `foodexpress.com` মনে রাখে; কম্পিউটার **IP** দিয়ে কথা বলে → **DNS** নাম → IP রূপান্তর করে।
- প্রথমবার ধীর (≈ 1–20 ms, ক্লাসের উদাহরণ); পরে **cache** (PC/resolver) → অনেক দ্রুত।
- DNS সাধারণত UDP port **53**-এ চলে।
- DNS lookup-ও Application layer (Layer 7)-এর কাজ।

### 4.7 HTTP, REST, WebSocket

| | বৈশিষ্ট্য |
|---|-----------|
| **HTTP** | request–response protocol (Layer 7), TCP-র ওপর চলে |
| **REST API** | **Stateless** — প্রতিটা request স্বাধীন (আগের request মনে রাখে না) |
| **Stateless-এর খরচ** | প্রতিটা request-এ নতুন connection/socket লাগতে পারে → expensive *(keep-alive/HTTP2 এটা কমায়)* |
| **WebSocket** | একবার connection → **দুই দিকে** (bidirectional) যোগাযোগ; chat/live app-এ |
| **gRPC / RPC** | internal service-to-service; binary, দ্রুত; browser native সাপোর্ট নেই |

### 4.8 HTTPS / TLS — কেন দরকার?

**Café উদাহরণ ☕:** আপনি Public Wi-Fi-তে Facebook-এ login করছেন। দোকানের সবাই **একই router**-এ। Hacker সস্তা interceptor device বা router access দিয়ে packet পড়তে পারে। Facebook server সিঙ্গাপুরে হলেও password আগে cafe router দিয়েই যায়।

| | HTTP | HTTPS (TLS) |
|---|------|-------------|
| ডেটা | Plain text — যে কেউ পড়তে পারে | **Encrypted (cipher)** |
| Browser | ⚠️ "Not secure" | 🔒 |
| Hacker যা পায় | সবকিছু | অর্থহীন cipher |

> 📝 **সূক্ষ্ম সংশোধন:** ক্লাসে "private key শুধু আপনার পক্ষ ও server-এর কাছে" বলা হয়েছিল। প্রযুক্তিগতভাবে: **server-এর private key server-এই থাকে**; TLS handshake-এ দুই পক্ষ একটা **session key** তৈরি করে (hacker-এর কাছে সেটা নেই) এবং পরে ডেটা সেই key দিয়ে encrypt হয়। মূল কথা এক: **মাঝের কোনো device ডেটা পড়তে পারে না**।

---

## 5. Client–Server Communication

### 5.1 Request–Response

![Client Server](raw%20content/2.png)

- **Client** = যে request পাঠায় (browser, mobile app, smart watch, IoT device যেমন fridge)
- **Server** = যে request process করে response দেয়

> 🔑 **Client ও Server আপেক্ষিক শব্দ।** যে request করছে সে-ই client; যে উত্তর দিচ্ছে সে-ই server।

### 5.2 ChatGPT-র ভেতরের চেইন

```mermaid
sequenceDiagram
    participant M as Mobile App (client)
    participant G as ChatGPT agent (server → client)
    participant S as Google MCP server (server)
    M->>G: ① "প্রশ্ন"
    Note over G: ChatGPT-র কাছে ডেটা নেই → ইন্টারনেটে খোঁজে
    G->>S: ② search request
    S-->>G: ③ result
    G-->>M: ④ উত্তর
```

| Hop | Client | Server |
|-----|--------|--------|
| ①–④ | Mobile App | ChatGPT |
| ②–③ | **ChatGPT** | Google MCP server |

একই machine এক জায়গায় server, অন্য জায়গায় client।

### 5.3 একটা request-এর ভেতরে কী ঘটে? (Food Express উদাহরণ)

User "কাবাব পাওয়া যায় এমন রেস্টুরেন্ট" চাইলো → app `foodexpress.com`-এ request পাঠালো। আমরা ভাবি *request → process → response*, কিন্তু ভেতরে:

| # | ধাপ | কী হয় | সময় (ক্লাসের whiteboard) | আপনার control? |
|:-:|-----|--------|--------------------------|:-------------:|
| ① | **DNS lookup** | `foodexpress.com` → IP (প্রথমবার ধীর, পরে cache) | ≈ 1–20 ms | ❌ |
| ② | **TCP + TLS handshake** | connection + encryption; **এক round trip, ডেটা পাঠানোর আগেই** | ≈ 20 ms | ❌ |
| ③ | **Request travels** | Phone → home router → ISP → hub/bridge → hundreds of devices → server | fiber-এ ≈ আলোর গতি (≈ 200,000 km/s) | ❌ |
| ④ | **Server does the work** | আপনার backend: code, DB, service call | ক্লাসের উদাহরণে ≈ 2 s | ✅ **একমাত্র এটাই** |
| ⑤ | **Response travels** | একই পথে ফেরত | | ❌ |

> 🎯 **শিক্ষা:** আপনি শুধু **④** নিয়ন্ত্রণ করেন। "Server" মানে আপনার **পুরো backend** (১০–১৫টা service: Order, Payment, Restaurant-data…)। ভুল column-এ index, খারাপ DB design — সবই এই ধাপে সময় বাড়ায়।

**Physical path (ক্লাসের whiteboard):**
```
Chrome → Home Router → ONU/Modem → (পোলের) Hub/Bridge → ISP-র Router
       → আরও অনেক Router/Device → Server
```

### 5.4 DevTools দিয়ে নিজে দেখুন

Chrome → Inspect → **Network** ট্যাব:
- প্রতিটা **HTTP request/response/header/JSON = Layer 7**।
- **Remote Address = `IP:443`** → IP = backend যে VM-এ আছে; Port = সেই VM-এর application। (App ভেতরে অন্য internal port ব্যবহার করতে পারে।)
- `GET` request-এ body থাকে না; **Preview** ট্যাবে server-এর JSON দেখা যায়।
- Request header → **browser** যোগ করে; Response header → **server** যোগ করে।
- **Timing** ট্যাবে phase দেখুন: *Queueing → DNS Lookup → Initial connection → SSL → Waiting (TTFB) → Content Download* — ঠিক §5.3-এর ধাপগুলো।

### 5.5 তিনটি মূল শব্দ

![Three key terms](raw%20content/4.png)

| শব্দ | মানে | উদাহরণ |
|------|------|--------|
| ⏱ **Latency** | request পাঠানো থেকে response পাওয়া পর্যন্ত মোট round-trip সময় | Food search-এ ২ সেকেন্ড = latency ২s |
| 💥 **Partial Failure** | পথের/system-এর **একটা অংশ fail**, বাকিটা ঠিক | request পাঠানোর সময় server down |
| 🧱 **Independence** | client–server-এর মধ্যে **shared memory নেই** | কেউ কারো DB/state জানে না; শুধু message |

এই তিনটাই একটা request/response-এর সফলতা নির্ধারণ করে। (Lab: [Hello, Distributed System](../Lab/Hello%2C%20Distributed%20System/README.md))

---

## 6. TCP/IP Concepts

### 6.1 TCP vs UDP

| | **TCP** | **UDP** |
|---|---------|---------|
| স্বভাব | **Reliable** — হারালে ধরে ও আবার পাঠায় | "Spray and pray" — পাঠিয়ে দেয়, যাচাই করে না |
| Connection | ✅ আগে handshake | ❌ connectionless |
| গতি | তুলনামূলক ধীর | **খুব দ্রুত** |
| ক্রম/Consistency | ✅ নিশ্চিত (sequence number) | ❌ |
| Chunking | ✅ ডেটা ছোট chunk-এ ভাগ, প্রতিটায় নম্বর | ❌ |
| কখন? | Transaction, text, order, payment, web, DB | Live streaming, voice call, DNS, gaming |
| IP header-এ protocol number | **6** | **17** |

**কেন voice call-এ UDP ঠিক?** একটা শব্দের টুকরো হারালে বোঝা যায় না। কিন্তু text-এর অক্ষর হারালে সাথে সাথে বোঝা যায়, আর transaction-এ হারালে **ভুল তথ্য**।

### ⚠️ Protocol match করতে হবে
- Server যে protocol চালায়, client-কেও **একই protocol**। Server UDP → client UDP।
- Server **ডিফল্টে TCP**; UDP আলাদা করে configure করতে হয়।

### 6.2 কেন TCP chunk করে? (সুই খোঁজা বনাম গুনে দেখা)

ডেটা ৩ টুকরো: `0, 1, 2`। Server `0` ও `1` পেলো, `2` পেলো না → সে **বুঝে গেল** ডেটা হারিয়েছে এবং আবার চায়। প্রতিটা TCP header-এ থাকে: source/destination port, **sequence number**, metadata।
UDP-তে এ তথ্য নেই — কী হারালো খোঁজা "**খড়ের গাদায় সুই খোঁজা**"।

### 🚂 ট্রেনের বগি উপমা (Sequence number কেন?)

Chunk গুলো আলাদা আলাদা রাস্তায় গিয়ে **উল্টো-পাল্টা ক্রমে** পৌঁছাতে পারে (`2` আগে, `1` পরে, `0` শেষে)।
উপমা: ট্রেনের বগি **ক, খ, গ, ঘ, ঙ** লেবেল করা — ডিপোতে এলোমেলোভাবে এলেও লেবেল দেখে জোড়া লাগানো যায়। **Sequence number = সেই লেবেল।** Server সব জোড়া লাগিয়ে আসল ডেটা ফেরত পায়।

> 🧪 নিজে দেখুন: [`stream-demo.js`](#112-stream-demojs--tcp-একটা-byte-stream) — TCP-তে "একটা write = একটা read" নয়।

### 6.3 3-way handshake ও connection বন্ধ

```
খোলা :  Client ──SYN──────► Server      "আমি কথা বলতে চাই"
         Client ◄─SYN-ACK─── Server      "ঠিক আছে, আমিও প্রস্তুত"
         Client ──ACK──────► Server      "নিশ্চিত"          ⇒ ESTABLISHED  (1 RTT)

বন্ধ  :  A ──FIN──► B     "আমার পাঠানো শেষ"
         A ◄──ACK── B
         A ◄──FIN── B     "আমারও শেষ"
         A ──ACK──► B     ⇒ CLOSED   (যে পক্ষ আগে বন্ধ করে সে কিছুক্ষণ TIME_WAIT-এ থাকে; Linux-এ সাধারণত ≈ 60 s)

জোরপূর্বক:  RST — হঠাৎ বিচ্ছিন্ন
```

| Signal / Error | মানে | কখন |
|----------------|------|-----|
| **SYN / SYN-ACK / ACK** | connection খোলা | `connect()` |
| **FIN** | ভদ্র বিদায় | `end()` / process ঠিকভাবে বন্ধ |
| **RST** | জোর করে বিচ্ছিন্ন | মৃত socket-এ লিখলে; কেউ শোনেনি এমন port-এ SYN গেলে |
| `ECONNREFUSED` | ওই port-এ কেউ শুনছে না | server চালু হয়নি |
| `ECONNRESET` | অপর পক্ষ RST পাঠিয়েছে | server crash / socket বন্ধ |
| `ETIMEDOUT` | কোনো সাড়া নেই | firewall / network সমস্যা |

> ⚠️ **Application ACK ≠ TCP ACK।** আপনার code-এর "ack" JSON আর OS-এর TCP ACK আলাদা জিনিস।

### 6.4 Segment → Packet → Frame

| Layer | কী যোগ হয় | Unit |
|:-----:|------------|------|
| 4 | বড় ডেটা **chunk** + **TCP header** (src/dst port, sequence) | **Segment** |
| 3 | প্রতিটা segment-এ **IP header** (src IP, dst IP) | **Packet** — প্রতিটা packet **স্বাধীন**, একে অপরের সাথে কথা বলে না |
| 2 | **MAC address** + অন্যান্য তথ্য (শেষে FCS) | **Frame** |
| 1 | সব **0/1** → signal | Bits |

> 📌 Ethernet-এ একটা frame-এর ডেটা সাধারণত ≈ **1,500 bytes (MTU)**; তাই TCP segment ≈ **1,460 bytes** (MSS)। এই সংখ্যা ক্লাসে বলা হয়নি — আমাদের অতিরিক্ত তথ্য।

### 6.5 Public IP vs Private IP

![Router and IP hierarchy](raw%20content/7.png)

| | Public IP | Private IP |
|---|-----------|------------|
| Unique কোথায়? | **সারা পৃথিবীতে** | শুধু **নিজের network-এর ভেতরে** |
| উদাহরণ | Google, Facebook server | বাসার Wi-Fi-তে `192.168.0.2` |
| ব্যবহার | Website deploy করলে hosting provider দেয় | বাসা/অফিসের device |
| Reserved ranges | — | `10.0.0.0/8` · `172.16.0.0/12` · `192.168.0.0/16` |
| Loopback | — | `127.0.0.1` ("আমি নিজে") |

**প্রতিবেশীর Router উপমা 🏠:** আপনার TP-Link router প্রতিটা device-কে `192.168.0.2, .3, .4 …` দেয়; পাশের বাসার router-ও একই করে। আপনার ও প্রতিবেশীর ফোনের IP **একই** হতে পারে — সমস্যা নেই, আলাদা network। কিন্তু প্রতিবেশীর ফোনে **সরাসরি** যেতে পারবেন না; যেতে হবে আপনার router → ISP → প্রতিবেশীর router।

### 6.6 Router-এর দুই IP ও forwarding

প্রতিটা Router-এর **দুই ধরনের IP**:
1. **ভেতরের (internal)** — নিজের তৈরি network-এর default IP (যেমন `192.168.0.1`)
2. **বাইরের** — বড় network (ISP) থেকে পাওয়া IP

ISP আপনার ভেতরের IP **জানে না, জানার দরকারও নেই** — সে আপনার router-কে একটা device হিসেবে দেখে।

> **Forwarding rule:** গন্তব্য IP **নিজের network-এ না থাকলে** packet পাঠিয়ে দাও **default router (gateway)-এ**। সে আরও বড় router-এ পাঠায়। → **ছোট network → বড় network → … → পুরো ইন্টারনেট** = hierarchy।

> **(অতিরিক্ত) NAT:** বাসার router সাধারণত **NAT** করে — ভেতরের private `IP:port` বাইরের public `IP:port`-এ অনুবাদ করে রাখে। এজন্যই অনেক device একটাই public IP ভাগ করতে পারে। (ক্লাসে নাম করে বলা হয়নি, তবে whiteboard-এর "router-এর দুই IP" এরই ফল।)

### 6.7 MAC যেভাবে hop-by-hop কাজ করে

| | **IP** | **MAC** |
|---|--------|---------|
| ধরন | Logical, end-to-end (চূড়ান্ত গন্তব্য) | Physical, **প্রতিটা hop-এ বদলায়** |
| কাজ | "শেষ পর্যন্ত কার কাছে?" | "পরের device কোনটা?" |

প্রতিটা hop-এ Data Link layer **পরের device-এর MAC** বসায়। পরের hop-এর MAC কীভাবে জানা যায়? এর পদ্ধতি আছে — (অতিরিক্ত: **ARP** — IP থেকে MAC খুঁজে নেওয়া) — যা **পরের class**-এ আসবে।

---

## 7. Socket Programming

> ⚠️ নিচের কোড **এই README-র অতিরিক্ত উদাহরণ** (ক্লাসের lab-এর নয়)। সব Node.js v24 / Windows-এ চালিয়ে output যাচাই করা।
> ক্লাসের lab: [Hello, Distributed System](../Lab/Hello%2C%20Distributed%20System/README.md)।

### 7.1 Socket কী?

**Socket = IP + Port দিয়ে তৈরি যোগাযোগের endpoint।** TCP-তে client–server-এর মধ্যে একটা **reliable connection**-এর দুই প্রান্ত।

| POSIX socket call | Node.js | কী করে |
|-------------------|---------|--------|
| `socket()` + `bind()` + `listen()` | `net.createServer().listen(port, host)` | port-এ শোনা শুরু |
| `accept()` | server callback `(socket) => …` | নতুন connection গ্রহণ |
| `connect()` | `net.createConnection({host, port})` | handshake করে connect |
| `send()` / `recv()` | `socket.write()` / `'data'` event | ডেটা পাঠানো / পাওয়া |
| `shutdown(SHUT_WR)` | `socket.end()` | **FIN** — "আমার পাঠানো শেষ" |
| `close()` | `socket.destroy()` | সম্পূর্ণ বন্ধ |

### 7.2 দুই ধরনের socket

| | Listening socket | Connection socket |
|---|------------------|-------------------|
| কে বানায় | `server.listen()` | প্রতিটা `accept` / `connect` |
| কাজ | নতুন connection-এর অপেক্ষা | একটা client-এর সাথে ডেটা বিনিময় |
| সংখ্যা | ১টা per port | প্রতি client-এ ১টা |
| চেনার উপায় | `(server IP, port)` | **৪-tuple:** `(src IP, src port, dst IP, dst port)` |

একই server port-এ হাজারটা client connect করতে পারে, কারণ ৪-tuple-এর **client অংশ** আলাদা।

### 7.3 Message framing — TCP byte stream

**TCP message-এর সীমা (boundary) জানে না।** একসাথে পাঠানো দুই message এক `data` event-এ আসতে পারে; একটা বড় message ভেঙে অনেক event-এ আসতে পারে। তাই **delimiter** (যেমন `\n`) বা **length prefix** দিয়ে সীমা নিজে বানাতে হয় এবং `buffer`-এ জমিয়ে লাইন কাটতে হয়।

### 7.4 চালান — তিনটি demo

```bash
node tcp-demo.js                  # echo + RTT + lifecycle   (§11.1)
DELAY_MS=200 node tcp-demo.js     # ২০০ ms delay সহ          (PowerShell: $env:DELAY_MS=200; node tcp-demo.js)
node stream-demo.js               # TCP = byte stream         (§11.2)
node ports-demo.js                # port conflict + ephemeral (§11.3)
node phases-demo.js               # DNS / TCP / first-byte    (§11.4)
```

---

## 8. Connection Lifecycle

### 8.1 TCP state machine (সরল)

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

### 8.2 Node.js event ক্রম (client socket)

```
createConnection → 'lookup' → 'connect' → ('data' …) → [peer FIN] 'end' → 'close'
                                                  └──→ [error]    'error' → 'close'
                                          └──→ [idle too long] 'timeout' (আপনি destroy না করলে বন্ধ হয় না)
```

| Event | কখন | কী করবেন |
|-------|-----|----------|
| `lookup` | DNS শেষ | (ঐচ্ছিক) সময় মাপুন |
| `connect` | handshake শেষ | ডেটা পাঠানো শুরু |
| `data` | বাইট এলো | buffer-এ জমান, frame কাটুন |
| `end` | অপর পক্ষ FIN পাঠিয়েছে | আপনিও `end()` / cleanup |
| `close` | socket পুরো বন্ধ | resource ছাড়ুন |
| `error` | `ECONNREFUSED`, `ECONNRESET`… | **সবসময় handler রাখুন**; না থাকলে process crash |
| `timeout` | idle সময় পার | `destroy()` করুন |

### 8.3 একটা connection-এর পুরো জীবন

| ধাপ | ঘটনা | Network খরচ |
|-----|------|-------------|
| 1 | DNS lookup | cache থাকলে ≈ 0 |
| 2 | TCP 3-way handshake | **1 RTT** |
| 3 | TLS handshake (HTTPS) | **1 RTT** (TLS 1.3); TLS 1.2-এ 2 RTT |
| 4 | Request → Response (বার বার) | প্রতিটা **1 RTT** + server work |
| 5 | idle / keep-alive | connection খোলা থাকে (পুনর্ব্যবহার) |
| 6 | FIN/ACK বা RST | বন্ধ |

### 8.4 Failure বিন্দুগুলো

```mermaid
flowchart TD
    A[Client] -->|DNS fails| X1["❌ ENOTFOUND"]
    A -->|no listener on port| X2["❌ ECONNREFUSED"]
    A -->|packet drop / firewall| X3["❌ ETIMEDOUT"]
    A -->|server dies mid-request| X4["❌ FIN → 'end'  or  RST → ECONNRESET"]
    A -->|all OK| OK["✅ response"]
```

> **Partial failure:** server `SIGKILL` হলে OS তার socket বন্ধ করে (FIN পাঠায়); client তখনো চলছে। Client **আগে থেকে জানে না** — জানে পরেরবার কথা বলতে গেলে (সাড়া নেই / `end` / `ECONNRESET`)।

---

## 9. Latency & RTT Analysis

### 9.1 সংজ্ঞা

```
RTT       = (client → server) + (server → client)          [শুধু network]
Latency   = RTT + server processing + queueing             [পুরো request]
Throughput= প্রতি সেকেন্ডে কত request সামলায়              [Latency থেকে আলাদা]
```

### 9.2 নতুন connection-এর RTT গণনা

| ধাপ | RTT |
|-----|:---:|
| TCP handshake | 1 |
| TLS 1.3 handshake | 1 *(TLS 1.2 = 2)* |
| HTTP request → response | 1 |
| **মোট (নতুন connection)** | **3** *(TLS 1.2: 4)* |
| **Keep-alive connection পুনর্ব্যবহার** | **1** |

**উদাহরণ:** RTT = 50 ms হলে নতুন connection-এ প্রথম byte আসতে **≥ 150 ms** (server work ছাড়াই)। Keep-alive হলে ≥ 50 ms। এজন্য **connection pooling / keep-alive / HTTP-2** এত গুরুত্বপূর্ণ।

### 9.3 পদার্থবিজ্ঞান: দূরত্বই সর্বনিম্ন latency ঠিক করে

আলো optical fiber-এ ≈ **200,000 km/s** (ক্লাসের whiteboard-এ লেখা)। তাই:

```
দূরত্ব 10,000 km  →  এক-পথ ≥ 10,000 / 200,000 = 50 ms  →  RTT ≥ 100 ms   (বাস্তবে রুট লম্বা, তাই আরও বেশি)
```
**মানে:** user সার্ভার থেকে অনেক দূরে হলে কোনো code-optimization এই সীমা পার করতে পারে না। সমাধান: **user-এর কাছে সার্ভার/CDN edge**, region বাছাই, keep-alive।

### 9.4 ক্লাসের মাপ (whiteboard)

| ধাপ | সময় |
|-----|------|
| DNS lookup | ≈ 1–20 ms |
| TCP + TLS handshake | ≈ 20 ms |
| Travel | fiber ≈ 200,000 km/s |
| **Server work** | ক্লাসের উদাহরণ: 2 s ← **"big difference"** |

> বাকি সব ধাপ ms-এর হিসাবে; **আপনার code-ই পুরো request-এর সবচেয়ে বড় অংশ হতে পারে।**

### 9.5 আমার মাপা সংখ্যা (loopback, Windows, Node v24)

**(ক) Echo RTT (`tcp-demo.js`):**

| পরীক্ষা | RTT (ms) |
|---------|----------|
| delay নেই | `0.92, 0.21, 0.18` |
| `DELAY_MS=200` | `204.1, 201.5, 202.0` |

→ Loopback-এ নেটওয়ার্ক প্রায় বিনা খরচে (< 1 ms); যোগ করা delay সরাসরি RTT-তে ≈ 200 ms হিসেবে দেখা যায়।

**(খ) Phase breakdown (`phases-demo.js`, server work = 50 ms):**

```text
   6.1 ms  DNS lookup done (localhost -> 127.0.0.1)
   8.9 ms  TCP connected (3-way handshake done)
  63.6 ms  first byte received  (server work was 50 ms)
  64.5 ms  closed
```
→ DNS ≈ 6 ms (প্রথম lookup), TCP ≈ 3 ms, **অপেক্ষা ≈ 55 ms** (50 ms server work + timer slack)।

### 9.6 আসল শিক্ষা: মাপার যন্ত্র যাচাই করুন

আমার প্রথম `tcp-demo.js`-এ delay ছাড়াও Windows-এ RTT আসছিল **≈ 15 ms** — প্রথমে ভেবেছিলাম network। আসলে server কোডে `setTimeout(fn, 0)` ছিল, আর Windows-এ তার প্রকৃত দেরি ≈ 15 ms:

```text
setTimeout(fn, 0) actual delay (ms): 0.1, 15.1, 15.9, 15.6, 14.9, 15.3, 15.2, 16.0
```
Timer বাদ দেওয়ার পর RTT নেমে এলো **< 1 ms**-এ। 👉 **Benchmark-এ নিজের instrument-ও ভুল করতে পারে।** (Lab 2-এর Linux VM-এ ≈ 1–3 ms এসেছিল — পরিবেশভেদে আলাদা।)

### 9.7 Latency কমানোর উপায়

| কৌশল | কোন ধাপ কমায় |
|------|----------------|
| DNS cache / দীর্ঘ TTL | ① |
| **Keep-alive / connection pool / HTTP-2** | ② (handshake বারবার নয়) |
| TLS 1.3, session resumption | ② |
| **CDN / edge / কাছের region** | ③ (দূরত্ব) |
| Cache (Redis/in-memory), DB index, কম hop | ④ |
| ছোট payload, compression | ③⑤ |
| Async কাজ (queue) hot path-এর বাইরে | ④ |

---

## 10. Practical Labs

### 10.1 ক্লাসের lab — Hello, Distributed System

- **কী:** দুইটা Node.js program (`server.js`, `client.js`) এক **TCP** channel-এ কথা বলে; low-level (byte level)-এ client–server দেখা।
- **কেন:** Flask/Express-এর মতো high-level API-র নিচে আসলে কী ঘটে সেটার ধারণা; **latency (RTT), partial failure (`SIGKILL`), independence (আলাদা PID/memory)** নিজের চোখে দেখা।
- **বাস্তবে এই driver লিখতে হবে না** — উদ্দেশ্য "under the hood" বোঝা। *কিছু বুঝবেন, কিছু বুঝবেন না — চিন্তা নেই।*
- 📘 **পূর্ণ walkthrough:** [Lab: Hello, Distributed System](../Lab/Hello%2C%20Distributed%20System/README.md)

### 10.2 এই README-র অতিরিক্ত hands-on lab (৫টি)

| Lab | Script | কী শিখবেন | সময় |
|-----|--------|-----------|------|
| **A** | `tcp-demo.js` | handshake, framing, RTT, FIN, lifecycle events | 10 মি. |
| **B** | `stream-demo.js` | TCP byte stream: merge ও split | 10 মি. |
| **C** | `ports-demo.js` | port ownership, `EADDRINUSE`, ephemeral port | 10 মি. |
| **D** | `phases-demo.js` | DNS → TCP → first byte | 10 মি. |
| **E** | Browser DevTools | Layer 7, IP:443, Timing ট্যাব | 10 মি. |

### 10.3 Lab tasks

1. **(A)** `DELAY_MS` পাল্টে RTT-র সাথে মিলিয়ে দেখুন: 0 → 50 → 200 → 1000।
2. **(A)** server-এর `server.close()` সরিয়ে দিন; process কেন বন্ধ হয় না বুঝুন।
3. **(B)** বড় write-এর আকার 500,000 → 5,000,000 করুন; `data event` সংখ্যা কেমন বদলায়?
4. **(B)** receiver-এ `\n`-framing যোগ করে প্রতিটা সম্পূর্ণ লাইন আলাদা ছাপান।
5. **(C)** `server B`-কে অন্য port-এ চালান — এখন সফল?
6. **(C)** client ৫টা করুন; ephemeral port-গুলোর ক্রম লক্ষ করুন।
7. **(D)** `localhost`-এর বদলে `127.0.0.1` দিন — `lookup` event কি আর আসে? কেন?
8. **(E)** আপনার প্রিয় site-এর Network ট্যাবে প্রথম request-এর Timing দেখে §5.3-এর ধাপে ভাগ করুন; কোনটা সবচেয়ে বড়?

---

## 11. Code Deep-Dive

### 11.1 `tcp-demo.js` — echo server + RTT-মাপা client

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
      const reply = () => sock.write(`echo:${line}\n`);
      if (DELAY_MS > 0) setTimeout(reply, DELAY_MS); // simulated delay
      else reply();                                  // no timer: setTimeout(0) can cost ~15 ms on Windows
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

| Code | কী করে (What) | কেন (Why) |
|------|---------------|-----------|
| `net.createServer(cb)` | TCP server; নতুন connection এলে `cb(socket)` | per-client connection socket |
| `server.listen(PORT, "127.0.0.1")` | port-এ শোনা, শুধু loopback | নিজের machine থেকেই access — নিরাপদ |
| `net.createConnection({host, port})` | client socket + handshake | সফল হলে `'connect'` |
| `buf += chunk` + `indexOf("\n")` | **framing** | TCP byte stream; boundary নিজে বানাতে হয় |
| `process.hrtime.bigint()` | উচ্চ-নির্ভুল monotonic ঘড়ি | RTT মাপতে; `Date.now()`-এর চেয়ে ভালো |
| `if (DELAY_MS > 0) setTimeout… else reply()` | delay থাকলেই timer | timer নিজেই ≈ 15 ms যোগ করতে পারে ([§9.6](#96-আসল-শিক্ষা-মাপার-যন্ত্র-যাচাই-করুন)) |
| `client.setTimeout(3000, …)` | idle timeout | partner হারিয়ে গেলে অনন্ত অপেক্ষা এড়ায় |
| `client.end()` | **FIN** পাঠায় | "আমার পাঠানো শেষ" (half-close) |
| `'end'` / `'close'` / `'error'` | lifecycle event | `end` = অপর পক্ষের FIN; `close` = সম্পূর্ণ বন্ধ |
| `server.close()` in `'close'` | server বন্ধ | নাহলে process চলতেই থাকবে |

**Expected output:**
```text
[server] connection from 127.0.0.1:58550
[client] connected 127.0.0.1:58550 -> 127.0.0.1:4100
[client] echo:msg-1  RTT=0.92ms
[client] echo:msg-2  RTT=0.21ms
[client] echo:msg-3  RTT=0.18ms
[server] client sent FIN (end)
[server] socket closed
[client] server sent FIN
[client] closed. RTTs: [0.9, 0.2, 0.2] ms
```
`DELAY_MS=200`-এ: `RTTs: [204.1, 201.5, 202.0] ms`। কেউ শোনে না এমন port-এ: `client error: ECONNREFUSED`।
*(port নম্বর ও সংখ্যাগুলো আপনার মেশিনে আলাদা হবে।)*

### 11.2 `stream-demo.js` — TCP একটা byte stream

```js
"use strict";
// TCP is a byte STREAM: message boundaries are not preserved, big writes are split, small writes may merge.
const net = require("node:net");
const PORT = 4201;

const server = net.createServer((sock) => {
  // 1) three tiny writes back-to-back
  sock.write("AAA\n");
  sock.write("BBB\n");
  sock.write("CCC\n");
  // 2) one big write (500,000 bytes) a little later
  setTimeout(() => {
    sock.write("X".repeat(500_000));
    sock.end();
  }, 200);
});

server.listen(PORT, "127.0.0.1", () => {
  const client = net.createConnection({ port: PORT, host: "127.0.0.1" });
  let events = 0, total = 0;
  client.on("data", (chunk) => {
    events++;
    total += chunk.length;
    if (events <= 3) console.log(`data event #${events}: ${chunk.length} bytes`);
  });
  client.on("end", () => {
    console.log(`... total: ${events} data events, ${total} bytes (sent 12 + 500000 = 500012 in 4 write() calls)`);
    server.close();
  });
});
```

**Output (আসল run):**
```text
data event #1: 12 bytes
data event #2: 65536 bytes
data event #3: 65536 bytes
... total: 9 data events, 500012 bytes (sent 12 + 500000 = 500012 in 4 write() calls)
```

**ব্যাখ্যা:**
- সার্ভার **৩টা আলাদা** `write()` করেছে (`AAA\n`, `BBB\n`, `CCC\n`), কিন্তু client **এক** `data` event-এ ১২ byte পেয়েছে → ছোট write **মিশে (coalesce)** যেতে পারে।
- **একটা** 500,000-byte `write()` client-এ **৮টা** event-এ এসেছে (মোট ৯ event) — আকার ৬৫,৫৩৬ byte-এর টুকরো। এই কাটা-ভাগ **OS ও Node-এর read buffer** ঠিক করে, আপনার `write()` কল নয়। (নিচে নেটওয়ার্ক-স্তরে TCP আলাদা ≈ 1,460-byte segment ব্যবহার করে — application সেটা দেখে না, শুধু একটা ধারাবাহিক stream পায়।)
- **শিক্ষা:** *"একটা write = একটা read"* ভাবা ভুল। → **framing + buffer** (`\n`, length prefix)।

### 11.3 `ports-demo.js` — port ownership ও ephemeral port

```js
"use strict";
// Ports: a listening port can be owned by ONE process; clients get a different ephemeral port per connection.
const net = require("node:net");
const PORT = 4202;

const a = net.createServer((s) => s.end()).listen(PORT, "127.0.0.1", () => {
  console.log(`server A listening on 127.0.0.1:${PORT}`);

  // second server on the same port -> must fail
  const b = net.createServer();
  b.on("error", (e) => console.log(`server B on the same port -> ${e.code}`));
  b.listen(PORT, "127.0.0.1");

  // three client connections -> three different local (ephemeral) ports
  let done = 0;
  for (let i = 1; i <= 3; i++) {
    const c = net.createConnection({ port: PORT, host: "127.0.0.1" }, () => {
      console.log(`client ${i}: ${c.localAddress}:${c.localPort} -> ${c.remoteAddress}:${c.remotePort}`);
    });
    c.on("close", () => { if (++done === 3) a.close(); });
  }
});
```

**Output (আসল run):**
```text
server A listening on 127.0.0.1:4202
server B on the same port -> EADDRINUSE
client 1: 127.0.0.1:54848 -> 127.0.0.1:4202
client 2: 127.0.0.1:54849 -> 127.0.0.1:4202
client 3: 127.0.0.1:54850 -> 127.0.0.1:4202
```

**ব্যাখ্যা:**
- একটা `IP:port` শুধু **একটা process** দখল করতে পারে → দ্বিতীয়জন পায় **`EADDRINUSE`** (ক্লাসের "দুই app একই port-এ চালালে দ্বিতীয়টা fail")।
- **Client-এর port আপনি ঠিক করেননি** — OS **ephemeral range** থেকে ফাঁকা port দিয়েছে (`54848`, `54849`, `54850`)। এজন্যই Chrome fixed port ধরে না (ধরলে আপনার local app-এর সাথে সংঘর্ষ হতো)।
- Server-এর ঠিকানা একই (`:4202`), কিন্তু প্রতিটা client-এর **৪-tuple আলাদা** → ৩টা আলাদা connection।

### 11.4 `phases-demo.js` — সময় কোথায় যায়

```js
"use strict";
// Where does the time go? DNS lookup -> TCP connect -> (server work) -> first byte.
const net = require("node:net");
const PORT = 4203, SERVER_WORK_MS = 50;

const server = net.createServer((sock) => {
  sock.once("data", () => setTimeout(() => { sock.write("HTTP/1.1 302 Found\r\n\r\n"); sock.end(); }, SERVER_WORK_MS));
});
server.listen(PORT, "127.0.0.1", () => {
  const t0 = process.hrtime.bigint();
  const ms = () => (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1);
  const sock = net.createConnection({ host: "localhost", port: PORT, family: 4 });
  sock.on("lookup", () => console.log(`${ms().padStart(6)} ms  DNS lookup done (localhost -> 127.0.0.1)`));
  sock.on("connect", () => { console.log(`${ms().padStart(6)} ms  TCP connected (3-way handshake done)`); sock.write("GET / HTTP/1.1\r\n\r\n"); });
  sock.once("data", () => { console.log(`${ms().padStart(6)} ms  first byte received  (server work was ${SERVER_WORK_MS} ms)`); });
  sock.on("close", () => { console.log(`${ms().padStart(6)} ms  closed`); server.close(); });
});
```

| Code | কেন |
|------|-----|
| `host: "localhost"` | নাম দিলে DNS/resolver ধাপ আসে → `'lookup'` event |
| `family: 4` | IPv4 নির্দিষ্ট (সার্ভার `127.0.0.1`-এ শুনছে) |
| `sock.on("lookup")` / `"connect"` / first `"data"` | তিনটা phase-এর timestamp |
| `setTimeout(…, SERVER_WORK_MS)` | "④ server work" নকল |

Output: [§9.5 (খ)](#95-আমার-মাপা-সংখ্যা-loopback-windows-node-v24)।

---

## 12. Step-by-Step Explanations

### 12.1 আপনার PC থেকে server পর্যন্ত — ক্লাসের পুরো যাত্রা

| # | ধাপ | ব্যাখ্যা |
|:-:|-----|----------|
| 1 | Chrome `backend.example.com`-এ request বানায় | Layer 7 data (HTTP + JSON) |
| 2 | DNS lookup | নাম → IP (cache থাকলে দ্রুত) |
| 3 | OS TCP connection খোলে | 3-way handshake; client-এর ephemeral port বরাদ্দ |
| 4 | TLS handshake | encryption setup (HTTPS হলে) |
| 5 | Data **chunk** হয়, **TCP header** (port + sequence) বসে | Layer 4 → **segments** |
| 6 | প্রতিটা segment-এ **IP header** (src/dst IP) | Layer 3 → **packets** |
| 7 | **MAC** বসে (পরের hop = home router) | Layer 2 → **frames** |
| 8 | সব **0/1** → voltage/আলো/radio | Layer 1 → NIC → router |
| 9 | Home router → ONU/modem → pole hub → ISP router → … → server | প্রতি device যতটুকু layer দরকার ততটুকু খোলে |
| 10 | Server-এ **decapsulation** ⬆ | frame → packet → segment → data |
| 11 | Server **chunk জোড়া লাগায়** (sequence দেখে) | আসল request ফিরে পায় |
| 12 | Server work, response বানায় | **আপনার code** |
| 13 | Response একই প্রক্রিয়ায় ফেরে | `dst port` = Chrome-এর port → ঠিক app-এ |

### 12.2 PC-র ভেতরে কোথায় কী হয়?

| Layer | কে সামলায় | কোথায় |
|:-----:|-----------|--------|
| 7 / 6 / 5 | **Application** | **RAM** (App-এর ডেটা memory-তে) |
| 4 (ও 3) | **OS / Kernel** | RAM + **CPU** — ডেটা কাটে, TCP/IP header বসায় |
| 2 / 1 | **NIC (Network Card)** | **Hardware** — RAM থেকে ডেটা তোলে, MAC দেখে, bits → signal |

- **Layer 3–7 = Software** (RAM, CPU, OS); **Layer 1–2 = Hardware** (NIC)।
- NIC-তে ডেটা যাওয়ার পর **OS-এর আর নিয়ন্ত্রণ থাকে না**।
- PC-তে **একাধিক NIC** (Ethernet + Wi-Fi) থাকলে **প্রতিটার আলাদা IP**; IP আসলে NIC-কে দেওয়া হয়, PC-কে নয়।

### 12.3 Router কীভাবে সিদ্ধান্ত নেয় (§6.6-র ধাপ)

1. Packet এলো; destination IP দেখো।
2. **নিজের network-এ আছে?** → সরাসরি সেই device-এ (MAC দিয়ে) পাঠাও।
3. **নেই?** → default router (gateway)-এ পাঠাও।
4. সেই router একই কাজ করে → বড় network → … → গন্তব্য network।

### 12.4 VPN চালু করলে call কাটে কেন?

মাঝপথে VPN চালু হলে IP/route বদলে যেতে পারে। Return packet-এ আগের **`IP + Port` identity না মিললে** ডেটা ঠিক জায়গায় পৌঁছায় না → connection মৃত। (ক্লাসের Q&A)

---

## 13. Sequence Diagrams

### 13.1 পুরো request (নতুন connection)

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant D as DNS
    participant L as Load Balancer :443
    participant A as App Server
    B->>D: DNS lookup foodexpress.com
    D-->>B: IP
    B->>L: TCP SYN
    L-->>B: SYN-ACK
    B->>L: ACK (ESTABLISHED · 1 RTT)
    B->>L: TLS handshake (1 RTT, TLS 1.3)
    L-->>B: certificate, keys
    B->>L: GET /restaurants?cuisine=kabab (encrypted)
    L->>A: forward (HTTP)
    A->>A: server work (query DB, build JSON)
    A-->>L: 200 OK + JSON
    L-->>B: 200 OK (encrypted)
```

### 13.2 Encapsulation → wire → Decapsulation

```mermaid
sequenceDiagram
    participant App as App (PC)
    participant TCP as L4 Transport
    participant IP as L3 Network
    participant DL as L2 Data Link
    participant PHY as L1 NIC/Wire
    participant R as Router
    participant SRV as Server stack (⬆ decapsulation)
    App->>TCP: DATA
    TCP->>IP: +TCP hdr (ports, seq) → segment
    IP->>DL: +IP hdr (src/dst IP) → packet
    DL->>PHY: +MAC (+FCS) → frame
    PHY->>R: 0101… (signal)
    R->>SRV: … hops … (each reads only needed layers)
    SRV->>SRV: frame → packet → segment → DATA
```

### 13.3 TCP chunking, loss ও retransmission

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: chunk 0
    C->>S: chunk 1
    C--xS: chunk 2 (lost)
    Note over S: দেখে 2 আসেনি
    S-->>C: ACK 2 (আমি 2 চাই)
    C->>S: chunk 2 (retransmit)
    S->>S: 0,1,2 জোড়া → আসল ডেটা
```

### 13.4 Connection বন্ধ (ভদ্র) বনাম Partial failure

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    rect rgb(230,245,230)
    Note over C,S: ✅ ভদ্র বন্ধ
    C->>S: FIN
    S-->>C: ACK
    S->>C: FIN
    C-->>S: ACK
    end
    rect rgb(250,230,230)
    Note over C,S: 💥 server SIGKILL
    C->>S: request
    S--xC: (process নেই) → OS: FIN / RST
    C->>C: 'end' বা 'error ECONNRESET'
    end
```

### 13.5 Public vs Private IP — প্রতিবেশীর ফোনে যাওয়ার পথ

```mermaid
sequenceDiagram
    participant P1 as আপনার ফোন 192.168.0.2
    participant R1 as আপনার router (192.168.0.1 / public-side IP)
    participant ISP as ISP router
    participant R2 as প্রতিবেশীর router
    participant P2 as প্রতিবেশীর ফোন 192.168.0.2
    P1->>R1: dst IP নিজের network-এ নেই → gateway-তে
    R1->>ISP: বড় network-এ forward
    ISP->>R2: ঠিক network খুঁজে forward
    R2->>P2: নিজের network-এ → MAC দিয়ে
```

---

## 14. Mermaid Diagrams (Architecture, State, Flow)

### 14.1 Network hierarchy

```mermaid
flowchart TD
    Internet(("🌍 Internet")) --- ISP["ISP router<br/>(public IP)"]
    ISP --- R1["Router 1 (home A)<br/>public-side IP + 192.168.0.1"]
    ISP --- R2["Router 2 (home B)<br/>public-side IP + 192.168.0.1"]
    R1 --- A1["PC 192.168.0.2"]
    R1 --- A2["Phone 192.168.0.3"]
    R1 --- A3["Laptop 192.168.0.4"]
    R2 --- B1["PC 192.168.0.2"]
    R2 --- B2["Phone 192.168.0.3"]
```

### 14.2 Layer cake ও কে কোনটা সামলায়

```mermaid
flowchart LR
    subgraph PC["আপনার PC"]
      direction TB
      L7["L7 Application ← Chrome/WhatsApp/Zoom (RAM)"]
      L4["L4 Transport ← OS kernel (TCP/UDP, ports)"]
      L3["L3 Network ← OS kernel (IP)"]
      L2["L2 Data Link ← NIC (MAC)"]
      L1["L1 Physical ← NIC → wire/air"]
      L7 --> L4 --> L3 --> L2 --> L1
    end
    L1 --> RTR["Router (L3)"] --> NET(("Internet")) --> SRV["Server"]
```

### 14.3 TCP বনাম UDP কোনটা বেছে নেব?

```mermaid
flowchart TD
    Q{"ডেটা হারালে চলবে?"}
    Q -- "না — payment, order, text, API" --> TCP["✅ TCP"]
    Q -- "হ্যাঁ — কিছু loss মানা যায়" --> Q2{"গতি/real-time বেশি জরুরি?"}
    Q2 -- হ্যাঁ --> UDP["✅ UDP<br/>(video, voice, gaming, DNS)"]
    Q2 -- না --> TCP
```

### 14.4 Request-এ সময় কোথায় যায়

```mermaid
flowchart LR
    A["① DNS<br/>1–20 ms"] --> B["② TCP+TLS<br/>1–2 RTT"] --> C["③ Request travel<br/>½ RTT"] --> D["④ Server work<br/>✅ আপনার code"] --> E["⑤ Response travel<br/>½ RTT"]
    style D fill:#d6f5d6,stroke:#2a7
```

### 14.5 সিদ্ধান্ত: connection কীভাবে বন্ধ হলো?

```mermaid
flowchart TD
    S["Server-side বন্ধ"] --> Q{"Client কী করছিল?"}
    Q -- "idle" --> F["FIN আসে → 'end' → 'line closed' (exit 0)"]
    Q -- "লিখছিল" --> R["RST আসে → 'error' ECONNRESET (exit 1)"]
    Q -- "কিছুই আসে না" --> T["timeout → destroy()"]
```

---

## 15. Hands-On Examples

### 15.1 Example 1 — Echo + RTT
```bash
node tcp-demo.js
DELAY_MS=200 node tcp-demo.js
```
**লক্ষ করুন:** (১) `connected … -> …:4100` — client-এর **ephemeral port** আলাদা; (২) FIN-এর `end`/`close` ক্রম; (৩) delay দিলে RTT ≈ ২০০ ms।

### 15.2 Example 2 — Byte stream
```bash
node stream-demo.js
```
**লক্ষ করুন:** ৪টা `write()` → ৯টা `data` event (প্রথমটা তিনটা write মিশিয়ে ১২ byte)।

### 15.3 Example 3 — Port দ্বন্দ্ব
```bash
node ports-demo.js
```
**লক্ষ করুন:** `EADDRINUSE` ও ৩টা আলাদা client port।

### 15.4 Example 4 — Phase breakdown
```bash
node phases-demo.js
```
**লক্ষ করুন:** DNS < TCP < "অপেক্ষা"; অপেক্ষাটাই সবচেয়ে বড় — আপনার server-work।

### 15.5 Example 5 — Chrome DevTools (কোড ছাড়া)
1. কোনো site খুলুন → `F12` → **Network** → page reload।
2. প্রথম document request-এ ক্লিক → **Headers**: `Remote Address` (`IP:443`), `Request Method`, `Status Code`।
3. **Timing**: Queueing, DNS Lookup, Initial connection, SSL, Waiting (TTFB), Content Download — §5.3-এর ধাপের সাথে মেলান।
4. **Preview/Response**: Layer 7 data (HTML/JSON)।
5. একই site আবার reload করুন — **DNS Lookup / Initial connection / SSL** সময় কমে গেল? (cache + keep-alive)

### 15.6 Example 6 — নিজের IP ও connection দেখুন
```bash
# Linux/macOS
ip addr            # বা: ifconfig
ss -tan            # সব TCP connection ও state

# Windows (PowerShell/cmd)
ipconfig /all
netstat -ano       # সব connection + PID
```
> আপনার private IP (যেমন `192.168.x.x`), default gateway ও (অন্য কোনো সাইটে দেখা) public IP তুলনা করুন — NAT ধারণা পরিষ্কার হবে। *(নিজের IP/MAC কোথাও প্রকাশ করবেন না।)*

---

## 16. Terminal Command Breakdown

| Command | কী করে | বিস্তারিত |
|---------|--------|-----------|
| `node file.js` | script চালায় | `Ctrl+C` = SIGINT |
| `DELAY_MS=200 node tcp-demo.js` | env variable সহ চালায় | PowerShell: `$env:DELAY_MS=200; node tcp-demo.js` |
| `ping host` | ICMP echo → **RTT** দেখায় | `ping -c 4 host` (Linux/macOS), `ping -n 4 host` (Windows) |
| `traceroute host` / `tracert host` | packet-এর পথের প্রতিটা **hop** ও সময় | router hierarchy চোখে দেখা |
| `nslookup host` / `dig host` | **DNS** lookup | নাম → IP; `dig +short host` |
| `curl -v URL` | request/response **header সহ** verbose | TLS handshake ও `Remote Address` দেখা যায় |
| `curl -I URL` | শুধু response header (`HEAD`) | status, `Location`, `Server` |
| `curl -w "%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\n" -o /dev/null -s URL` | **phase-wise সময়** (DNS / TCP / TLS / TTFB / total) | §9-এর ধাপগুলো সংখ্যায় |
| `ss -tan` / `netstat -an` | TCP connection ও state | `LISTEN`, `ESTABLISHED`, `TIME_WAIT` |
| `ss -tlnp` / `netstat -ano` | কে কোন port-এ **শুনছে** | `EADDRINUSE` তদন্ত |
| `ip addr` / `ipconfig /all` | NIC, IP, MAC, gateway | একাধিক NIC = একাধিক IP |
| `arp -a` | IP ↔ MAC টেবিল (ARP cache) | hop-to-hop MAC |
| `nc -zv host port` | port খোলা কিনা | `ECONNREFUSED` বনাম timeout |
| `nc -l 4000` | একটা সহজ TCP server | টার্মিনালে socket পরীক্ষা |
| `openssl s_client -connect host:443` | TLS handshake ও certificate দেখা | HTTPS তদন্ত |
| `tcpdump` / Wireshark | packet-স্তরে দেখা | SYN, ACK, sequence number *(উন্নত)* |

> **Windows:** PowerShell-এ `curl` আসলে `Invoke-WebRequest` — `curl.exe` ব্যবহার করুন। `traceroute` = `tracert`; `ss` নেই — `netstat` ব্যবহার করুন।
> ⚠️ এই টেবিলের command-গুলো ব্যাখ্যা — আমরা এখানে সবগুলোর output চালাইনি; শুধু §7/§11-এর Node demo চালিয়ে যাচাই করা।

---

## 17. Common Errors & Fixes

| # | Error / Symptom | কারণ | সমাধান |
|---|-----------------|------|--------|
| 1 | `EADDRINUSE` | port অন্য process ধরে আছে | অন্য port; `ss -tlnp` / `netstat -ano` দিয়ে কে ধরেছে খুঁজুন; পুরনো process বন্ধ |
| 2 | `ECONNREFUSED` | ওই `IP:port`-এ কেউ শুনছে না | server চালু আছে? port/host মিলছে? |
| 3 | `ECONNRESET` | অপর পক্ষ RST পাঠিয়েছে (crash/বন্ধ socket-এ লেখা) | retry (backoff সহ); server লগ দেখুন |
| 4 | `ETIMEDOUT` | সাড়া নেই (firewall/network) | security group/firewall; route; timeout বাড়ান/কমান |
| 5 | `ENOTFOUND` | DNS নাম resolve হচ্ছে না | নাম বানান; `nslookup`; DNS সেটিং |
| 6 | Node process crash: `Unhandled 'error' event` | `socket.on('error')` নেই | **সবসময়** error handler রাখুন |
| 7 | Process শেষই হয় না | server/socket/timer খোলা | `server.close()`, `socket.destroy()`, timer clear |
| 8 | ডেটা কাটা/মেশা পাচ্ছেন | framing নেই (TCP = stream) | `\n`/length-prefix + buffer |
| 9 | Server UDP, client TCP (বা উল্টো) | protocol mismatch | দুই পক্ষে একই protocol |
| 10 | RTT অস্বাভাবিক ≈ 15 ms (Windows) | `setTimeout(0)` ≈ 15 ms | timer বাদ/`setImmediate`; Linux/WSL-এ মাপুন |
| 11 | Localhost চলে কিন্তু অন্য machine থেকে না | server `127.0.0.1`-এ bind | `0.0.0.0`-এ bind (সতর্কতার সাথে) + firewall |
| 12 | `Access-Control`/mixed-content ব্লক | HTTPS পেজ থেকে HTTP call | API-ও HTTPS করুন |
| 13 | HTTPS error: certificate | মেয়াদোত্তীর্ণ/ভুল নাম | সার্টিফিকেট নবায়ন; hostname মিলান |
| 14 | VPN চালুর পর connection কাটে | IP/route বদল → `IP+port` identity মেলে না | connection আবার খুলুন; reconnect logic |
| 15 | PowerShell-এ `curl -d` ভাঙে | `curl` = alias | `curl.exe` বা Git Bash |
| 16 | "Connection reset" হাজার হাজার request-এ | ephemeral port / `TIME_WAIT` ভরে গেছে | keep-alive / connection pool |

### 🧯 Debug checklist (নিচ থেকে উপরে)

```
1. Physical/Link : NIC চালু? Wi-Fi/তার ঠিক?                     (ip addr / ipconfig)
2. Network (IP)  : IP পাচ্ছি? gateway-তে পৌঁছাই?                  (ping gateway; traceroute)
3. DNS           : নাম → IP হচ্ছে?                              (nslookup / dig)
4. Transport     : port-এ connect হচ্ছে?                         (nc -zv host port)
5. TLS           : handshake/certificate ঠিক?                    (openssl s_client / curl -v)
6. Application   : status code/body কী?                          (curl -i / DevTools)
```

---

## 18. Interview Questions (Beginner → Advanced)

### 🟢 Beginner

**Q1. Client ও Server কী?**
**A:** যে request পাঠায় সে client; যে processing করে response দেয় সে server। এটা আপেক্ষিক — ChatGPT একই সময়ে mobile app-এর server এবং Google MCP server-এর client।

**Q2. একটা browser request-এ কী কী ঘটে?**
**A:** DNS lookup → TCP handshake → TLS handshake → request পাঠানো → server processing → response ফেরা। এর মধ্যে developer শুধু server-side নিয়ন্ত্রণ করে।

**Q3. Latency ও RTT কী?**
**A:** Latency = network-এ message যেতে বা পুরো request-এ যে delay। RTT = request পাঠানো থেকে response ফেরা পর্যন্ত মোট সময় (client → server → client)।

**Q4. IP, Port, MAC-এর পার্থক্য?**
**A:** IP = network-এ device; Port = device-এর ভেতরে application; MAC = hop-to-hop physical hardware ঠিকানা।

**Q5. Socket কী?**
**A:** IP + Port দিয়ে তৈরি যোগাযোগের endpoint; TCP-তে client–server-এর মধ্যে reliable connection-এর প্রান্ত।

**Q6. TCP vs UDP?**
**A:** TCP: connection-oriented, reliable, ordered, ধীর। UDP: connectionless, delivery নিশ্চিত নয়, দ্রুত। Payment/order → TCP; live video/voice → UDP।

**Q7. OSI model কেন?**
**A:** ডেটা ইন্টারনেটে যাওয়ার আগে যে ধাপগুলো (৭ layer) পেরোয় তার ধারণা-নকশা। ইন্টারনেটে শুধু 0/1 যায়; OSI সেই binary হওয়ার আগের সব ধাপ বোঝায়।

**Q8. HTTP vs HTTPS?**
**A:** HTTPS = HTTP + TLS encryption। মাঝের কেউ (router, hacker) ডেটা পড়তে পারে না।

**Q9. Public vs Private IP?**
**A:** Public = সারা বিশ্বে unique; Private = শুধু নিজের network-এ unique (`192.168.x.x`, `10.x.x.x`)। দুই বাসার ফোনের private IP একই হতে পারে।

### 🟡 Intermediate

**Q10. Encapsulation ও Decapsulation কী?**
**A:** পাঠানোর সময় L7→L1 প্রতি layer header যোগ করে (data → segment → packet → frame → bits)। গ্রহণের সময় L1→L7 header খোলে।

**Q11. TCP কেন chunk করে এবং sequence number কেন?**
**A:** Loss শনাক্ত ও ক্রম ঠিক রাখতে। Chunk উল্টো ক্রমে পৌঁছালেও sequence number দেখে জোড়া লাগে (ট্রেনের বগির লেবেল)। হারানো chunk আবার চাওয়া হয়।

**Q12. 3-way handshake বলুন এবং latency-তে প্রভাব?**
**A:** SYN → SYN-ACK → ACK = 1 RTT। TLS 1.3 আরও 1 RTT; তারপর request-response 1 RTT → নতুন connection ≈ 3 RTT। তাই keep-alive/pooling/HTTP-2।

**Q13. FIN vs RST?**
**A:** FIN = ভদ্র বন্ধ (`end`)। RST = জোর করে বিচ্ছিন্ন (`ECONNRESET`), যেমন মৃত socket-এ লিখলে বা কেউ শোনেনি এমন port-এ SYN গেলে।

**Q14. কেন Chrome নিজের port ঠিক করে না?**
**A:** Client port OS ephemeral range থেকে ফাঁকা একটা দেয়। Fixed port নিলে অন্য app-এর সাথে সংঘর্ষ হতো; আর একই server-এ একাধিক connection খোলাও যেত না।

**Q15. TCP-তে একটা write মানেই কি একটা read?**
**A:** না। TCP byte stream; ছোট write মিশতে পারে, বড় write ভাঙতে পারে। তাই framing (delimiter/length prefix) ও buffer দরকার। (আমরা `stream-demo.js`-এ ৪ write → ৯ read দেখেছি।)

**Q16. Router ও Switch/Hub-এর পার্থক্য?**
**A:** Hub: L1, সব port-এ bits ছড়ায়। Switch: L2, MAC দেখে ঠিক port-এ পাঠায়। Router: L3, IP দেখে নেটওয়ার্ক থেকে নেটওয়ার্কে পাঠায়।

**Q17. Router-এর দুই IP কেন?**
**A:** একটা নিজের তৈরি network-এর (ভেতরের, যেমন `192.168.0.1`), আরেকটা বড় network (ISP) থেকে পাওয়া। ISP ভেতরের IP জানে না; সে router-কে একটা device দেখে। (সাধারণত NAT-ও থাকে।)

**Q18. REST কেন stateless এবং এর খরচ?**
**A:** প্রতিটা request স্বাধীন, তাই server-এ session state লাগে না (scale সহজ)। খরচ: প্রতিবার context/auth পাঠাতে হয়, নতুন connection লাগতে পারে — তাই keep-alive/HTTP-2; real-time-এ WebSocket।

### 🔴 Advanced

**Q19. `p99` latency কেন average-এর চেয়ে ভালো মাপ?**
**A:** Average ধীর request-দের লুকায় (৯টা 10 ms + ১টা 500 ms → average 59 ms)। p99 বলে ৯৯% request কত সময়ে শেষ — ধীর user-দের অভিজ্ঞতা দেখায়।

**Q20. TCP congestion control ও flow control কী?**
**A:** Flow control = receiver যত নিতে পারে sender তত পাঠায় (receive window)। Congestion control = network-এ ভিড় অনুমান করে sending rate কমায়/বাড়ায় (slow start, AIMD)। (ক্লাসে আসেনি — উন্নত প্রশ্ন।)

**Q21. Head-of-line blocking কী? HTTP/2 vs HTTP/3?**
**A:** TCP ক্রম বজায় রাখে, তাই একটা packet হারালে পরের ডেটা অপেক্ষা করে। HTTP/2 এক TCP-তে multiplex করে কিন্তু TCP-স্তরের blocking থাকে; HTTP/3 (QUIC, UDP-র ওপর) stream আলাদা রাখে।

**Q22. `TIME_WAIT` কী এবং high-traffic সার্ভারে কেন সমস্যা?**
**A:** যে পক্ষ আগে connection বন্ধ করে সে কিছুক্ষণ (Linux-এ ≈ 60 s) `TIME_WAIT`-এ থাকে। প্রতি request-এ নতুন connection খুললে অসংখ্য `TIME_WAIT` ও ephemeral port ক্ষয়। সমাধান: keep-alive, connection pool।

**Q23. Server crash করলে client কীভাবে জানে? Half-open connection কী?**
**A:** Process মরলে OS FIN/RST পাঠায়। কিন্তু machine/network হঠাৎ উধাও হলে (power loss, cable) কিছুই আসে না — client-এ সংযোগ "খোলা" দেখায় (half-open)। তাই **timeout, heartbeat/keepalive, health check** দরকার।

**Q24. কীভাবে একই port-এ হাজার client সামলায়?**
**A:** Listening socket একটা; প্রতিটা `accept` একটা নতুন connection socket (৪-tuple আলাদা)। Server event loop/epoll দিয়ে অনেক connection একসাথে সামলায় (C10K সমস্যা)।

**Q25. NAT কীভাবে কাজ করে এবং তার সীমাবদ্ধতা?**
**A:** Router ভেতরের `private IP:port` কে বাইরের `public IP:port`-এ ম্যাপ করে টেবিলে রাখে; ফেরত packet-এ উল্টো ম্যাপ। সীমা: বাইরে থেকে সরাসরি ভেতরের device-এ connect করা যায় না (port forwarding লাগে), peer-to-peer কঠিন।

### 🏗️ System Design Interview Perspective

**Q26. "Design a chat app" — networking দৃষ্টিকোণ থেকে কী বলবেন?**
**A:** দীর্ঘস্থায়ী দ্বিমুখী যোগাযোগ → **WebSocket** (TCP-র ওপর)। Connection-heavy তাই stateful gateway layer + connection → server ম্যাপিং; reconnect/heartbeat; message ক্রম/delivery guarantee (ack, sequence); partial failure-এ queue/persist; voice/video হলে UDP/WebRTC।

**Q27. Load balancer L4 না L7?**
**A:** L4: দ্রুত, শুধু IP+port, যেকোনো TCP/UDP। L7: HTTP path/header দেখে routing, TLS termination, sticky session, header rewrite — কিন্তু বেশি CPU। Web API সাধারণত L7; ultra-low-latency/non-HTTP হলে L4।

**Q28. একটা API-র p99 latency বেশি। কীভাবে তদন্ত করবেন?**
**A:** Phase ভাগ করুন (DNS / connect / TLS / TTFB / download) — `curl -w` বা DevTools Timing। TTFB বড় হলে server-side (DB, downstream)। Connect/TLS বড় হলে keep-alive/pooling/CDN। Tail হলে queueing, GC, noisy neighbor, retry storm।

**Q29. Microservice-এ partial failure কীভাবে সামলাবেন?**
**A:** প্রতি call-এ **timeout**; **retry with backoff + jitter** (শুধু idempotent); **circuit breaker**; **bulkhead**; fallback/degraded mode; health check ও LB-তে auto-eject; idempotency key; observability (trace, p99, error rate)।

**Q30. Delivery Framework-এ networking কোথায় আসে?**
**A:** Requirements-এ latency/availability NFR (সংখ্যাসহ); API design-এ REST/gRPC/WebSocket বাছাই; High-level design-এ LB, CDN, cache, DNS; Deep dive-এ timeouts, retries, connection pooling, TLS termination, partial failure।

---

## 19. System Design Connections

### 19.1 Networking → Delivery Framework (Module 1)

| Framework ধাপ | Networking-এর ছাপ |
|---------------|-------------------|
| **Requirements (NFR)** | Latency (p99), Availability, Scalability — **সংখ্যা** সহ |
| **Entities** | Client, Server, Gateway, Load Balancer, DB |
| **API design** | REST (user-facing), gRPC (internal), WebSocket (real-time) |
| **High-level design** | Client → DNS → CDN → LB → App → Cache/DB; প্রতিটা তীর = network call |
| **Deep dive** | timeout, retry, keep-alive, TLS termination, replication, partial failure |

### 19.2 কোন ধারণা কোন design সিদ্ধান্তে

| Networking ধারণা | System design সিদ্ধান্ত |
|-------------------|-------------------------|
| DNS caching/TTL | GeoDNS, failover, কম lookup |
| TCP+TLS handshake খরচ | keep-alive, HTTP/2, connection pool, TLS termination LB-তে |
| RTT ও দূরত্ব | CDN, multi-region, edge |
| TCP বনাম UDP | payment/API → TCP; stream/voice/game → UDP |
| Port & socket | LB listener (443), health-check port, internal port |
| Public/Private IP, NAT | VPC, subnet, public/private subnet, NAT gateway, security group |
| Router/forwarding | VPC route table, internet gateway |
| Stateless REST | horizontal scaling, যেকোনো server যেকোনো request |
| WebSocket | sticky routing, connection registry, pub/sub |
| Partial failure | health checks, circuit breaker, retries, graceful degradation |
| Independence (no shared memory) | stateless services + shared DB/cache; message passing |
| FIN/RST/timeouts | graceful shutdown, connection draining, idle timeout |

### 19.3 AWS-এর সাথে যোগ (course: *…with AWS*)

| Networking ধারণা | AWS-এ |
|-------------------|-------|
| Private network | **VPC**, subnets (public/private) |
| Router | route tables, **Internet Gateway**, **NAT Gateway** |
| Firewall (L4) | **Security Groups**, NACL |
| L7 LB | **ALB**; L4 LB → **NLB** |
| DNS | **Route 53** |
| CDN | **CloudFront** |
| TLS certificates | **ACM** |

> *"AWS-এ deploy করতে গিয়ে subnet ও component connect করতে networking লাগে"* — ক্লাসের কথা।

### 19.4 Evolution — একটা সাধারণ web system কীভাবে বড় হয়

```mermaid
flowchart LR
    V1["v1: Client → Server → DB"] --> V2["+ Load Balancer<br/>(TLS termination, health check)"]
    V2 --> V3["+ Cache + CDN<br/>(latency কমে)"]
    V3 --> V4["+ Replicas / multi-AZ<br/>(availability, durability)"]
    V4 --> V5["+ Multi-region + GeoDNS<br/>(দূরত্বের latency)"]
```

---

## 20. Production Best Practices

| # | Practice | কেন |
|:-:|----------|-----|
| 1 | **প্রতিটা network call-এ timeout** (connect, read, total) | partner মরলে অনন্ত অপেক্ষা নয় |
| 2 | **`error` handler সবার আগে** বসান | না থাকলে process crash |
| 3 | **Retry with exponential backoff + jitter**, সীমিত বার, শুধু idempotent | retry storm এড়াতে |
| 4 | **Idempotency key** | retry নিরাপদ |
| 5 | **Keep-alive / connection pooling / HTTP-2** | handshake ও `TIME_WAIT`/port ক্ষয় এড়ায় |
| 6 | **Message framing** (length-prefix বা delimiter) | TCP = stream |
| 7 | **TLS everywhere** (TLS 1.2+ / 1.3), সার্টিফিকেট স্বয়ংক্রিয় নবায়ন | নিরাপত্তা |
| 8 | **Health checks + LB-তে auto-eject** | মৃত instance থেকে ট্র্যাফিক সরানো |
| 9 | **Graceful shutdown / connection draining** | deploy-তে request হারায় না |
| 10 | **Minimal exposure:** শুধু দরকারি interface/port-এ bind; security group/firewall least-privilege | আক্রমণ-পৃষ্ঠ কমে |
| 11 | **Heartbeat/TCP keepalive** দীর্ঘ connection-এ | half-open ধরা |
| 12 | **Observability:** latency **p50/p95/p99**, error rate, connection count, retransmits | সমস্যা ধরা |
| 13 | **Latency budget** — প্রতি hop-এর বাজেট | NFR পূরণ |
| 14 | **CDN/edge/কাছের region** | দূরত্বের physics |
| 15 | **DNS TTL সচেতনভাবে** | failover গতি বনাম lookup খরচ |
| 16 | **Protocol match যাচাই** (TCP/UDP, HTTP version) | mismatch bug |
| 17 | **`localhost` ≠ production:** নকল delay/packet loss দিয়ে পরীক্ষা (`tc netem`, chaos) | বাস্তবসম্মত ফল |
| 18 | **Measurement যাচাই:** নিজের benchmark instrument ঠিক আছে কিনা দেখুন (§9.6) | ভুল সিদ্ধান্ত এড়ায় |

---

## 21. Cheat Sheet / এক নজরে

```
CLIENT ↔ SERVER   requester = client · responder = server (relative)

REQUEST STEPS     DNS → TCP (1 RTT) → TLS1.3 (1 RTT) → HTTP (1 RTT) → server work → response
                  new conn ≈ 3 RTT · keep-alive ≈ 1 RTT · only "server work" is yours

3 TERMS           Latency (RTT) · Partial Failure · Independence (no shared memory)

OSI (⭐ 7 · 4 · 3)   7 App (HTTP,DNS) | 6 Pres | 5 Sess | 4 Transport (TCP/UDP) | 3 Network (IP) | 2 Data link (MAC) | 1 Physical
  Data → Segment(+TCP hdr: ports, seq) → Packet(+IP hdr) → Frame(+MAC) → Bits
  ⬇ Encapsulation (send)     ⬆ Decapsulation (receive)

ADDRESSES         IP = device · Port = application · MAC = next hop · Socket = IP+Port · 4-tuple = connection
                  Public IP = world-unique · Private IP = network-unique (10/8, 172.16/12, 192.168/16) · 127.0.0.1 = self
DEVICES           Hub L1 · Switch L2 · Router L3 (each reads only what it needs)

TCP               reliable · ordered · chunks + sequence no. · handshake SYN→SYN-ACK→ACK · protocol no. 6
UDP               fast · no guarantee · no chunking · protocol no. 17
CLOSE             FIN = polite (end) · RST = abort (ECONNRESET) · TIME_WAIT on the closer
ERRORS            EADDRINUSE (port taken) · ECONNREFUSED (nobody listens) · ECONNRESET · ETIMEDOUT · ENOTFOUND

TCP = BYTE STREAM  write ≠ read → frame with "\n" or length prefix + buffer

ROUTER            2 IPs (internal + ISP-given) · dst not local → default gateway → bigger router → … (hierarchy)

HTTPS             TLS: mid-path devices can't read data (session key) · cafe/hacker example
REST              stateless · WebSocket = persistent bidirectional · RPC = internal, fast

LATENCY           fiber ≈ 200,000 km/s · 10,000 km ⇒ RTT ≥ 100 ms · p99 ≠ average

NODE.JS           net.createServer().listen · net.createConnection · write/end/destroy
                  events: lookup · connect · data · end · close · error · timeout

PROD              timeouts · error handlers · retry+backoff+jitter · idempotency · keep-alive/pool
                  TLS · health checks · graceful shutdown · observe p99 · CDN/edge · chaos test
```

---

## 22. Revision Notes / দ্রুত ঝালাই

### 🧠 ৫ মিনিটের revision

1. **Client/Server** আপেক্ষিক — requester ও responder।
2. Request-এ ধাপ: **DNS → TCP → TLS → request → server work → response**; আপনার control শুধু server work।
3. **তিন শব্দ:** Latency, Partial Failure, Independence।
4. **OSI ৭ layer**; জরুরি **7, 4, 3**; encapsulation ⬇, decapsulation ⬆।
5. **IP = device, Port = app, MAC = hop**; IP+Port = socket।
6. **TCP** reliable+ধীর, **UDP** দ্রুত+loss; client–server **protocol মিলতে হবে**।
7. **Chunk + sequence number** → loss ধরা ও ক্রম ঠিক করা (ট্রেনের বগি)।
8. **Segment / Packet / Frame / Bits**।
9. **Public vs Private IP**; router-এর **দুই IP**; ঠিকানা নিজের network-এ না থাকলে **gateway-তে**।
10. **TCP = byte stream** → framing।
11. **নতুন connection ≈ 3 RTT**; keep-alive বাঁচায়; দূরত্ব physics।
12. Port conflict → **EADDRINUSE**; client port = OS-এর দেওয়া ephemeral।

### ❓ Self-test

- [ ] বই বন্ধ করে ৭ layer ও প্রতিটার unit লিখতে পারি?
- [ ] 3-way handshake আঁকতে ও RTT গুনতে পারি?
- [ ] IP / Port / MAC-এর পার্থক্য উদাহরণসহ বলতে পারি?
- [ ] কেন Chrome fixed port নেয় না — ব্যাখ্যা করতে পারি?
- [ ] TCP কেন chunk করে, sequence number কী কাজে লাগে?
- [ ] FIN বনাম RST বলতে পারি?
- [ ] "একটা write = একটা read নয়" উদাহরণসহ বোঝাতে পারি?
- [ ] public/private IP ও router-এর দুই IP ব্যাখ্যা করতে পারি?
- [ ] Request-এর কোন ধাপ আমার নিয়ন্ত্রণে — বলতে পারি?
- [ ] 10,000 km দূরত্বের সর্বনিম্ন RTT হিসাব করতে পারি?

### 🔑 Mnemonics

- **Layers (উপর → নিচ):** **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing → Application, Presentation, Session, Transport, Network, Data link, Physical।
- **Handshake = "S-S-A":** **S**YN, **S**YN-ACK, **A**CK।
- **Address = "I-P-M":** **I**P (device), **P**ort (app), **M**AC (hop)।
- **3 terms = "L-P-I":** **L**atency, **P**artial failure, **I**ndependence।
- **Encap ⬇ / Decap ⬆:** পাঠানো = নিচে মোড়ানো, গ্রহণ = উপরে খোলা।

---

## 23. Key Takeaways

1. 🌐 **Networking না জানলে distributed system বোঝা যায় না** — concept মনে রাখুন, তথ্য খুঁজে নিন।
2. 🎯 Request-এর ভেতরের সব ধাপে আপনার control নেই — **শুধু server work আপনার**।
3. ⏱ **Latency অনিবার্য**; নতুন connection ≈ 3 RTT; দূরত্ব physics-এর সীমা।
4. 💥 **Partial failure স্বাভাবিক** — অপর পক্ষ বিনা নোটিসে উধাও হতে পারে; timeout ও error handler বাধ্যতামূলক।
5. 🧱 **Independence** — কেউ কারো memory দেখে না; শুধু message।
6. 🧅 **OSI = ধাপে ধাপে মোড়ানো**; প্রতিটা device যতটুকু দরকার ততটুকু খোলে।
7. 🏠 **IP = ঠিকানা, Port = দরজা, MAC = পরের ধাপ**।
8. ⚖️ **TCP = নির্ভরযোগ্য, UDP = দ্রুত** — ডেটার ধরন দেখে বাছুন।
9. 🌊 **TCP = byte stream** — framing নিজে করতে হয়।
10. 🔌 Port **একজনই** দখল করে (`EADDRINUSE`); client port OS দেয়।
11. 🌍 **ছোট network → বড় network → ইন্টারনেট**; router ঠিক network-এ এগিয়ে দেয়।
12. 🔒 **HTTPS** মাঝের device-এর চোখ থেকে ডেটা বাঁচায়।
13. 📏 **মাপার যন্ত্রও ভুল করে** — benchmark-এ নিজের instrument যাচাই করুন।
14. 🧪 **Lab-ই মূল জ্ঞান** (৮০–৯০%), class ও video সহায়ক।

---

## 24. Class Q&A Highlights

| প্রশ্ন | সংক্ষিপ্ত উত্তর |
|--------|-----------------|
| REST stateful না stateless? | **Stateless** — প্রতিটা request স্বাধীন |
| Router/Hub-এ কি সব OSI layer থাকে? | না — শুধু যতটুকু লাগে (Hub: L1, Router: L3) |
| Chrome কি নিজে port ঠিক করে? | না — range থেকে ফাঁকা port নেয়; দখল করা port release না হওয়া পর্যন্ত অন্য কেউ পায় না |
| IP কি PC-র নাকি NIC-র? | **NIC-র**; দুই card = দুই IP |
| Server UDP চালালে client কী চালাবে? | **UDP** — দুই পক্ষ একই protocol |
| Server ডিফল্টে কী? | **TCP**; UDP আলাদা configure |
| ডেটা chunk করা হয় কেন? | loss ধরতে ও ক্রম ঠিক রাখতে |
| Public vs Private IP? | Public = বিশ্বে unique; Private = নিজের network-এ unique |
| Router কীভাবে জানে কোন device request করেছিল? | **MAC address** (hop-by-hop) — বিস্তারিত পরের class-এ |
| VPN চালালে call কাটে কেন? | IP/port বদলে `IP+Port` identity মেলে না |
| System design-এ Networking কি must? | **হ্যাঁ** — deploy (AWS subnet) ও component connect করতে; বইয়ের মুখস্থ নয়, practical concept |
| Layer-এর নাম ভুলে গেলে? | খুঁজে নিন — কিন্তু layer **কী কাজ করে** মনে রাখুন |
| Lab কি জরুরি? | হ্যাঁ — মূল জ্ঞান; class/video সহায়ক; AI সাহায্য নিন |

---

## 25. Corrections, Simplifications & Open Points

| # | বিষয় | ক্লাসে যা বলা হয়েছিল | এই README-তে যা করা হয়েছে |
|:-:|-------|------------------------|-----------------------------|
| 1 | **Hub / Switch layer** | switch/hub-কে "normally L1" | পাঠ্যপুস্তকের মান: **Hub L1, Switch L2, Router L3**। ক্লাসের Homework ছিল এগুলো নিজে খুঁজে দেখা |
| 2 | **TLS private key** | "private key শুধু আপনার পক্ষ ও server-এর কাছে" | **Server-এর private key server-এই** থাকে; দুই পক্ষ handshake-এ **session key** তৈরি করে ([§4.8](#48-https--tls--কেন-দরকার)) |
| 3 | **Protocol number** | "6 হয়তো TCP, 17 UDP" (অনিশ্চিত) | নিশ্চিত: **TCP = 6, UDP = 17** |
| 4 | **Frame / Bits নাম** | মুখে বলা হয়নি; whiteboard-এ FCS ও binary দেখানো | নাম যোগ করা |
| 5 | **IP উদাহরণ** | ট্রান্সক্রিপ্টে সংখ্যা অস্পষ্ট (`174.54.67.108.01` ইত্যাদি) | whiteboard-এর পরিষ্কার উদাহরণ ব্যবহার (`64.67.108.01`, ports 1200/5000/2000)। বাস্তবে IPv4-এ ৪টা অংশ থাকে — এগুলো **উদাহরণ** |
| 6 | **ISP/router IP সংখ্যা** | ট্রান্সক্রিপ্টে অস্পষ্ট | ধারণা রাখা, সংখ্যা নয়; ছবিতে (`7.png`) উদাহরণ আছে |
| 7 | **Latency সংখ্যা** (20 ms ইত্যাদি) | উদাহরণ/ধারণা হিসেবে | whiteboard-এর মান; বাস্তবে পরিবেশভেদে আলাদা |
| 8 | **Missing audio** | Layer 4–6-এর ব্যাখ্যা ট্রান্সক্রিপ্টে নষ্ট | পরের অংশের (encapsulation walk-through) ব্যাখ্যা থেকে পূর্ণ করা |
| 9 | **অতিরিক্ত বিষয়** | — | NAT, ARP, MSS/MTU, TIME_WAIT, flow/congestion control, HTTP/3, AWS ম্যাপিং, §9.6 timer পরীক্ষা — **এগুলো ক্লাসে ছিল না** (README-র শিক্ষামূলক সংযোজন) |
| 10 | **Folder নাম** | — | পিতা-folder এখন `1 Introduction to System Design & Interview Strategy` (rename হয়েছে) |

> 📝 **ট্রান্সক্রিপ্ট auto-generated** — কিছু শব্দ/সংখ্যা অস্পষ্ট ছিল; প্রসঙ্গ দেখে অর্থ পুনর্গঠন করা হয়েছে। সন্দেহ হলে recorded video-র সাথে মিলিয়ে নিন।
> ✅ **যাচাই:** §7, §9, §11-এর সব Node কোড Node v24 / Windows-এ চালানো হয়েছে এবং output আসল। §16-এর command-ব্যাখ্যা চালানো হয়নি।

---

## 26. Additional Resources

| Resource | নোট |
|----------|-----|
| **Practical Networking — *Networking Fundamentals*** (YouTube playlist, ক্লাসে সুপারিশকৃত) | <https://www.youtube.com/watch?v=bj-Yfakjllc&list=PLIFyRwBY_4bRLmKfP1KnZA6rZbRHtxmXi> *(source: `raw content/materials.txt`)* — packet PC থেকে server-এ কীভাবে যায়, কোন device কোন layer দেখে |
| Node.js `net` | <https://nodejs.org/api/net.html> |
| Node.js `dgram` (UDP) | <https://nodejs.org/api/dgram.html> |
| Node.js `dns` | <https://nodejs.org/api/dns.html> |
| MDN — HTTP overview | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview> |
| MDN — Chrome DevTools Network | <https://developer.chrome.com/docs/devtools/network> |
| *Computer Networking: A Top-Down Approach* — Kurose & Ross | TCP/IP, OSI, DNS, HTTP, routing |
| *High Performance Browser Networking* — Ilya Grigorik | latency, TCP, TLS, HTTP/2 — বিনামূল্যে অনলাইনে |
| *Designing Data-Intensive Applications* — Kleppmann | Ch. 8: *The Trouble with Distributed Systems* |
| *System Design Interview* — Alex Xu | interview strategy |
| Fallacies of Distributed Computing | "The network is reliable", "Latency is zero"… |
| সংশ্লিষ্ট নোট | [Module 1 – Delivery Framework](../1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) · [Lab – Hello, Distributed System](../Lab/Hello%2C%20Distributed%20System/README.md) · [Lab – Whiteboard to Spec](../Lab/Whiteboard%20to%20Spec/README.md) · [Lab – System Brief URL Shortener](../Lab/System%20Brief%20URL%20Shortener/README.md) |

---

## 27. Folder Contents

```
2 - Networking in System Design/
├── README.md                                       ← এই ডকুমেন্ট
├── 2 - Networking in System Design - Copy.docx     # lecture note (docx)
└── raw content/
    ├── script.txt                                  # live-class transcript (Bengali + English)
    ├── materials.txt                               # Networking Fundamentals playlist link
    ├── 02 Networking in System Design.excalidraw   # whiteboard (Excalidraw)
    ├── 2.png   # Client–Server diagram
    ├── 4.png   # Latency / Partial failure / Independence
    ├── 5.png   # OSI Model + physical path
    ├── 6.png   # Encapsulation (Data → Segment → Packet → Frame → Bits)
    ├── 7.png   # Router, public/private IP hierarchy
    ├── 1.png   # (blank image)
    └── 3.png   # (blank image)
```

> 📝 **Note:** ক্লাসের মূল বিষয় (§1–§6, §8–§9-এর ক্লাস-অংশ, §12, §24) transcript ও whiteboard থেকে। **অতিরিক্ত (README-র সংযোজন):** §7/§11-এর Node demo, §9.5–§9.7, §10.2–§10.3, §13–§14-এর বেশিরভাগ diagram, §15–§16, §17-এর debug checklist, §18–§20 ও §25 — শেখার সুবিধার জন্য; কোনটা ক্লাসের নয় তা §25-এ চিহ্নিত।
