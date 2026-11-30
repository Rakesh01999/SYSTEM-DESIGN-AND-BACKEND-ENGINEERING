# 🌐 Module 2 — Networking in System Design

> **Course:** System Design and Backend Engineering with AWS
> **Class type:** Live Class #2 (≈ 1 hr 55 min) — *Introduction level*
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়, উদাহরণসহ)
> **Source / সোর্স:** Live class transcript ([`raw content/script.txt`](raw%20content/script.txt)), Excalidraw whiteboard ([`raw content/02 Networking in System Design.excalidraw`](raw%20content/02%20Networking%20in%20System%20Design.excalidraw)), board screenshots and [`materials.txt`](raw%20content/materials.txt).

---

## 📑 Table of Contents / সূচিপত্র

1. [Big Picture — এই ক্লাসে কী শেখা হলো?](#1-big-picture--এই-ক্লাসে-কী-শেখা-হলো)
2. [Client–Server & Request–Response](#2-clientserver--requestresponse)
3. [একটা Request-এর ভেতরে কী ঘটে?](#3-একটা-request-এর-ভেতরে-কী-ঘটে)
4. [HTTPS / TLS — কেন দরকার?](#4-https--tls--কেন-দরকার)
5. [REST = Stateless, WebSocket = Persistent](#5-rest--stateless-websocket--persistent)
6. [তিনটি মূল শব্দ: Latency, Partial Failure, Independence](#6-তিনটি-মূল-শব্দ-latency-partial-failure-independence)
7. [OSI Model](#7-osi-model)
8. [IP, Port, MAC, Socket](#8-ip-port-mac-socket)
9. [TCP vs UDP](#9-tcp-vs-udp)
10. [Encapsulation — Layer by Layer](#10-encapsulation--layer-by-layer)
11. [আপনার PC-র ভেতরে কোথায় কী হয়?](#11-আপনার-pc-র-ভেতরে-কোথায়-কী-হয়)
12. [Public IP vs Private IP, Router ও Network Hierarchy](#12-public-ip-vs-private-ip-router-ও-network-hierarchy)
13. [Student Q&A Highlights](#13-student-qa-highlights)
14. [Lab, Resources ও Next Class](#14-lab-resources-ও-next-class)
15. [Cheat Sheet / এক নজরে](#15-cheat-sheet--এক-নজরে)
16. [Interview Q&A Practice](#16-interview-qa-practice)
17. [Glossary](#17-glossary)
18. [Folder Contents](#18-folder-contents)

---

## 1. Big Picture — এই ক্লাসে কী শেখা হলো?

Networking একটা **বিশাল বিষয়**। এই ক্লাসে শুধু **বড় ছবি (big picture)** দেখানো হয়েছে। TCP, UDP, IP, connection, port — প্রতিটা পরে lab-এ বিস্তারিত আসবে। প্রথমবারেই সব বুঝতে হবে না; practice করতে করতে "click" করবে।

| # | Topic | এক লাইনে |
|---|-------|----------|
| 1 | Client–Server | যে request করে সে client, যে response দেয় সে server |
| 2 | Request-এর ভেতরের ধাপ | DNS → TCP+TLS handshake → Request → Server কাজ → Response |
| 3 | তিন শব্দ | Latency, Partial Failure, Independence |
| 4 | OSI Model | ডেটা ৭ ধাপ পেরিয়ে **0/1 (binary)** হয়ে যায় |
| 5 | IP / Port / MAC | Device-এর ঠিকানা / App-এর ঠিকানা / Hop-to-hop ঠিকানা |
| 6 | TCP vs UDP | Reliable ও ধীর vs দ্রুত কিন্তু loss হতে পারে |
| 7 | Router & Network | ছোট network → বড় network → পুরো ইন্টারনেট |

> 💡 **কেন জানা জরুরি?** Networking না জানলে system কীভাবে একে অপরের সাথে কথা বলে বোঝা যায় না। AWS-এ deploy করতে গেলে subnet, connection manage করতেও এটা লাগে। DevOps ও Backend-এর পার্থক্য কমে যাচ্ছে — তাই **practical knowledge** থাকতেই হবে। (বইয়ের মুখস্থ নয়, **concept** মনে রাখুন।)

---

## 2. Client–Server & Request–Response

ইন্টারনেটের সবকিছু চলে **Request → Response** মডেলে।

![Client Server](raw%20content/2.png)

- **Client** = যে request পাঠায় (Browser, Mobile app, Smart watch, IoT device যেমন fridge)
- **Server** = যে request process করে response দেয়

> 🔑 **Client ও Server আপেক্ষিক (relative) শব্দ।** যে request করছে সে-ই client, যে উত্তর দিচ্ছে সে-ই server।

### উদাহরণ: ChatGPT-র ভেতরের চেইন

1. আপনি **Mobile App** থেকে ChatGPT-কে প্রশ্ন করলেন → **Mobile App = Client**, **ChatGPT = Server**
2. ChatGPT-র কাছে ডেটা নেই, সে ইন্টারনেটে খোঁজে এবং Google-এর MCP server-কে request করে → এখন **ChatGPT = Client**, **Google Server = Server**

একই machine এক জায়গায় server, অন্য জায়গায় client হতে পারে।

---

## 3. একটা Request-এর ভেতরে কী ঘটে?

**উদাহরণ:** Food Express app-এ আপনি "কাবাব পাওয়া যায় এমন রেস্টুরেন্টের লিস্ট" চাইলেন। App `foodexpress.com`-এ request পাঠালো। আমরা ভাবি *request → process → response*, কিন্তু এক সেকেন্ডের ভগ্নাংশে অনেক কিছু ঘটে:

```
 ① DNS Lookup      →  foodexpress.com কোন IP?          (~1–20 ms; cache থাকলে দ্রুত)
 ② TCP + TLS       →  Connection ও encryption setup     (এক round trip, ডেটা পাঠানোর আগেই)
 ③ Request travels →  Phone → Router → ISP → … → Server
 ④ Server does work→  আপনার backend (order service, DB…)
 ⑤ Response travels→  একই পথ ধরে ফেরত
```

| ধাপ | কী হয় | আপনার control আছে? |
|-----|--------|---------------------|
| ① DNS lookup | Domain → IP। প্রথমবার ধীর, পরে cache | ❌ |
| ② TCP + TLS handshake | Connection তৈরি + encryption | ❌ |
| ③ Request travel | Phone → home router → ISP router → hub/bridge → আরও hundreds of devices | ❌ (fiber optic-এ প্রায় আলোর গতি) |
| ④ **Server does the work** | Code, DB query, service call | ✅ **একমাত্র এটাই** |
| ⑤ Response travel | একই পথে ফেরত | ❌ |

> 🎯 **শিক্ষা:** Developer হিসেবে আপনি শুধু **④ নম্বর ধাপ** নিয়ন্ত্রণ করেন — অর্থাৎ code-এর efficiency, system design, backend। "Server" মানে আপনার পুরো backend (১০–১৫টা service থাকতে পারে: Order, Payment, Restaurant-data…)।
> **উদাহরণ:** ভুল column-এ index করলে বা DB খারাপ design করলে query ধীর হয় → পুরো request ধীর। সবকিছুই **সময়ের** ব্যাপার।

**Browser DevTools দিয়ে দেখুন:** Chrome → Inspect → **Network tab**। এখানে Headers, Payload, Response দেখা যায় — এটাই "আসল ডেটা"; connection setup এখানে দেখা যায় না।

---

## 4. HTTPS / TLS — কেন দরকার?

**Cafe উদাহরণ ☕:** আপনি কফিশপের Public Wi-Fi-তে Facebook-এ login করছেন। দোকানের সবাই **একই router**-এ connected। Hacker সস্তা interceptor device বা router access দিয়ে আপনার packet পড়তে পারে। Facebook server সিঙ্গাপুরে হলেও password আগে ওই cafe router দিয়েই যায়।

| | HTTP (S নেই) | HTTPS (TLS সহ) |
|---|--------------|----------------|
| ডেটা | Plain text — যে কেউ পড়তে পারে | **Cipher (encrypted)** — Hacker পেলেও **private key** ছাড়া অর্থহীন |
| Browser | ⚠️ "Not secure" warning | 🔒 Safe |
| Private key | — | শুধু আপনার পক্ষ ও server-এর কাছে; Hacker-এর কাছে যায় না |

> Encryption ও certificate কীভাবে কাজ করে — সেটা আলাদা topic, পরে আসবে।

---

## 5. REST = Stateless, WebSocket = Persistent

- **REST API = Stateless:** প্রতিটা request **স্বাধীন**। তাই প্রতিটার জন্য নতুন connection/socket লাগে — যেটা **expensive**।
- **WebSocket:** একবার connection তৈরি হলে দুই দিকেই (bidirectional) কথা বলা যায়, বারবার connection বানাতে হয় না। Real-time app (chat, live) এ ব্যবহার হয়। *(পরে বিস্তারিত।)*

---

## 6. তিনটি মূল শব্দ: Latency, Partial Failure, Independence

![Three key terms](raw%20content/4.png)

| শব্দ | মানে | উদাহরণ |
|------|------|--------|
| ⏱ **Latency** | Request পাঠানো থেকে response পাওয়া পর্যন্ত **মোট round-trip সময়** | Food search-এ ২ সেকেন্ড লাগলো = latency ২s |
| 💥 **Partial Failure** | পথের বা system-এর **একটা অংশ fail** করেছে, বাকিটা ঠিক | Request পাঠানোর সময় server down — আপনার হাতে নেই, request fail |
| 🧱 **Independence** | Client ও Server-এর মধ্যে **shared memory নেই** | Client app শুধু request পাঠায়, Server শুধু response দেয়; একে অপরের DB/state জানে না |

এই তিনটাই একটা request/response-এর সফলতা **নির্ধারণ** করে। (প্রথম lab-এ এগুলো দেখা যাবে।)

---

## 7. OSI Model

**OSI Model = আপনার ডেটা ইন্টারনেটে যাওয়ার আগে ও পরে কী কী ধাপ পেরোয় তার উপস্থাপনা।** ইন্টারনেটে যায় শুধু **0 আর 1**; OSI সেই binary হওয়ার আগের সব ধাপ বোঝায়।

![OSI Model](raw%20content/5.png)

| Layer | নাম | কাজ (সহজ কথায়) | উদাহরণ |
|:----:|------|------------------|--------|
| **7** | **Application** | যা আপনি/App সরাসরি ব্যবহার করে | HTTP, DNS, WebSocket, JSON |
| 6 | Presentation | ডেটার format *(এখন গুরুত্বহীন)* | |
| 5 | Session | Session *(এখন গুরুত্বহীন)* | |
| **4** | **Transport** | ডেটা chunk করা, port বসানো | **TCP, UDP** |
| **3** | **Network** | Source/Destination **IP** বসানো | IP |
| 2 | Data Link | **MAC address**, hop-to-hop | |
| 1 | Physical | **0/1** → voltage/আলোর signal | তার, Wi-Fi, fiber |

> ⭐ **সবচেয়ে গুরুত্বপূর্ণ তিনটি Layer: 7 (Application), 4 (Transport), 3 (Network)।**
> Layer **5, 6, 7 = "Application data"** হিসেবে ধরে নিন। Session/Presentation নিয়ে এখন চিন্তা নেই।

### Application layer দেখুন (DevTools demo)

Chrome → Network tab-এ দেখা প্রতিটা **HTTP request, response, header, JSON** = **Layer 7**।
- `backend.example.com` একটা DNS নাম → একটা **IP** এ resolve হয়
- DevTools-এর **Remote Address = `IP:443`** (HTTPS)
- **IP** = backend যে VM-এ আছে সেটা চিহ্নিত করে, **Port** = ওই VM-এর কোন application
- GET request-এ body থাকে না; Preview tab-এ server-এর JSON response দেখা যায়
- Request header → browser যোগ করে; Response header → server যোগ করে

### Data কীভাবে PC থেকে বের হয়?

1. Chrome সরাসরি server-এ connect থাকে না → প্রথমে **home router**-এ যায় (Wi-Fi বা LAN cable — মাধ্যম কোনো বিষয় না)
2. তার বা wireless-এ JSON/অক্ষর যায় না — যায় শুধু **signal** (electric cable = voltage, optical cable = আলো), অর্থাৎ **0 ও 1**
3. **Layer 1 (Physical)** এ ডেটা binary হয়
4. **Network Card (NIC)** PC-কে network-এ যুক্ত করে (Wi-Fi card / LAN port)। Desktop-এ USB Wi-Fi adapter লাগালে **দুইটা card = দুইটা IP**

**Physical path:**
```
Chrome → Home Router → ONU/Modem → (পোলের) Hub/Bridge → ISP-র Router
       → আরও অনেক Router/Device → Server
```
**Router** = যে device **দুই বা ততোধিক network সংযুক্ত** করে। (Wireless router শুধু নতুন রূপ — ধারণাটা পুরনো।)

### ✅ Encapsulation vs Decapsulation

| | দিক | মানে |
|---|-----|------|
| **Encapsulation** | ⬇ Layer 7 → 1 | পাঠানোর সময় ডেটার উপর একে একে header মোড়ানো, শেষে binary |
| **Decapsulation** | ⬆ Layer 1 → 7 | গ্রহণের সময় একে একে header খোলা, শেষে Chrome-এ পাঠযোগ্য ডেটা |

প্রতিটা request ও response-এ এটা অবিরাম ঘটে।

### ❓ Router/Hub-এ কি সব ৭ layer থাকে?
**না।** Intermediate device শুধু ততটুকু layer পর্যন্ত ডেটা খোলে যতটুকু **পরের device-এ পাঠাতে** লাগে।
- **Hub** → শুধু Physical layer (যা পায় তাই এগিয়ে দেয়)
- **Router** → **L3 (IP) device**
- যার port দেখতে হয় → L4 পর্যন্ত খোলে

> 📝 **Note:** ক্লাসে switch/hub-কে "L1" বলা হয়েছে। সাধারণ পাঠ্যপুস্তকে **Hub = L1, Switch = L2, Router = L3**। তাই switch-এর layer নিয়ে নিশ্চিত হতে নিজে একবার দেখে নিন (Homework হিসেবেও বলা হয়েছিল)।

---

## 8. IP, Port, MAC, Socket

| | কী চিহ্নিত করে | উপমা (বাড়ি) | Layer |
|---|----------------|--------------|:----:|
| **IP Address** | Network-এ **device** | বাড়ির ঠিকানা | 3 |
| **Port** | Device-এর ভেতরের **application** | বাড়ির নির্দিষ্ট **দরজা/ঘর** | 4 |
| **MAC Address** | **Hop-to-hop** physical ঠিকানা | বাড়ির গেটে লাগানো সিরিয়াল নম্বর | 2 |

### উদাহরণ — একই PC, অনেক App

PC-র IP ধরুন `64.67.108.01`। এই PC-তে একসাথে চলছে:

| Application | Port (উদাহরণ) | পূর্ণ ঠিকানা (IP:Port) |
|-------------|:-------------:|------------------------|
| Chrome | 1200 | `64.67.108.01 : 1200` |
| WhatsApp | 5000 | `64.67.108.01 : 5000` |
| Brave | 2000 | `64.67.108.01 : 2000` |
| Zoom | 1201 | `64.67.108.01 : 1201` |

**Response কীভাবে ঠিক App-এ পৌঁছায়?**
1. Server-এর response প্রথমে **home router**-এ আসে
2. Router **IP** দেখে সঠিক device-এ পাঠায় (বাসায় আরও phone/laptop আছে)
3. PC-তে এসে **Port** দেখে ঠিক App-কে দেয়
4. Request-এ **source port** ছিল, তাই server ওই `IP:Port`-এই উত্তর পাঠায় → Chrome-এর ডেটা কখনো WhatsApp-এ যায় না

> 🔑 **IP + Port = একটা unique ঠিকানা (identity)।**

### Port নিয়ে বাড়তি প্রশ্নোত্তর

- **Port কে দেয়?** App নিজে fixed port বেছে নেয় না। প্রতিটা ধরনের App-এর একটা **port range** আছে; সিস্টেম ওই range থেকে **একটা ফাঁকা port** দেয়। একবার নিলে release না করা পর্যন্ত অন্য কেউ নিতে পারে না।
- **কেন Chrome fixed port (যেমন 5000) নিতে পারে না?** তাহলে আপনার local app আগেই 5000 নিলে Chrome চলতো না।
- **নিজে দেখুন:** Node/Python-এ একটা app একটা port-এ চালান, তারপর দ্বিতীয় app একই port-এ চালান → fail করবে।
- **IP আসলে NIC-এর, PC-র নয়।** CPU, RAM, Hard disk-এর মতো PC-তে NIC আছে; IP সেই NIC-কে দেওয়া হয়। তাই Ethernet + Wi-Fi থাকলে দুইটা IP।
- **VPN call কাটে কেন?** মাঝপথে VPN চালু করলে IP/port বদলে যেতে পারে। Return-এ আগের `IP+Port` identity না মিললে ডেটা ঠিক জায়গায় পৌঁছায় না।

### Socket

**IP + Port মিলে একটা Socket তৈরি হয় = client ও server-এর মধ্যে একটা reliable connection**, যার ওপর ডেটা প্রবাহিত হয়। (Lab-এ পরিষ্কার হবে।)

### MAC vs IP

| | MAC | IP |
|---|-----|-----|
| ধরন | **Physical** — পৃথিবীতে প্রতিটা device-এর unique, বদলায় না | **Logical** — বদলাতে পারে |
| কাজ | এক device থেকে পরের device-এ **hop** | Network-এ চূড়ান্ত গন্তব্য |
| কোথায় দেখবেন | PC-র Network Properties | |

---

## 9. TCP vs UDP

System design interview-তে মূলত এই দুইটাই আসে।

| | **TCP** | **UDP** |
|---|---------|---------|
| স্বভাব | **Reliable** — ডেটা হারালে ধরতে পারে | "Spray and pray" — পাঠিয়ে দেয়, যাচাই করে না |
| গতি | তুলনামূলক **ধীর** | **খুব দ্রুত** |
| Consistency | ✅ নিশ্চিত | ❌ নিশ্চিত নয় |
| Chunking | ✅ ডেটা ছোট ছোট chunk-এ ভাগ করে, প্রতিটায় নম্বর | ❌ করে না |
| কখন? | Transaction, text, order, payment — যেখানে ডেটা **হুবহু** লাগবে | Live streaming, radio/TV broadcast, voice call — কিছু loss চলবে |
| IP header-এ protocol number | **6** | **17** |

> ℹ️ ক্লাসে বলা হয়েছিল "6 হয়তো TCP আর 17 UDP" — এটাই সঠিক মান।

**কেন TCP chunk করে? (loss ধরার উপায়)**
ধরুন ডেটা ৩ টুকরো: `0, 1, 2`। Server `0` ও `1` পেলো, `2` পেলো না → সে বুঝে গেল ডেটা হারিয়েছে। প্রতিটা TCP header-এ থাকে: মোট chunk সংখ্যা, এই chunk-এর নম্বর, size।
UDP-তে এ তথ্য নেই — কী হারালো খোঁজা "**খড়ের গাদায় সুই খোঁজার**" মতো।

**কেন Voice call-এ UDP ঠিক আছে?** একটা শব্দের টুকরো হারালে বোঝা যায় না। কিন্তু text-এর অক্ষর হারালে সাথে সাথে বোঝা যায়, আর transaction-এ ডেটা হারালে **ভুল তথ্য**।

### ⚠️ Protocol match করতে হবে
- Server যা চালায়, client-কেও **একই protocol** ব্যবহার করতে হবে। Server UDP হলে client UDP।
- Server **ডিফল্টভাবে TCP**; UDP আলাদা করে enable/configure করতে হয়।

---

## 10. Encapsulation — Layer by Layer

![Encapsulation](raw%20content/6.png)

ধরুন Chrome একটা বড় JSON request পাঠাচ্ছে:

| Layer | কী যোগ হয় | নাম (Unit) |
|:-----:|------------|------------|
| 7/6/5 | শুধু **Data** (JSON request) | Data |
| **4** Transport | বড় ডেটাকে **chunk** করে প্রতিটায় **TCP header** (source port, destination port, **sequence number**, metadata) | **Segment** |
| **3** Network | প্রতিটা segment-এ **IP header** (source IP, destination IP) | **Packet** |
| **2** Data Link | **MAC address** ও অন্যান্য তথ্য (শেষে FCS) | **Frame** |
| **1** Physical | সবকিছু **0/1** → voltage/signal | **Bits** |

> 📝 *Frame ও Bits নামগুলো ক্লাসে মুখে বলা হয়নি, কিন্তু whiteboard diagram-এ (Data link-এ FCS, Physical-এ binary) দেখানো হয়েছে।*

### 🚂 ট্রেনের বগি উপমা (Sequence number কেন?)

Chunk গুলো আলাদা আলাদা রাস্তায় যেতে পারে, তাই **উল্টো-পাল্টা ক্রমে** পৌঁছাতে পারে (যেমন `2` আগে, `1` পরে, `0` শেষে)।
উপমা: ট্রেনের বগি **ক, খ, গ, ঘ, ঙ** লেবেল করা — ডিপোতে এলোমেলোভাবে এলেও লেবেল দেখে জোড়া লাগানো যায়। Sequence number ঠিক সেই লেবেল।
- Server সব chunk জোড়া লাগিয়ে আসল ডেটা ফেরত পায়
- প্রতিটা packet **স্বাধীন** — একে অপরের সাথে কথা বলে না

**Server-এ উল্টো দিকে (Decapsulation):** Layer 1 → 7 পর্যন্ত header খুলে আসল application data পাওয়া যায়।

---

## 11. আপনার PC-র ভেতরে কোথায় কী হয়?

| Layer | কে সামলায় | কোথায় |
|:-----:|-----------|--------|
| 7 / 6 / 5 | **Application** | **RAM** (App-এর ডেটা memory-তে থাকে) |
| 4 (ও 3) | **OS / Kernel** | RAM + **CPU** — ডেটা কাটে, TCP/IP header বসায় |
| 2 / 1 | **NIC (Network Card)** | **Hardware** — RAM থেকে ডেটা তোলে, MAC দেখে, bits → signal |

- **Layer 3–7 = Software** (RAM, CPU, OS)
- **Layer 1–2 = Hardware** (NIC)
- NIC-তে ডেটা যাওয়ার পর **OS-এর আর নিয়ন্ত্রণ থাকে না**

---

## 12. Public IP vs Private IP, Router ও Network Hierarchy

![Router and IP hierarchy](raw%20content/7.png)

### Public IP vs Private IP

| | Public IP | Private IP |
|---|-----------|------------|
| Unique কোথায়? | **সারা পৃথিবীতে** | শুধু **নিজের network-এর ভেতরে** |
| উদাহরণ | Google, Facebook server | বাসার Wi-Fi-তে `192.168.0.2` |
| ব্যবহার | Website deploy করলে hosting provider দেয় | বাসা/অফিসের device |
| খরচ | Dedicated public IP আলাদা খরচের | Router বিনামূল্যে দেয় |

**প্রতিবেশীর Router উপমা 🏠:**
আপনার বাসায় TP-Link router প্রতিটা device-কে `192.168.0.2, .3, .4 …` দেয়। পাশের বাসার router-ও ঠিক একই করে। আপনার ও প্রতিবেশীর ফোনের IP **একই** হতে পারে — সমস্যা নেই, কারণ আলাদা network। কিন্তু প্রতিবেশীর ফোনে **সরাসরি** যেতে পারবেন না; যেতে হবে আপনার router → ISP → প্রতিবেশীর router।

### Router-এর দুইটা IP

প্রতিটা Router-এর **দুই ধরনের IP**:
1. **ভেতরের (internal)** — নিজের তৈরি network-এর default IP (যেমন `192.168.0.1`)
2. **বাইরের** — বড় network (ISP) থেকে পাওয়া IP

ISP আপনার ভেতরের IP **জানে না, জানার দরকারও নেই** — সে শুধু আপনার router-কে একটা device হিসেবে দেখে।

### Forwarding Rule

> গন্তব্য IP যদি **নিজের network-এ না থাকে**, packet পাঠিয়ে দাও **default router-এ**। সে অপরিচিত network দেখে আরও বড় router-এ পাঠায়।

এভাবে **ছোট network → বড় network → আরও বড় network** — পুরো পৃথিবীর network একটা **hierarchy (গাছ)**। Router জানতে হয় না packet শেষ পর্যন্ত কার; সে শুধু **ঠিক network-এ** এগিয়ে দেয়।

> Router কীভাবে নিশ্চিত করে কোন device কোন request করেছিল? **MAC address** দিয়ে (hop-by-hop)। এর বিস্তারিত **পরের ক্লাসে**।

---

## 13. Student Q&A Highlights

| প্রশ্ন | উত্তর |
|--------|-------|
| REST stateful না stateless? | **Stateless** — প্রতিটা request স্বাধীন, তাই নতুন connection লাগে |
| Router/Hub-এ কি সব OSI layer থাকে? | না, শুধু যতটুকু লাগে (Hub: L1, Router: L3) |
| Chrome কি নিজে port ঠিক করে? | না, range থেকে একটা ফাঁকা port নেয় |
| Server UDP চালালে client কী চালাবে? | Client-কেও **UDP** |
| ডেটা chunk করা হয় কেন? | Loss ধরতে ও ক্রম ঠিক রাখতে (sequence number) |
| Public vs Private IP? | Public = বিশ্বে unique; Private = শুধু নিজের network-এ unique |
| System design-এ Networking কি must? | **হ্যাঁ।** Deploy (AWS subnet) ও component connect করতে লাগে। বইয়ের মুখস্থ নয়, practical concept দরকার। |
| Layer-এর নাম ভুলে গেলে? | Search/ChatGPT করুন, কিন্তু **layer কী কাজ করে** সেটা মনে রাখুন |

---

## 14. Lab, Resources ও Next Class

**📚 Resource:**
- **Networking Fundamentals** (Practical Networking, YouTube playlist) — ক্লাসে "very good, কেউ এত সুন্দর করে বোঝায় না" বলা হয়েছে। Packet কীভাবে PC থেকে server-এ যায়, কোন device (hub/switch/router) কোন layer পর্যন্ত দেখে — সবই আছে।
  🔗 <https://www.youtube.com/watch?v=bj-Yfakjllc&list=PLIFyRwBY_4bRLmKfP1KnZA6rZbRHtxmXi> *(source: [`materials.txt`](raw%20content/materials.txt))*
- Slides ও playlist group-এ শেয়ার করা হবে।

**🧪 Lab (এই ক্লাসের):**
- Node.js দিয়ে সাধারণ **TCP client–server** communication
- Low-level, byte level-এ ডেটা কীভাবে যায়; transport layer কীভাবে **chunk** করে; latency ও fault আচরণ
- Flask/Express-এর মতো high-level API-এর নিচে আসলে কী ঘটে সেটার ধারণা
- বাস্তব কাজে এই driver আপনাকে লিখতে হবে না — উদ্দেশ্য **under the hood** বোঝা
- **কিছু বুঝবেন, কিছু বুঝবেন না — চিন্তা নেই।** Practical অভিজ্ঞতায় "click" করবে।

**🏠 Homework:** কোন device (hub, switch, router) কোন layer-এর — নিজে খুঁজে দেখুন।

**📅 Next Class (রবিবার):**
- Network কীভাবে তৈরি হয়, device কীভাবে connect হয়
- MAC address ও hop-by-hop প্রক্রিয়া
- Router ও network hierarchy-র সারসংক্ষেপ

**📌 Lab ও Class নীতি:** Lab হলো মূল জিনিস। প্রতিটা lab-এর সাথে recorded video বা live class থাকবে। Video তৈরি থাকলে live class কমবে; live class বন্ধ হবে না — প্রশ্ন ও clarification-এর জন্য থাকবে। Support-এর জন্য TA আছেন।

---

## 15. Cheat Sheet / এক নজরে

```
CLIENT ↔ SERVER   : request করে = client, উত্তর দেয় = server  (relative)

REQUEST-এর ধাপ    : DNS → TCP+TLS handshake → Request → Server কাজ → Response
                    (শুধু "Server কাজ" আপনার control-এ)

৩টি শব্দ          : Latency · Partial Failure · Independence

OSI (⭐ ৩টা)      : L7 Application · L4 Transport · L3 Network
  L7/6/5 → Data
  L4     → Segment  (TCP header: src/dst port, sequence no.)
  L3     → Packet   (IP header: src/dst IP)
  L2     → Frame    (MAC)
  L1     → Bits     (0/1 → signal)
  ⬇ Encapsulation (পাঠানো)   ⬆ Decapsulation (গ্রহণ)

ঠিকানা            : IP = device · Port = app · MAC = hop-to-hop (physical)
                    IP + Port = Socket
TCP               : reliable, ধীর, chunk+sequence, protocol no. 6
UDP               : দ্রুত, loss সম্ভব, chunk নেই, protocol no. 17
Router            : L3 device; দুই বা বেশি network জোড়ে; 2টা IP
Public IP         : বিশ্বে unique | Private IP : শুধু নিজের network-এ unique
```

**মনে রাখার কথা:**
1. Request-এ আপনার control শুধু **server-side work**-এ
2. HTTPS = hacker পেলেও cipher, private key ছাড়া অর্থহীন
3. Port = **application**-এর identity, IP = **device**-এর
4. **TCP = নির্ভরযোগ্য, UDP = দ্রুত** — Client ও Server protocol **match** করতে হবে
5. Intermediate device **যতটুকু লাগে ততটুকুই** layer খোলে

---

## 16. Interview Q&A Practice

| ❓ প্রশ্ন | ✅ সংক্ষিপ্ত উত্তর |
|----------|-------------------|
| একটা browser request-এ কী কী ঘটে? | DNS lookup → TCP+TLS handshake → request → server processing → response। এর মধ্যে developer শুধু server-side নিয়ন্ত্রণ করে। |
| TCP কখন, UDP কখন? | TCP: payment/order/text (ডেটা হুবহু লাগে)। UDP: live stream/voice call (কিছু loss ঠিক আছে, গতি জরুরি)। |
| IP, Port, MAC-র পার্থক্য? | IP = network-এ device; Port = device-এর application; MAC = hop-to-hop physical ঠিকানা। |
| TCP chunk করে কেন? | Loss শনাক্ত করতে ও এলোমেলো ক্রমে আসা chunk জোড়া লাগাতে (sequence number)। |
| Encapsulation কী? | পাঠানোর সময় L7→L1 হয়ে প্রতিটা layer header যোগ করা; শেষে binary। |
| Socket কী? | IP + Port মিলে তৈরি client–server connection। |
| REST stateless কেন গুরুত্বপূর্ণ? | প্রতিটা request স্বাধীন; scale করা সহজ, কিন্তু প্রতিবার connection খরচ — তাই real-time-এ WebSocket। |
| Router কী করে? | একাধিক network সংযুক্ত করে; গন্তব্য IP নিজের network-এ না থাকলে পরের বড় router-এ forward করে। |

---

## 17. Glossary

| Term | ব্যাখ্যা |
|------|---------|
| **Client / Server** | যে request করে / যে response দেয় |
| **Request–Response** | ইন্টারনেট যোগাযোগের মৌলিক মডেল |
| **DNS** | Domain নাম → IP ঠিকানায় রূপান্তর |
| **Latency** | Request থেকে response পর্যন্ত মোট round-trip সময় |
| **Round trip** | Client → Server → Client যাওয়া-আসা |
| **Partial Failure** | পথের/system-এর একটা অংশ fail করা |
| **Independence** | Client-Server-এর মধ্যে shared memory না থাকা |
| **TLS / HTTPS** | Encryption ও certificate দিয়ে নিরাপদ HTTP |
| **Stateless** | প্রতিটা request স্বাধীন, আগের তথ্য মনে রাখে না |
| **WebSocket** | স্থায়ী দ্বিমুখী connection |
| **OSI Model** | ৭ স্তরের network যোগাযোগ মডেল |
| **Encapsulation / Decapsulation** | Header মোড়ানো (L7→L1) / খোলা (L1→L7) |
| **Segment / Packet / Frame** | Transport / Network / Data Link layer-এর unit |
| **IP Address** | Network-এ device-এর logical ঠিকানা |
| **Port** | Device-এর ভেতরে application-এর ঠিকানা |
| **MAC Address** | Hardware-এর unique physical ঠিকানা |
| **Socket** | IP + Port দিয়ে তৈরি connection endpoint |
| **TCP** | Reliable, connection-oriented protocol |
| **UDP** | দ্রুত, unreliable "spray and pray" protocol |
| **Sequence Number** | Chunk-এর ক্রম নির্দেশক নম্বর |
| **NIC** | Network Interface Card — PC-র network card |
| **Router** | একাধিক network জোড়া লাগানো L3 device |
| **Hub** | Physical layer-এ ডেটা এগিয়ে দেওয়া device |
| **ISP** | Internet Service Provider |
| **Public / Private IP** | বিশ্বে unique / শুধু নিজের network-এ unique |
| **ONU** | Fiber internet-এর সংযোগ device (modem-এর মতো) |
| **VPN** | Virtual private network — IP/route বদলাতে পারে |

---

## 18. Folder Contents

```
2 - Networking in System Design/
├── README.md                                    ← এই ডকুমেন্ট
├── 2 - Networking in System Design - Copy.docx  # Lecture note (docx)
└── raw content/
    ├── script.txt                               # Live class transcript (Bengali + English)
    ├── materials.txt                            # Networking Fundamentals playlist link
    ├── 02 Networking in System Design.excalidraw# Whiteboard (Excalidraw)
    ├── 2.png   # Client–Server diagram
    ├── 4.png   # Latency / Partial failure / Independence
    ├── 5.png   # OSI Model + physical path
    ├── 6.png   # Encapsulation (Data → Segment → Packet → Frame → Bits)
    ├── 7.png   # Router, public/private IP hierarchy
    ├── 1.png   # (blank image)
    └── 3.png   # (blank image)
```

> 📝 **Note:** Transcript auto-generated, তাই কিছু বাংলা/ইংরেজি শব্দ অস্পষ্ট ছিল; প্রসঙ্গ দেখে অর্থ পুনর্গঠন করা হয়েছে (যেমন কিছু IP সংখ্যা, নাম)। সন্দেহ হলে recorded video-র সাথে মিলিয়ে নিন। "Cafe উদাহরণ", প্রতিবেশীর router উপমা ও ট্রেনের বগি — এগুলো ক্লাসেরই উদাহরণ; Interview Q&A table, protocol number (6/17) ও Frame/Bits নামের নিশ্চিতকরণ সহজ বোঝার জন্য যোগ করা।
