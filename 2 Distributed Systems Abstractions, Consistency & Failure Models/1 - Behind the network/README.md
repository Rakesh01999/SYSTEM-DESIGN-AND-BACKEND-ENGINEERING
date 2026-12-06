# 🧭 Module 3 — Behind the Network

> **Course:** System Design and Backend Engineering with AWS
> **Section:** Distributed Systems Abstractions, Consistency & Failure Models → Class 1 (≈ 2 hr 39 min live class)
> **Level / লেভেল:** Beginner → Intermediate
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়, উদাহরণসহ)
> **Source material / সোর্স:** live-class transcript (`raw content/script.txt`) · lecture note (`Behind the network.docx`) · Excalidraw whiteboard (`03 Behind the network.excalidraw`) · whiteboard screenshots
> **Use it as:** Course Notes · Developer Documentation · Networking Study Guide · Interview Handbook · Revision Material · Self-Learning Resource

> *"নেটওয়ার্কিং এক বারে ১০০% মনে থাকে না — ক্লাসের ৬০% ধরতে পারলেই আমি সেটাকে জয় ধরি। ক্লাস নোট আর animation ১–২ বার রিভিশন করলেই পরিষ্কার হয়ে যাবে।"*
> — instructor's advice (paraphrased)

---

## 📑 Table of Contents / সূচিপত্র

1. [Executive Summary](#1-executive-summary)
2. [Module Overview](#2-module-overview)
3. [Learning Outcomes](#3-learning-outcomes)
4. [Networking Theory — Recap & Foundations](#4-networking-theory--recap--foundations)
5. [The Devices: Repeater → Hub → Bridge → Switch → Router](#5-the-devices-repeater--hub--bridge--switch--router)
6. [TCP/IP Concepts: IP, Subnet, CIDR, Gateway, ARP](#6-tcpip-concepts-ip-subnet-cidr-gateway-arp)
7. [Client–Server Communication — Packet Travel Across Networks](#7-clientserver-communication--packet-travel-across-networks)
8. [Public vs Private IP, NAT & CGNAT](#8-public-vs-private-ip-nat--cgnat)
9. [Socket Programming — How Sockets Sit on Top of This](#9-socket-programming--how-sockets-sit-on-top-of-this)
10. [Connection Lifecycle — From Cable to Cache](#10-connection-lifecycle--from-cable-to-cache)
11. [Latency & RTT Analysis](#11-latency--rtt-analysis)
12. [Practical Labs](#12-practical-labs)
13. [Code Deep-Dive](#13-code-deep-dive)
14. [Step-by-Step Explanations](#14-step-by-step-explanations)
15. [Sequence Diagrams](#15-sequence-diagrams)
16. [Mermaid Diagrams (Architecture, State, Flow)](#16-mermaid-diagrams-architecture-state-flow)
17. [Hands-On Examples](#17-hands-on-examples)
18. [Terminal Command Breakdown](#18-terminal-command-breakdown)
19. [Common Errors & Fixes](#19-common-errors--fixes)
20. [Interview Questions (Beginner → Advanced)](#20-interview-questions-beginner--advanced)
21. [System Design Connections](#21-system-design-connections)
22. [Production Best Practices](#22-production-best-practices)
23. [Cheat Sheet](#23-cheat-sheet--এক-নজরে)
24. [Revision Notes](#24-revision-notes--দ্রুত-ঝালাই)
25. [Key Takeaways](#25-key-takeaways)
26. [Class Q&A Highlights](#26-class-qa-highlights)
27. [Corrections, Simplifications & Open Points](#27-corrections-simplifications--open-points)
28. [Additional Resources](#28-additional-resources)
29. [Folder Contents](#29-folder-contents)

---

## 1. Executive Summary

**English.**
Last class showed *what* travels (data wrapped in 7 OSI layers). This class shows *how it gets there*. When you send a request to Facebook, your packet does not fly directly to the server — it **jumps device by device** through hubs, switches and routers, crossing home networks, ISP networks and the internet. The module builds the network from the ground up: a **cable** → a **repeater** (boost the signal) → a **hub** (connect many devices, but it "sprays" everything) → a **bridge/switch** (read MAC addresses and forward only where needed) → a **router** (connect different networks using IP addresses). It then explains the two addresses that make this work — **IP (end-to-end)** and **MAC (hop-by-hop)** — how a device finds the next MAC with **ARP**, how **subnet masks / CIDR** decide "is the destination in my network?", what a **default gateway** is, and finally why the real internet needs **NAT** and **CGNAT**.

**বাংলা।**
আগের ক্লাসে দেখেছি *কী* যায় (ডেটা ৭ layer-এ মোড়ানো)। এই ক্লাসে দেখলাম *কীভাবে পৌঁছায়*। Facebook-এ request পাঠালে packet সরাসরি server-এ যায় না — **একটা device থেকে আরেকটায় লাফিয়ে লাফিয়ে** যায় (hub, switch, router হয়ে)। Module-টা নেটওয়ার্ক নিচ থেকে গড়ে: **তার** → **repeater** (signal জোরালো করে) → **hub** (অনেক device জোড়ে, কিন্তু সবাইকে "spray" করে) → **bridge/switch** (MAC দেখে শুধু দরকারি জায়গায় পাঠায়) → **router** (IP দেখে আলাদা network জোড়ে)। তারপর দুই ঠিকানা — **IP (শেষ গন্তব্য)** ও **MAC (প্রতি ধাপ)** — **ARP** দিয়ে পরের MAC খোঁজা, **subnet mask / CIDR** দিয়ে "গন্তব্য কি আমার network-এ?" ঠিক করা, **default gateway**, এবং শেষে **NAT / CGNAT** কেন লাগে।

### 🎯 The module in one picture

```
You ─► [NIC] ─► Switch(L2) ─► Router(L3) ─► … many routers … ─► Router ─► Switch ─► [NIC] ─► Server
         │          │              │
         MAC        MAC            IP (decides the network) + new MAC at every hop

   IP  = end-to-end  (source IP & destination IP never change on the way — except NAT)
   MAC = hop-to-hop  (changes at EVERY hop)
```

| Question | Short answer |
|----------|--------------|
| Why can't data just fly to the server? | There is no direct wire; it must hop through many devices |
| Which address is used for each hop? | **MAC** (NIC → next NIC) |
| Which address names the final destination? | **IP** |
| How does a device learn the next hop's MAC? | **ARP** (broadcast request, unicast reply, cached) |
| How does a device know if the destination is local? | **Subnet mask** (compare the network bits) |
| Where does a non-local packet go first? | **Default gateway** (the router) |
| Why do two homes with the same private IP both work? | **NAT** (and **CGNAT** at the ISP) |

---

## 2. Module Overview

| Item | Detail |
|------|--------|
| **Format** | Live class (≈ 2 h 39 m), basic level — "how a network is built and how a packet travels behind the scene" |
| **Builds on** | [Module 2 – Networking in System Design](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md) (OSI, IP/port/MAC, TCP/UDP, router basics) |
| **Reference series** | Practical Networking & Hello Interview (summarised and explained in class) |
| **Optional labs** | ARP Fundamentals · Layer 2/3/4 traffic forwarding setup · Routing between two subnets with a router |
| **Next** | Distributed-systems abstractions, consistency and failure models (the rest of this section) |

### 🗺 Class timeline (from the transcript)

| Time | Topic |
|------|-------|
| 0:03 – 3:12 | Intro: goal of the class |
| 3:12 – 9:48 | OSI / TCP-IP recap, encapsulation |
| 9:48 – 17:18 | **NIC** and **MAC address** (live demo) |
| 17:31 – 23:31 | Physical-layer signals; **TCP vs UDP** history |
| 23:31 – 37:17 | Device-to-device: cable, **repeater**, **hub** |
| 37:38 – 45:05 | **Bridge**; why not use the highest-layer device everywhere |
| 45:57 – 49:35 | **ARP** (first view) and **switch** |
| 49:35 – 1:08:13 | **Router**, two networks, **IP vs MAC** discussion |
| 1:08:13 – 1:19:56 | **Subnet mask**, CIDR, `/24`, `/16` |
| 1:20:08 – 1:43:37 | **ARP walk-through** in one network, ARP cache Q&A |
| 1:43:37 – 2:03:57 | **Two networks + router**: default gateway, hop-by-hop MAC |
| 2:03:57 – 2:19:37 | ISP, same-private-IP problem, **IANA/APNIC**, `/20`, **NAT** |
| 2:19:37 – 2:33:27 | Public vs dedicated IP, **CGNAT**, layering |
| 2:33:39 – 2:39:03 | Wrap-up, binary Q&A, optional labs, sign-off |

---

## 3. Learning Outcomes

After this module you can / এই module শেষে আপনি পারবেন:

- ✅ Explain how a packet **hops** across devices to reach a distant server / packet কীভাবে hop করে পৌঁছায় বোঝাতে
- ✅ Describe a **NIC**, why **MAC belongs to the NIC**, and read a MAC address / NIC ও MAC বোঝাতে
- ✅ Classify devices by layer — **Repeater/Hub (L1), Bridge/Switch (L2), Router (L3)** — and explain each device's limitation / device-গুলো layer অনুযায়ী ভাগ করতে
- ✅ Explain why a hub "sprays", how a bridge/switch filters, and why routers are not used everywhere / hub, bridge, switch-এর পার্থক্য বলতে
- ✅ Explain **why both IP and MAC are needed** (end-to-end vs hop-by-hop) / IP ও MAC দুটোই কেন লাগে বলতে
- ✅ Walk through **ARP** (request, reply, cache) step by step / ARP ধাপে ধাপে বোঝাতে
- ✅ Use a **subnet mask / CIDR** to decide *local vs remote*, and compute network/broadcast/host counts / subnet হিসাব করতে
- ✅ Explain the **default gateway** and what happens to L2 and L3 headers at a router / default gateway ও router-এ header পরিবর্তন বোঝাতে
- ✅ Explain **public vs private IP**, **NAT**, **CGNAT**, dynamic vs dedicated IP / NAT, CGNAT বোঝাতে
- ✅ Write small simulations of ARP / hop-by-hop forwarding / NAT / subnetting / ARP, NAT সিমুলেশন লিখতে
- ✅ Connect all of it to **system design** (VPC, load balancers, CGNAT effects on IP-based logic) / system design-এর সাথে যুক্ত করতে
- ✅ Answer networking **interview questions** from beginner to advanced / interview-র উত্তর দিতে

---

## 4. Networking Theory — Recap & Foundations

### 4.1 OSI model & encapsulation (recap)

![OSI layers and the headers each layer adds](raw%20content/6.png)

| Layer | নাম | কী যোগ হয় | Unit | কে সামলায় |
|:----:|------|------------|:----:|-----------|
| **7** | Application (HTTP, DNS) | — (মূল data, যেমন JSON) | Data | App / OS + RAM |
| 6 | Presentation | — | Data | " |
| 5 | Session | — | Data | " |
| **4** | Transport | **src port, dst port** | Segment | OS + RAM |
| **3** | Network | **src IP, dst IP** | Packet | OS + RAM |
| **2** | Data Link | **src MAC, dst MAC** | Frame | **NIC** |
| **1** | Physical | bits → signal | Bits | **NIC** |

- **TCP/IP model:** Layer 5, 6, 7 মিলিয়ে একটা **Application layer**।
- **Encapsulation** ⬇ (L7 → L1): পাঠানোর সময় প্রতি layer header যোগ করে, packet বড় হয়।
- **Decapsulation** ⬆ (L1 → L7): গন্তব্যে প্রতি layer নিজের header খোলে; শেষে মূল data।
- **Port কেন?** IP/MAC একটা *machine* চেনায়; কিন্তু machine-এ একসাথে অনেক *process* চলে। কোন process-এর জন্য data — তা চেনাতে port। (ক্লাস: "application"-এর চেয়ে "process" বলা বেশি accurate।)

```
L7/6/5 :  [ DATA ]
L4     :  [ src port | dst port ][ DATA ]                         ← segment (বড় data ছোট টুকরায়, যেমন ১০ টুকরা)
L3     :  [ src IP | dst IP ][ TCP hdr ][ DATA ]                  ← packet
L2     :  [ src MAC | dst MAC ][ IP hdr ][ TCP hdr ][ DATA ]      ← frame
L1     :  0101001011… → voltage / radio / light                   ← bits
```

### 4.2 Physical layer — bits become signals

| Medium | সিগন্যাল |
|--------|----------|
| Wired (LAN cable) | ইলেকট্রিক্যাল **voltage** (0/1 = ভোল্টেজ স্তর) |
| Wi-Fi | নির্দিষ্ট **radio frequency** |
| Fiber / submarine cable | **আলো** (optical signal) |

### 4.3 Who handles which layers *inside your device*

| Layers | কে | কোথায় |
|:------:|----|--------|
| 3 – 7 | **OS + RAM + CPU** (software) | OS IP বসায়, packet NIC-এ পাঠায় |
| 1 – 2 | **NIC** (hardware) | MAC বসায়, physical layer দিয়ে medium-এ ছাড়ে |

### 4.4 When does data become binary? (class Q&A)

> ক্লাসের উত্তর: "Application layer-এ raw data; Transport layer-এ নামলে binary হয়; Layer 1-এ signal।"
> **সঠিক ছবি:** কম্পিউটারে data শুরু থেকেই binary (memory-তে bytes)। প্রতিটা header-ও binary কাঠামো। Layer 1-এ সেই binary **voltage/radio/আলোয় রূপান্তরিত** হয় — এটাই আসল "physical signal" ধাপ। (দেখুন [§27](#27-corrections-simplifications--open-points))

### 4.5 TCP vs UDP — history & difference

| | **TCP** | **UDP** |
|---|---------|---------|
| স্বভাব | Consistent & reliable | "Spray and pray" |
| গতি | তুলনামূলক ধীর | অনেক দ্রুত |
| ব্যবহার | Text, Web/HTTP, critical data | Audio/video call, live streaming |
| উদাহরণ | ভুল missile code পাঠানো চলবে না 🚫 | video call-এ ২–১টা frame গেলে কেউ বোঝে না ✅ |

**ইতিহাস (ক্লাসের গল্প):** ইন্টারনেট প্রথমে **military communication**-এর জন্য — তখন *consistency ও accuracy* সবচেয়ে জরুরি, data ছোট text → তাই **TCP আগে**। পরে সাধারণ মানুষের কাছে audio/video/streaming এলো, বড় bandwidth ও গতি দরকার হলো → **UDP**।

### 4.6 Statelessness of network communication

নেটওয়ার্ক যোগাযোগ **stateless** — প্রতিটা নতুন যোগাযোগ নতুন করে শুরু। `www.facebook.com` লিখলে **DNS** আপনাকে IP দেয়, কিন্তু ওই IP-র device **এখন সচল আছে কিনা** বা তার **MAC কী** — sender আগে থেকে জানে না। এজন্যই **ARP** লাগে।

---

## 5. The Devices: Repeater → Hub → Bridge → Switch → Router

> **মূল নীতি:** একটা device **OSI-র কত নম্বর layer পর্যন্ত** data পড়তে পারে — তার ওপর ভিত্তি করে সেটা L1 / L2 / L3 device। (একই ধারণা পরে **L4 vs L7 Load Balancer**-এ আসে।)
> প্রথমে ইন্টারনেট ভুলে যান; ভাবুন একটা **lab/বিল্ডিং**-এর ভেতরে device-to-device যোগাযোগ।

### 5.1 Cable → Repeater (L1)

![Repeater (L1) and Hub (L1)](raw%20content/1.png)

| | |
|---|---|
| **Point-to-point** | A ↔ B একটা Ethernet cable-এ — একই রুমে চলে |
| **সমস্যা** | বিল্ডিংয়ের দুই প্রান্তে হলে তারে **heat ও channel loss** → signal দুর্বল |
| **সমাধান: Repeater** | শুধু **signal strength বাড়িয়ে** সামনে পাঠায় (ঘরের কোণে Wi-Fi repeater) |
| **কেন L1?** | MAC/IP/port দেখে না; শুধু আসা `0/1` voltage শক্তিশালী করে → **Layer 1 device** |

### 5.2 Hub (L1)

| | |
|---|---|
| **সমস্যা** | ৫টা PC প্রত্যেকে প্রত্যেকের সাথে সরাসরি → **5C2 = 10** cable। ১০০টা হলে **100C2 = 4,950** — অবাস্তব |
| **সমাধান: Hub** | একটা কেন্দ্রীয় সংযোগ-বিন্দু; অনেক **host** (data পাঠাতে/নিতে পারে এমন যেকোনো device) যুক্ত |
| **দুর্বলতা** | L1 বলে MAC/IP পড়তে পারে না → B থেকে A-এর packet **সব port-এ spray (broadcast)** করে। অন্যরা MAC/IP না মিললে ফেলে দেয়, শুধু A নেয় |
| **Q: Hub-এর বদলে Repeater?** | না — repeater শুধু signal বাড়ায়; hub অনেক device জোড়ে। (আধুনিক অনেক device দুটোই করে) |

> ✔ গাণিতিক সংশোধন: ক্লাসে মুখে "twenty" বলা হয়েছিল; **5C2 = 10** (ক্রম গুরুত্বহীন, তাই combination)।

### 5.3 Bridge (L2)

![Hub (L1) + Bridge (L2) = Switch (L2)](raw%20content/2.png)

| | |
|---|---|
| **সেটআপ** | দুই রুম, প্রতিটায় নিজের Hub; দুই hub-network জোড়া লাগাতে **Bridge** |
| **Layer** | **L2** — MAC (physical) address পড়তে পারে |
| **কাজ** | destination MAC কোন পাশে? সেই পাশের জন্য হলেই packet পার হতে দেয়; একই পাশের দুই device-এর কথা অন্য পাশে যেতে দেয় না |
| **Hub দিলে কী হতো?** | মাঝের hub সব data দুই পাশেই spray করত |
| **বুদ্ধির সিঁড়ি** | Repeater/Hub-এর চেয়ে **এক ধাপ বেশি intelligent** |
| **Q: ডান hub তো সবাইকে spray করেই?** | হ্যাঁ, hub-এর কাজই তা। Bridge নিশ্চিত করে আপনার **ভেতরের (internal) data** অপ্রয়োজনে অন্য network-এ না যায় |
| **Q: দুইয়ের বেশি hub?** | প্রাথমিক dual-port bridge: ২টা। আধুনিক **multi-port bridge**: অনেক network |

### 5.4 Switch (L2)

```
   Hub (L1)  +  Bridge (L2)  =  Switch (L2)
   (অনেক device জোড়ে)  (MAC চেনে, ফিল্টার করে)
```

- Switch একাই hub (অনেক device যুক্ত) ও bridge (MAC চেনা)-এর কাজ করে — **L2 device**।
- **Spray করে না** — MAC দেখে **শুধু নির্দিষ্ট গন্তব্যে** পাঠায়।
- (অতিরিক্ত: switch MAC-টা শেখে প্রতিটা frame-এর *source MAC* দেখে একটা **MAC table** বানিয়ে — ক্লাসে বলা হয়নি।)

### 5.5 Router (L3)

![Router (L3) connecting two switch-based networks](raw%20content/3.png)

| | |
|---|---|
| **কেন লাগে?** | দুটো আলাদা network (যেমন `192.168.68.x` ও `192.168.67.x`) যোগাযোগ করতে চাইলে |
| **উদাহরণ** | Host **M** (`192.168.68.11`) → Host **N** (`192.168.67.9`): packet-এ `src 192.168.68.11`, `dst 192.168.67.9` |
| **Switch কী দেখে?** | গন্তব্য নিজের network-এ নেই (সে শুধু L2 পর্যন্ত বোঝে; IP পড়তে পারে না) → packet **Router-এ** পাঠায় |
| **কেন L3?** | অন্য network চিনতে **IP (logical address)** পড়তে হয় |
| **কী জানে?** | তার **বাম পাশে কোন network, ডান পাশে কোন network** → IP দেখে সঠিক পাশে পাঠায় |
| **L1/L2-ও বোঝে** | তাই switch ছাড়া সরাসরি device যুক্ত করা যায় |
| **NIC ও MAC** | Router **যতগুলো network-এ যুক্ত, ততগুলো NIC ও MAC** (প্রতি NIC-এ একটা IP-ও) |
| **কেন সব জায়গায় router নয়?** | **যত ওপরের layer প্রসেস, তত বেশি latency** (যতই সামান্য) → যেখানে L1/L2 যথেষ্ট, সেখানে L3 নয় |

### 5.6 তুলনা — এক টেবিলে

| Device | Layer | কী পড়ে | কী করে | সীমাবদ্ধতা |
|--------|:-----:|---------|--------|-------------|
| **Repeater** | 1 | কিছুই না (শুধু signal) | signal জোরালো করে | শুধু ২টা প্রান্ত |
| **Hub** | 1 | কিছুই না | সব port-এ **spray** | সব device সব data দেখে; অনেক traffic |
| **Bridge** | 2 | **MAC** | দুই network-কে জোড়ে, ফিল্টার | কম port (ঐতিহাসিক) |
| **Switch** | 2 | **MAC** | অনেক device + **নির্দিষ্ট** গন্তব্যে | একই network-এর ভেতরে |
| **Router** | 3 | **IP** | **আলাদা network** জোড়ে | বেশি processing → বেশি latency |

```
বুদ্ধির ক্রম:  Repeater  <  Hub  <  Bridge  <  Switch  <  Router
Latency ক্রম :  Repeater  ≈  Hub  <  Bridge ≈ Switch  <  Router     (উঁচু layer = বেশি কাজ)
```

> 📝 ক্লাসে switch/hub-কে "L1" বলা হয়েছিল এমন এক মুহূর্ত ছিল (Module 2); এই ক্লাসে সঠিক শ্রেণিবিন্যাস: **Hub L1, Bridge/Switch L2, Router L3**।

### 5.7 NIC & MAC address

![A device with two NICs has two MAC addresses](assets/nic-and-mac.png)

| বিষয় | ব্যাখ্যা |
|-------|----------|
| **NIC** | Processor, RAM, SSD/HDD-এর মতো ভৌত hardware; এটা ছাড়া device বাইরে data পাঠাতে/নিতে পারে না (Wi-Fi-র যুগে "Wi-Fi access card") |
| **MAC (Physical) address** | প্রতিটা NIC-এর **unique, অপরিবর্তনীয়** ঠিকানা; **hexadecimal** (যেমন `84:2F:57:26:48:98`) |
| **MAC ≠ MacBook** | MAC address-এর সাথে Apple-এর MacBook-এর কোনো সম্পর্ক নেই 🙂 |
| **MAC কার?** | **NIC-র — device-এর নয়।** ২টা NIC = ২টা MAC; ৫টা NIC = ৫টা MAC |
| **USB adapter** | আলাদা NIC → আলাদা MAC |
| **NIC বদলালে** | MAC বদলে যায় |
| **IP vs MAC** | IP = **logical** (network বদলালে বদলায়); MAC = **physical** (বদলায় না) |

> 🧪 নিজে দেখুন: Windows → *Network & Internet → Wi-Fi → Hardware properties → Physical address (MAC)*; অথবা [`nic-list.js`](#134-nic-listjs--আমার-nic-গুলো-দেখি)।

---

## 6. TCP/IP Concepts: IP, Subnet, CIDR, Gateway, ARP

### 6.1 IP address — network part + host part

- **IPv4 = 32 bit = ৪টা 8-bit অংশ**; প্রতিটা `0 – 255`।
- প্রতিটা IP-র **দুই অংশ:** ① **Network address** ② **Device (Host) address**।
- মোট IPv4 = 2³² ≈ **4.29 বিলিয়ন** — বড় হলেও বাড়ন্ত device-এর তুলনায় সীমিত।

### 6.2 Subnet mask — "কত bit network?"

![Subnet notes from the whiteboard (/16, /24, 255.255.255.0, reserved addresses)](raw%20content/4.png)

```
Subnet mask  255.255.255.0
Binary       11111111.11111111.11111111.00000000
             └──── 24টা ‘1’ = network ────┘└ 8টা ‘0’ = host ┘

IP           192.168.68.115
Network part 192.168.68        Host part  .115
→ একই router-এর অধীনে সব device-এর প্রথম ২৪ bit একই; শেষ ৮ bit আলাদা
```

| শব্দ | মানে |
|------|------|
| **1-এর অংশ** | network address |
| **0-এর অংশ** | device-এর জন্য (host bits) |
| **CIDR notation** | `/24` = প্রথম ২৪ bit network (এটাই `255.255.255.0`) |
| **হোস্ট সংখ্যা** | মোট `2^(host bits)` |

**`/24` — ৮টা host bit:** 2⁸ = **256** ঠিকানা।
**`/16` — ১৬টা host bit:** 2¹⁶ = **65,536** ঠিকানা (network = শুধু `192.168`)।

> প্রথম ২৪ bit-এর ভেতরে *একটা মাত্র bit* বদলালেই সেটা **ভিন্ন network**: `192.168.68.x` ≠ `192.168.67.x` ≠ `192.167.67.x`।

### 6.3 বিশেষ ঠিকানা (`/24`-এর উদাহরণ `192.168.68.x`)

| ঠিকানা | কাজ |
|--------|-----|
| `192.168.68.0` | **Network address** (সংরক্ষিত) |
| `192.168.68.255` | **Broadcast address** (সংরক্ষিত) |
| `192.168.68.1` | সাধারণত **router / default gateway** (**convention** — প্রোটোকলের নিয়ম নয়) |

ক্লাসের হিসাব: 256 − ৩ = **253** (router বাদে device); router সহ ২৫৪।
**আমাদের যাচাই:** protocol-এ কেবল `.0` ও `.255` সংরক্ষিত → **254 usable address** (`.1`–`.254`); তার একটা (`.1`) router নিলে সাধারণ host-এর জন্য 253। (§27)

### 6.4 Subnet quick table (নিজে যাচাই করা: [`subnet-calc.js`](#131-subnet-calcjs--subnet-calculator))

| CIDR | Mask | মোট ঠিকানা | Usable host |
|:---:|------|-----------:|------------:|
| `/8` | 255.0.0.0 | 16,777,216 | 16,777,214 |
| `/16` | 255.255.0.0 | 65,536 | 65,534 |
| `/20` | 255.255.240.0 | 4,096 | 4,094 |
| `/24` | 255.255.255.0 | 256 | 254 |
| `/25` | 255.255.255.128 | 128 | 126 |
| `/26` | 255.255.255.192 | 64 | 62 |
| `/27` | 255.255.255.224 | 32 | 30 |
| `/28` | 255.255.255.240 | 16 | 14 |
| `/30` | 255.255.255.252 | 4 | 2 |

**সূত্র:** মোট = 2^(32 − prefix); usable = মোট − 2 *(network + broadcast)*।

### 6.5 "৩০০টা device হলে?" — ক্লাস Q&A

> `/24` সর্বোচ্চ ≈ 253–254 device ধরে → ৩০০ device-এর জন্য বড় subnet (যেমন `/23` = 512 ঠিকানা বা `/16`) লাগে।
> কিন্তু **আপনি নিজে ইচ্ছেমতো `/16` বেছে নিতে পারেন না** — ISP আপনাকে যে network block ও mask দেয়, তার ওপর নির্ভর করে। (এর বাইরে router-এর **ভৌত port ক্ষমতা**ও সীমা।)
> *(ক্লাসে `/16` বলা হয়েছিল; `/23` যথেষ্ট — আমাদের সংযোজন।)*

### 6.6 Default Gateway

| | |
|---|---|
| **কী?** | গন্তব্য IP **নিজের network-এ না থাকলে** packet যেখানে **ডিফল্টভাবে** পাঠানো হয় — সাধারণত **router-এর IP** |
| **ipconfig-এ তিনটা জিনিস** | **IP address · Subnet mask · Default gateway** — যেকোনো network-এ এই তিনটা লাগেই |
| **Convention** | network address-এর শেষ অংশ `1` (যেমন `10.1.1.1`) |
| **iPhone AirDrop** | device-to-device সরাসরি (NIC সরাসরি যুক্ত থাকলে) — router লাগে না |

**Decision (Host-এর মাথায়):**

```mermaid
flowchart TD
    A["Packet পাঠাতে চাই → dst IP = D"] --> B{"D কি আমার network-এ?<br/>(my IP & mask) == (D & mask)"}
    B -- হ্যাঁ --> C["next hop = D<br/>→ ARP করে D-র MAC"]
    B -- না --> E["next hop = Default Gateway<br/>→ ARP করে gateway-র MAC"]
    C --> F["Frame: dst MAC = পরের device-এর MAC<br/>(dst IP কিন্তু D-ই থাকে)"]
    E --> F
```

### 6.7 ARP — Address Resolution Protocol

**সমস্যা:** NIC-to-NIC delivery-তে **MAC** লাগে। কিন্তু sender শুধু **IP** জানে; MAC জানে না — আর জানে না device আদৌ আছে/সচল কিনা (stateless!)।

![ARP in the same network: request (broadcast), reply (unicast), caches](assets/arp-same-network.png)

| ধাপ | কী ঘটে |
|:---:|--------|
| **১. ARP Request** (broadcast) | A medium-এ ছাড়ে: *"কার IP `192.168.68.125`? আমার IP `192.168.68.115`, MAC `A1:A1`; থাকলে তোমার MAC পাঠাও।"* — এতে **কোনো আসল data নেই**; শুধু ঠিকানা খোঁজা। NIC-র কাজ medium-এ ছেড়ে দেওয়া; "NIC-র কাছে medium-ই সব" |
| **২. ARP Reply** (unicast) | যার IP মেলে (B), সে নিজের ARP cache-এ লেখে `192.168.68.115 → A1:A1` এবং নিজের MAC `B1:B1` পাঠায় |
| **৩. Cache তৈরি** | A লিখে রাখে `192.168.68.125 → B1:B1` |
| **৪. আসল data** | L3: `src .115 / dst .125` ; L2: `src A1:A1 / dst B1:B1` |
| **৫. ফিরতি** | source/destination উল্টে যায় |

- **ARP cache/table** প্রতিটা **host নিজে** বানায়, চালায়, invalid করে — ব্যবহারকারীর কিছু করতে হয় না।
- Hub থাকলে request **সবাই** পায়; শুধু IP-মেলা device উত্তর দেয়।
- **Packet-এ দুই header:** IP header (L3) + Data Link header (L2)। ARP request-এর সময় L2-তে শুধু *source MAC* ভরা থাকে; destination MAC জানার পর ভরা হয়।
- **Cache validation:** receiver incoming source IP ↔ MAC নিজের cache-এর সাথে মেলায়; না মিললে cache বাতিল ও নতুন করে তৈরি।

**Q&A — Cache-এর MAC/IP বদলে গেলে বা device unavailable হলে?**
ভুল MAC/IP-তে গেলে target **packet drop** করে। ACK না এলে sender বোঝে cache পুরোনো/ভুল → **invalidate** করে নতুন ARP request পাঠায়।
> 📝 বাস্তবে: ARP entry একটা **timeout**-এও (OS-ভেদে, সাধারণত সেকেন্ড–মিনিট) মেয়াদ হারায়। (অতিরিক্ত)

**কেন cache-এ পুরো IP?** (ছাত্রের প্রশ্ন) — কোন MAC লাগবে তা ঠিক হয় **destination IP** দিয়ে। আর *অন্য network-এর* device-এর MAC এই network থেকে জানাই যায় না — সেখানে router আসে (§7)।

> 📌 (অতিরিক্ত) ARP request-এর L2 destination সাধারণত **broadcast MAC `FF:FF:FF:FF:FF:FF`**। IPv6-এ ARP-এর কাজ করে **NDP**।

---

## 7. Client–Server Communication — Packet Travel Across Networks

### 7.1 Facebook উদাহরণ — আসল প্রশ্ন

> আমার device → Facebook server: মাঝে অনেক device। একটা device থেকে আরেকটায় data কীভাবে **jump** করে সার্ভারে পৌঁছায়, আর ফেরে কীভাবে?

```
Client ─► Switch ─► Router ─► ISP routers (অনেকগুলো) ─► Router ─► Switch ─► Server
```
প্রতিটা **hop**-এ **NIC-to-NIC** লাফ; লাফে **MAC**, গন্তব্য চেনাতে **IP**।

![Packets travel through many routers](raw%20content/7.png)

### 7.2 IP বনাম MAC — সবচেয়ে গুরুত্বপূর্ণ নীতি

| | **IP (End-to-End)** | **MAC (Hop-to-Hop)** |
|---|---------------------|----------------------|
| কী নির্ধারণ করে | **চূড়ান্ত** উৎস ও **চূড়ান্ত** গন্তব্য | **পরের device (NIC)** |
| Packet-এ কোনগুলো থাকে | শুধু sender ও final receiver-এর IP — মাঝের ১০০ router-এর IP **থাকে না** | প্রতি hop-এ **নতুন** src/dst MAC |
| বদলায় কি? | **না** (NAT ছাড়া) | **হ্যাঁ — প্রতি hop-এ** |
| Layer | 3 | 2 |
| গতি | — | L2-তে যোগাযোগ **দ্রুততর** |

> 💬 ক্লাসের উক্তি (সারমর্ম): *"ফাইনাল ডিভাইস figure করার জন্য IP; internal device-গুলোর মধ্যে data jump হয় MAC দিয়ে।"*

**ছাত্রদের ৩টা প্রশ্ন ও উত্তর:**

| প্রশ্ন | উত্তর |
|--------|-------|
| IP দিয়েই তো যোগাযোগ — MAC কেন? | IP চূড়ান্ত গন্তব্যের; প্রতি লাফে (NIC→NIC) MAC লাগে। প্রতি hop-এ IP ব্যবহার করলে প্রতি ধাপে L3 প্রসেস লাগত। নিচের layer-এ যোগাযোগ = দ্রুত |
| IP বদলে যেতে পারে বলেই কি MAC? | শুধু সেজন্য নয়। মূল কারণ: মাঝে ১০০টা device — আপনি তাদের IP জানেন না (এবং বদলাতে পারে); packet-এ শুধু src/dst IP; তাই hop MAC দিয়ে |
| device disconnect/reconnect করে নতুন IP পেলে? | শেষ ধাপে MAC দিয়েই আসল device-এ পৌঁছায় — IP→MAC ম্যাপ (ARP) যাচাই করে |

### 7.3 Same network (সরাসরি) — recap

Host A `192.168.68.115` (`A1:A1`) → Host B `192.168.68.125` (`B1:B1`): ARP → data। (§6.7)

### 7.4 Different network, router মাঝে — ক্লাসের মূল উদাহরণ

![Cross-network packet flow: IP stays end-to-end, MAC changes every hop](assets/cross-network-hop.png)

**Setup (ক্লাসের সংখ্যা):**

| Device | IP | MAC | নোট |
|--------|----|-----|-----|
| Host **A** (বাম) | `10.1.1.22/24` | `A1:A1` | Default GW `10.1.1.1` |
| Router বাম NIC | `10.1.1.1` | `F1:F1` | বাম network-এর gateway |
| Router ডান NIC | `10.9.9.1` | `E1:E1` | ডান network-এর gateway |
| Host **C** (ডান) | `10.9.9.44/24` | `C1:C1` | Default GW `10.9.9.1` |

সব ARP cache শুরুতে **খালি**।

**ধাপ ১ — গন্তব্য কি আমার network-এ?**
A: mask `/24` → প্রথম ২৪ bit তুলনা: `10.9.9.x` ≠ `10.1.1.x` → **নেই** → সরাসরি C-কে পাবে না → **default gateway** `10.1.1.1`।

**ধাপ ২ — Hop 1 (A → Router):**
A শুধু **gateway-র** জন্য ARP করে → F1:F1 জানে (router-ও A-এর `A1:A1` cache করে)। Packet:
`L3: src 10.1.1.22 | dst 10.9.9.44` · `L2: src A1:A1 | dst F1:F1`

**ধাপ ৩ — Router:**
পুরোনো **L2 header ফেলে দেয়** (কাজ শেষ); L3 পড়ে; ডান network-এ `10.9.9.44`-এর জন্য ARP করে C1:C1 জানে; **নতুন L2** বসায়। (C-ও router-এর ডান MAC `E1:E1` জানে।)

**ধাপ ৪ — Hop 2 (Router → C):**
`L3: (অপরিবর্তিত!) src 10.1.1.22 | dst 10.9.9.44` · `L2: src E1:E1 | dst C1:C1`

**ধাপ ৫ — ফিরতি:** C উত্তর পাঠায় (`src 10.9.9.44 / dst 10.1.1.22`; L2: `C1:C1 → E1:E1`, তারপর `F1:F1 → A1:A1`)। **সব cache তৈরি** থাকায় ARP নেই — **দ্রুত**।

> 🧠 "বাম পাশের device কখনো ডান পাশের MAC জানে না। Router দুই NIC দিয়ে দুই network-এর সেতু।"
> 🧠 Per-hop নিয়ম: device packet ঠেলে দিয়ে তার কাজ শেষ; পরের device আরেক ধাপ নিয়ে যায়। Host-কে অন্য network সম্পর্কে কিছু জানতে হয় না।

**এই ঠিক উদাহরণ আমরা সিমুলেট করেছি — [§13.2](#132-packet-simjs--hop-by-hop-packet--arp-simulation) (আসল output সহ)।**

### 7.5 ক্লাসের শেষ উদাহরণ — কেন NAT লাগে (সংক্ষেপ)

- বাসার PC `192.168.68.15`, gateway `192.168.68.1`; ক্যাফের বন্ধুর PC-ও **হুবহু** `192.168.68.15` ও gateway `.1`!
- দুজনেই Facebook-এ request পাঠায় (source IP = `192.168.68.15`)। Facebook reply পাঠালে কীভাবে বুঝবে কোনটা?
- **উত্তর:** private IP ইন্টারনেটে যায় না; router **NAT** করে (§8)।
- সূচনা: browser → **DNS** (domain → IP) → তারপর server। *(DNS IP দেয়, liveness নয়।)*

---

## 8. Public vs Private IP, NAT & CGNAT

![Real-world internet: private IP, NAT router, ISP CGNAT, public IP](assets/nat-cgnat.png)

### 8.1 কে public IP দেয়? — IANA → APNIC → ISP

```
IANA / ICANN  ──►  RIR (আঞ্চলিক, এশিয়া-প্যাসিফিক: APNIC)  ──►  ISP (block পায়)  ──►  গ্রাহক
```

| | |
|---|---|
| **IPv4 মোট** | 2³² (সীমিত) |
| **ISP-র block** | যেমন **`/20`** → প্রথম ২০ bit network, বাকি ১২ bit host → 2¹² = **4,096** public IP |
| **Public IP** | সারা বিশ্বে **unique** — duplicate অসম্ভব |
| **কেন layering দরকার?** | প্রতিটা device-কে unique public IP দিলে ফুরিয়ে যেত |

### 8.2 NAT — Network Address Translation

বাসার router-এর **দুই NIC**: **ভেতরের** (private IP-যুক্ত device) ও **বাইরের** (ISP-র দেওয়া public IP)।

| Internal (Private IP : Port) | External (Router Public IP : Port) |
|------------------------------|-------------------------------------|
| `192.168.68.15 : 4781` (Home PC) | `<Public IP> : P1` |
| `192.168.68.7 : 8000` (Mobile) | `<Public IP> : P2` |

- Request router-এ এলে router **private IP সরিয়ে নিজের public IP বসায়** এবং **NAT table**-এ ম্যাপিং রাখে।
- Facebook শুধু router-এর public IP দেখে; `192.168.68.15` **কখনো জানে না**।
- Reply এলে router NAT table দেখে ঠিক device ও port-এ পাঠায়।
- দুই device একই public IP ভাগ করে — **port** দিয়ে আলাদা।

> ⚠️ **পোর্ট-সংখ্যার সংশোধন:** ক্লাসের/whiteboard-এর `67000`, `67001`, `67600` — এগুলো **বৈধ port নয়**। Port **16-bit: 0–65535**। এগুলো শুধু ধারণার উদাহরণ; আমাদের সিমুলেশনে বৈধ port (`50001`…) ব্যবহার করা।
> (অতিরিক্ত) এই "IP + port" অনুবাদের সঠিক নাম **PAT/NAPT**, তবে সাধারণত সবাই "NAT" বলে।

### 8.3 Dynamic Public IP বনাম Dedicated (Fixed) IP

| | Dynamic public IP | Dedicated / Fixed IP |
|---|-------------------|-----------------------|
| ISP কী দেয় | সাধারণ গ্রাহককে | অতিরিক্ত টাকায় |
| স্থায়ী? | ❌ router restart / বিদ্যুৎ গেলে বদলাতে পারে | ✅ আপনার, অন্য কেউ পায় না |
| কখন লাগে | সাধারণ browsing | **বাসার PC-তে website host** (DNS-এ domain → একটা স্থির IP) |

> **Public IP ≠ Dedicated IP।** Public = ওই মুহূর্তে বিশ্বে unique; Dedicated = স্থায়ীভাবে আপনার।
> লোকাল network-এও router-এ গিয়ে নির্দিষ্ট device-এর **private IP fixed (reservation)** করা যায়।

### 8.4 CGNAT — Carrier-Grade NAT

**সমস্যা:** ISP-র কাছে ১০০টা public IP কিন্তু গ্রাহক ১০,০০০ → সবাইকে আলাদা public IP দেওয়া অসম্ভব।
**সমাধান:** ISP-র router-গুলোর ওপর **আরেকটা NAT স্তর (CGNAT)**।

```
Home PC 192.168.68.15:4781
   │  (home router NAT)
   ▼
Home router outside IP (ISP-র দেওয়া "shared" ঠিকানা)  ──►  CGNAT device  ──►  ISP-র আসল public IP:port  ──►  Facebook
                                                              (বড় NAT table, ১০,০০০ গ্রাহকের)
```

| | |
|---|---|
| **CGNAT device** | ISP-র public IP গুলো ধরে রাখে; গ্রাহকের router পায় ISP-র আরেক private/shared range-এর IP |
| **Table** | ঠিক home router-এর মতোই, কিন্তু অনেক বড় |
| **Dedicated IP কেন দামি?** | স্টক সীমিত; কেউ টাকা দিলে ISP তার stock থেকে একটা public IP **CGNAT-এর বাইরে** সরাসরি দেয় |
| **Cloud** | AWS/GCP/Azure-ও (VPC/VPS) একই কৌশল: ভেতরে private IP, সীমিত public IP — "internally everything is private management" |
| **Table কোথায়?** | প্রতিটা device নিজের table/memory রাখে — আলাদা server লাগে না |

> 📌 (অতিরিক্ত) CGNAT-এর জন্য আলাদা **shared address space `100.64.0.0/10`** আছে (RFC 6598)। ক্লাসের উদাহরণ (`193.167.x.x`, `100.56.9.x`) ধারণার জন্য; সঠিক range-টা `100.64.0.0/10`।

### 8.5 লেয়ারিং — ক্লাসের মূল শিক্ষা

> **"Networking world is layering."** প্রতিটা layer শুধু তার ওপর ও নিচের layer চেনে।
> OSI-তে Data Link layer Transport-এর কিছু জানে না। তেমনি ISP → router → CGNAT: প্রতিটা শুধু প্রতিবেশী চেনে।
> IP সীমিত ও টাকার; abstraction ও table ছাড়া ফুরিয়ে যেত।

---

## 9. Socket Programming — How Sockets Sit on Top of This

> এই ক্লাসে নতুন socket code নেই। কিন্তু **socket = IP + Port** (Module 2) — আর সেই IP-টা আসে **NIC** থেকে, সেই packet যায় **এই ক্লাসের network**-এর ওপর দিয়ে।
> সম্পূর্ণ TCP socket code ও lifecycle: [Module 2 – §7, §11](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md) এবং [Lab: Hello, Distributed System](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/Lab/Hello%2C%20Distributed%20System/README.md)।

### 9.1 Socket-এর পেছনে কী কী ঘটে (এই ক্লাসের চোখে)

| Socket call | OS ভেতরে কী করে | এই ক্লাসের ধারণা |
|-------------|-----------------|--------------------|
| `connect("198.51.100.7", 443)` | dst IP আমার network-এ? না → **default gateway** | Subnet mask + gateway (§6) |
| (প্রথম packet) | gateway-র MAC জানি না → **ARP** | ARP (§6.7) |
| source IP বাছাই | কোন **NIC**-এর IP? (গন্তব্যের পথ অনুযায়ী) | NIC ও IP (§5.7) |
| source port | OS-এর **ephemeral port** | Port (Module 2) |
| packet বানানো | segment → packet → frame | Encapsulation (§4.1) |
| বাইরে যাওয়া | home router **NAT** → ISP **CGNAT** → internet | NAT (§8) |

> **ফল:** server-এর কাছে আপনার socket-এর "remote address" আপনার private IP নয় — NAT-এর **public IP:port** (§8.2)।

### 9.2 নিজের NIC-গুলো Node.js দিয়ে দেখুন

```js
const os = require("node:os");
for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
  for (const a of addrs ?? []) {
    if (a.family !== "IPv4") continue;
    console.log(`${name}  mac=${a.mac}  ip=${a.address}  mask=${a.netmask}  cidr=${a.cidr}  loopback=${a.internal}`);
  }
}
```
→ বিস্তারিত ব্যাখ্যা [§13.4](#134-nic-listjs--আমার-nic-গুলো-দেখি)।

---

## 10. Connection Lifecycle — From Cable to Cache

একটা নতুন device নেটওয়ার্কে এসে প্রথম request পাঠানো পর্যন্ত:

| # | ধাপ | কে | কী ঘটে |
|:-:|-----|----|--------|
| 1 | **Link up** | NIC | তার/Wi-Fi সংযোগ; MAC আগে থেকেই আছে |
| 2 | **IP পাওয়া** | OS | IP, mask, default gateway সেট হয় (সাধারণত router/DHCP থেকে) |
| 3 | **DNS** | App/OS | `facebook.com` → IP |
| 4 | **Local না remote?** | OS | mask দিয়ে তুলনা |
| 5 | **ARP** | OS/NIC | পরের hop-এর MAC (cache না থাকলে) |
| 6 | **Frame পাঠানো** | NIC | L2 header + L3 + L4 + data → bits |
| 7 | **Hop-by-hop** | switch/router… | প্রতি hop-এ L2 নতুন, L3 অপরিবর্তিত |
| 8 | **NAT/CGNAT** | home router/ISP | private → public অনুবাদ, table-এ ম্যাপিং |
| 9 | **Server** | OS/App | decapsulation → app-এ data → response |
| 10 | **ফেরা** | সবাই | cache আছে → ARP নেই; NAT table উল্টো অনুবাদ |

```mermaid
stateDiagram-v2
    [*] --> LinkUp: NIC connected
    LinkUp --> Configured: IP + mask + gateway
    Configured --> Resolving: DNS name to IP
    Resolving --> Decide: same network?
    Decide --> ARP_Local: yes, next hop = destination
    Decide --> ARP_Gateway: no, next hop = default gateway
    ARP_Local --> Sending
    ARP_Gateway --> Sending
    Sending --> Hopping: frame leaves NIC
    Hopping --> Hopping: each router rewrites L2, keeps L3
    Hopping --> Delivered: decapsulation at server
    Delivered --> [*]
```

### ARP cache-এর জীবন

```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> Learning: ARP request sent
    Learning --> Cached: ARP reply received
    Cached --> Cached: reuse (no ARP delay)
    Cached --> Stale: IP/MAC changed or timeout
    Stale --> Learning: invalidate and ask again
```

---

## 11. Latency & RTT Analysis

### 11.1 কেন hop বাড়লে latency বাড়ে

| উৎস | ব্যাখ্যা |
|-----|----------|
| **Propagation** | দূরত্ব ÷ গতি (fiber ≈ 200,000 km/s) |
| **Per-hop processing** | প্রতি device packet পড়ে সিদ্ধান্ত নেয়। **উঁচু layer = বেশি কাজ** (L3 > L2 > L1) |
| **Queueing** | ভিড়ে অপেক্ষা |
| **ARP (প্রথমবার)** | cache না থাকলে প্রতি নতুন hop-এ এক্সট্রা round trip |
| **NAT/CGNAT** | table lookup ও rewrite |

```
RTT ≈ 2 × (Σ propagation + Σ per-hop processing + Σ queueing)  + (প্রথমবারের ARP/DNS/handshake)
```

### 11.2 First packet বনাম পরের packet — ARP-র দাম (আমাদের সিমুলেশন থেকে)

| | ARP request/reply জোড়া | মন্তব্য |
|---|:---------------------:|---------|
| **Request (প্রথম)** A → C | **2** (A→gateway, router→C) | cache খালি |
| **Response** C → A | **0** | সব cache তৈরি |

→ ক্লাসের কথা: *"ARP cache তৈরি থাকায় আর ARP করতে হবে না — কমিউনিকেশন অনেক দ্রুত।"* (দেখুন [§13.2](#132-packet-simjs--hop-by-hop-packet--arp-simulation)।)

### 11.3 কেন সব জায়গায় Router নয়?

- Router (L3) প্রতি packet-এ **IP পড়ে ও routing সিদ্ধান্ত** নেয়; Switch (L2) শুধু MAC table দেখে; Hub কিছুই বোঝে না।
- তাই **একই network-এর ভেতরে L2 (switch) যথেষ্ট** — router বসালে অকারণ latency।
- L2-তে যোগাযোগ **দ্রুততর** — সেজন্যই hop-এ MAC।

### 11.4 Hop সংখ্যা মাপা

```bash
tracert example.com        # Windows
traceroute example.com     # Linux/macOS
```
প্রতিটা লাইন = একটা router hop + তার RTT। (§18)

### 11.5 NAT-এর latency ও আচরণ

- অতিরিক্ত lookup/rewrite ≈ নগণ্য; কিন্তু **idle timeout**: NAT সংযোগ-ম্যাপিং কিছুক্ষণ চুপ থাকলে মুছে দেয় → লম্বা connection-এ **keepalive** দরকার (§21)।

---

## 12. Practical Labs

### 12.1 ক্লাসের optional labs (পোর্টালে আপলোড করা)

| Lab | কী শেখায় |
|-----|-----------|
| **Computer Network Fundamentals** | মৌলিক ধারণা |
| **ARP Fundamentals** | ARP request/reply/cache চোখে দেখা |
| **Layer 2, Layer 3, Layer 4 Traffic Forwarding Setup** | কোন layer-এ কীভাবে traffic forward হয় |
| **Routing between two subnets using a router** | দুই subnet-এর মাঝে router |

- **Virtual device** দিয়ে করা — packet-এর ভ্রমণ দেখা যায়।
- **Mandatory নয়** (roadmap/milestone অনুযায়ী পরে আসবে); ৫০% বুঝলেও ঠিক আছে।
- **প্র্যাকটিস টিপ (ক্লাস):** মাঝে ১টা নয়, **২–৩টা router** বসিয়ে ARP table ও packet travel সিমুলেট করুন; ARP table মুছে দেখুন — কেন hop MAC-ভিত্তিক বুঝবেন।

### 12.2 এই README-র অতিরিক্ত hands-on lab (৫টি)

| Lab | Script | শিখবেন | সময় |
|-----|--------|--------|------|
| **A** | `subnet-calc.js` | mask, network, broadcast, host range, local-or-remote | 15 মি. |
| **B** | `packet-sim.js` | ARP + hop-by-hop (ক্লাসের ঠিক উদাহরণ) | 20 মি. |
| **C** | `nat-sim.js` | NAT + CGNAT, একই private IP-র দুই বাড়ি | 15 মি. |
| **D** | `nic-list.js` | নিজের NIC, MAC, IP, CIDR | 5 মি. |
| **E** | OS commands | `arp -a`, `ipconfig/ip`, `traceroute` | 15 মি. |

### 12.3 Lab tasks

1. **(A)** `192.168.68.115/24` ও `/26`-এর network, broadcast, host range বের করুন; হাতে-হিসাবের সাথে মেলান।
2. **(A)** `10.1.1.22/24` এবং `10.9.9.44` — local না remote? কেন gateway লাগে?
3. **(A)** ৩০০ device-এর জন্য ন্যূনতম prefix কত? (উত্তর: `/23`)
4. **(B)** `packet-sim.js`-এ মাঝে আরও একটা router যোগ করুন (৩টা network); প্রতিটা hop-এর L2/L3 header ও ARP cache লিখুন।
5. **(B)** ARP cache মুছে (`arp = {A:{},R:{},C:{}}`) দ্বিতীয়বার request পাঠান — আবার কতবার ARP?
6. **(B)** C-র MAC বদলে দিন (stale cache) — কী হওয়া উচিত? আপনার সিমুলেশনে কীভাবে ধরবেন?
7. **(C)** তৃতীয় বাড়ি যোগ করুন (একই `192.168.68.15:4781`) — CGNAT table কী হয়?
8. **(C)** home router NAT-এ **idle timeout** (যেমন ৩০ সেকেন্ড) যোগ করুন; পুরোনো entry-র reply এলে কী করবে?
9. **(D)** আপনার NIC-গুলো দেখুন — কয়টা? loopback কোনটা? MAC লুকানো (virtual) কোনটা?
10. **(E)** `arp -a` চালিয়ে আপনার gateway-র MAC খুঁজুন; সেটা `ipconfig`/`ip route`-এর gateway IP-র সাথে মেলান।

---

## 13. Code Deep-Dive

> ⚠️ নিচের কোড **এই README-র অতিরিক্ত উদাহরণ** (ক্লাসের lab-এর নয়)। সবকটা **Node.js v24 / Windows**-এ চালিয়ে output যাচাই করা। কোনো dependency নেই।
> Documentation-এর জন্য RFC 5737 / RFC 6598-এর **নমুনা ঠিকানা** (`198.51.100.x`, `203.0.113.x`, `100.64.x.x`) ব্যবহার করা — বাস্তব কারো ঠিকানা নয়।

### 13.1 `subnet-calc.js` — Subnet calculator

```js
"use strict";
// Subnet calculator: mask, network, broadcast, host range, and "same network?" decision.
// Usage: node subnet-calc.js <ip>/<prefix> [otherIp]
const toInt = (ip) => ip.split(".").reduce((acc, o) => ((acc << 8) | Number(o)) >>> 0, 0);
const toIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
const maskOf = (prefix) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);
const bin = (ip) => ip.split(".").map((o) => Number(o).toString(2).padStart(8, "0")).join(".");

function describe(cidr) {
  const [ip, p] = cidr.split("/");
  const prefix = Number(p);
  const mask = maskOf(prefix);
  const network = (toInt(ip) & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  return {
    cidr, prefix, mask: toIp(mask), maskBinary: bin(toIp(mask)),
    networkBits: prefix, hostBits: 32 - prefix,
    network: toIp(network), broadcast: toIp(broadcast),
    totalAddresses: total, usableHosts: Math.max(total - 2, 0),
    firstHost: toIp(network + 1), lastHost: toIp(broadcast - 1),
    inSameNetwork: (other) => ((toInt(other) & mask) >>> 0) === network,
  };
}

const [cidr, other] = process.argv.slice(2);
if (!cidr) { console.error("usage: node subnet-calc.js <ip>/<prefix> [otherIp]"); process.exit(1); }
const d = describe(cidr);
console.log(`CIDR            ${d.cidr}`);
console.log(`Subnet mask     ${d.mask}   (${d.maskBinary})`);
console.log(`Network bits    ${d.networkBits}   Host bits ${d.hostBits}`);
console.log(`Network address ${d.network}`);
console.log(`Broadcast       ${d.broadcast}`);
console.log(`Host range      ${d.firstHost} - ${d.lastHost}`);
console.log(`Total addresses ${d.totalAddresses.toLocaleString("en-US")}   Usable hosts ${d.usableHosts.toLocaleString("en-US")}`);
if (other) {
  const same = d.inSameNetwork(other);
  console.log(`\nIs ${other} in this network?  ${same ? "YES -> deliver directly (ARP for it)" : "NO  -> send to the DEFAULT GATEWAY"}`);
}
```

**ব্যাখ্যা**

| Code | কী করে | কেন |
|------|--------|-----|
| `toInt` / `toIp` | `a.b.c.d` ↔ 32-bit integer | IP আসলে একটা 32-bit সংখ্যা; bit-ক্রিয়া সহজ |
| `maskOf(prefix)` | প্রথম `prefix`টা bit `1` | `0xffffffff << (32 − prefix)`; `>>> 0` দিয়ে unsigned |
| `network = ip & mask` | **AND** → host bit মুছে network পাওয়া | "network part" বের করার আসল উপায় |
| `broadcast = network \| ~mask` | সব host bit `1` | broadcast address |
| `2 ** (32 − prefix)` | মোট ঠিকানা | `/24` → 256 |
| `inSameNetwork` | `(other & mask) === network` | **ক্লাসের সিদ্ধান্ত:** local না gateway |
| `prefix === 0` special-case | JS-এ `<< 32` ভুল (32-এ মোড়ায়) | edge case |

**Output (আসল run):**
```text
CIDR            192.168.68.115/24
Subnet mask     255.255.255.0   (11111111.11111111.11111111.00000000)
Network bits    24   Host bits 8
Network address 192.168.68.0
Broadcast       192.168.68.255
Host range      192.168.68.1 - 192.168.68.254
Total addresses 256   Usable hosts 254

Is 192.168.68.200 in this network?  YES -> deliver directly (ARP for it)
```
আরও: `10.1.1.22/24` বনাম `10.9.9.44` → **NO → DEFAULT GATEWAY**; `/16` → 65,536 total / 65,534 usable; `103.100.0.0/20` → 4,096 total / 4,094 usable; `192.168.68.130/26` → network `.128`, broadcast `.191`, range `.129–.190`, 64/62; `/28` → 16/14; `/30` → 4/2; `/8` → 16,777,216 / 16,777,214।

> 💡 **দ্রষ্টব্য:** ক্লাসের "253" বনাম এখানে "254" — কারণ `.1` gateway একটা *convention*; calculator শুধু protocol-সংরক্ষিত `.0` ও `.255` বাদ দেয়।

### 13.2 `packet-sim.js` — hop-by-hop packet + ARP simulation

```js
"use strict";
// Hop-by-hop packet + ARP simulation (the class example): IP stays end-to-end, MAC changes every hop.
const toInt = (ip) => ip.split(".").reduce((a, o) => ((a << 8) | Number(o)) >>> 0, 0);
const sameNet = (a, b, prefix) => { const m = (0xffffffff << (32 - prefix)) >>> 0; return ((toInt(a) & m) >>> 0) === ((toInt(b) & m) >>> 0); };

// One entry per NIC. Each owner (host/router) has ONE ARP cache.
const arp = { A: {}, R: {}, C: {} };
const nics = [
  { owner: "A", name: "A",        ip: "10.1.1.22", prefix: 24, mac: "A1:A1", seg: "left",  gw: "10.1.1.1" },
  { owner: "R", name: "R-left",   ip: "10.1.1.1",  prefix: 24, mac: "F1:F1", seg: "left"  },
  { owner: "R", name: "R-right",  ip: "10.9.9.1",  prefix: 24, mac: "E1:E1", seg: "right" },
  { owner: "C", name: "C",        ip: "10.9.9.44", prefix: 24, mac: "C1:C1", seg: "right", gw: "10.9.9.1" },
];
const byIp = (seg, ip) => nics.find((n) => n.seg === seg && n.ip === ip);
const byMac = (seg, mac) => nics.find((n) => n.seg === seg && n.mac === mac);

function resolve(from, targetIp) {
  const cache = arp[from.owner];
  if (cache[targetIp]) { console.log(`    ARP cache HIT   ${from.name}: ${targetIp} -> ${cache[targetIp]}  (no ARP needed)`); return cache[targetIp]; }
  const target = byIp(from.seg, targetIp);
  console.log(`    ARP request     ${from.name} broadcasts: "who has ${targetIp}? tell ${from.ip} (${from.mac})"`);
  console.log(`    ARP reply       ${target.name} (unicast): "${targetIp} is at ${target.mac}"`);
  arp[target.owner][from.ip] = from.mac;      // the target learns the asker
  cache[targetIp] = target.mac;               // the asker learns the target
  return target.mac;
}
const frame = (l3s, l3d, l2s, l2d) => console.log(`    FRAME  L3 src=${l3s} dst=${l3d}  |  L2 src=${l2s} dst=${l2d}`);

function hostSend(src, dstIp) {
  const local = sameNet(src.ip, dstIp, src.prefix);
  const nextHop = local ? dstIp : src.gw;
  console.log(`  ${src.name}: dst ${dstIp} ${local ? "is in my network" : `is NOT in my /${src.prefix} -> use default gateway ${src.gw}`}`);
  const mac = resolve(src, nextHop);
  frame(src.ip, dstIp, src.mac, mac);
  return { dstIp, l3src: src.ip, arrivedAt: byMac(src.seg, mac) };
}
function routerForward(pkt) {
  const inNic = pkt.arrivedAt;
  console.log(`  ${inNic.name}: received, DROP old L2 header, read L3 dst ${pkt.dstIp}`);
  const out = nics.find((n) => n.owner === "R" && sameNet(n.ip, pkt.dstIp, n.prefix));
  console.log(`  R: dst is directly connected on ${out.name} (${out.ip}/${out.prefix}) -> build NEW L2 header`);
  const mac = resolve(out, pkt.dstIp);
  frame(pkt.l3src, pkt.dstIp, out.mac, mac);
  return { ...pkt, arrivedAt: byMac(out.seg, mac) };
}

const A = nics[0], C = nics[3];
console.log("== Request: A (10.1.1.22) -> C (10.9.9.44)   [all ARP caches empty]");
console.log("Hop 1"); let p = hostSend(A, C.ip);
console.log("Hop 2"); p = routerForward(p);
console.log(`  ${p.arrivedAt.name}: delivered ✔`);
console.log("\n== Response: C -> A   [caches already filled]");
console.log("Hop 1"); p = hostSend(C, A.ip);
console.log("Hop 2"); p = routerForward(p);
console.log(`  ${p.arrivedAt.name}: delivered ✔`);
console.log("\n== ARP caches now");
for (const [o, c] of Object.entries(arp)) console.log(`  ${o}: ${JSON.stringify(c)}`);
```

**ব্যাখ্যা**

| Code | কী করে | কেন (ক্লাসের কোন অংশ) |
|------|--------|------------------------|
| `nics[]` | প্রতিটা **NIC** আলাদা `ip`/`mac`/`seg` | "Router-এর যতগুলো network, ততগুলো NIC ও MAC" |
| `arp = {A,R,C}` | প্রতিটা **owner**-এর একটা cache | "ARP cache প্রতিটা host নিজে মেইনটেইন করে" |
| `sameNet` | mask দিয়ে local-or-remote | §6.6 সিদ্ধান্ত |
| `hostSend` | local হলে `dstIp`, নাহলে `gw`-কে next hop | "default gateway-তে পাঠাও" |
| `resolve` | cache hit? নাহলে **request (broadcast) → reply (unicast)** ও **দুই দিকে cache** | ARP-র ৫ ধাপ |
| `frame(...)` | L3 (`src/dst IP`) ও L2 (`src/dst MAC`) দেখায় | "IP অপরিবর্তিত, MAC প্রতি hop-এ নতুন" |
| `routerForward` | পুরোনো L2 ফেলে, L3 পড়ে, **নতুন L2** বানায় | "Router L2 header drop করে নতুন বসায়" |

**Output (আসল run):**
```text
== Request: A (10.1.1.22) -> C (10.9.9.44)   [all ARP caches empty]
Hop 1
  A: dst 10.9.9.44 is NOT in my /24 -> use default gateway 10.1.1.1
    ARP request     A broadcasts: "who has 10.1.1.1? tell 10.1.1.22 (A1:A1)"
    ARP reply       R-left (unicast): "10.1.1.1 is at F1:F1"
    FRAME  L3 src=10.1.1.22 dst=10.9.9.44  |  L2 src=A1:A1 dst=F1:F1
Hop 2
  R-left: received, DROP old L2 header, read L3 dst 10.9.9.44
  R: dst is directly connected on R-right (10.9.9.1/24) -> build NEW L2 header
    ARP request     R-right broadcasts: "who has 10.9.9.44? tell 10.9.9.1 (E1:E1)"
    ARP reply       C (unicast): "10.9.9.44 is at C1:C1"
    FRAME  L3 src=10.1.1.22 dst=10.9.9.44  |  L2 src=E1:E1 dst=C1:C1
  C: delivered ✔

== Response: C -> A   [caches already filled]
Hop 1
  C: dst 10.1.1.22 is NOT in my /24 -> use default gateway 10.9.9.1
    ARP cache HIT   C: 10.9.9.1 -> E1:E1  (no ARP needed)
    FRAME  L3 src=10.9.9.44 dst=10.1.1.22  |  L2 src=C1:C1 dst=E1:E1
Hop 2
  R-right: received, DROP old L2 header, read L3 dst 10.1.1.22
  R: dst is directly connected on R-left (10.1.1.1/24) -> build NEW L2 header
    ARP cache HIT   R-left: 10.1.1.22 -> A1:A1  (no ARP needed)
    FRAME  L3 src=10.9.9.44 dst=10.1.1.22  |  L2 src=F1:F1 dst=A1:A1
  A: delivered ✔

== ARP caches now
  A: {"10.1.1.1":"F1:F1"}
  R: {"10.1.1.22":"A1:A1","10.9.9.44":"C1:C1"}
  C: {"10.9.9.1":"E1:E1"}
```

**লক্ষ করুন:**
- **L3 `src/dst` দুই hop-এই এক** (`10.1.1.22 → 10.9.9.44`); **L2 প্রতি hop-এ আলাদা** (`A1:A1→F1:F1`, তারপর `E1:E1→C1:C1`)।
- A শুধু **gateway**-র MAC শেখে (`10.1.1.1 → F1:F1`) — C-র MAC **কখনো জানে না**।
- **ফিরতি পথে ARP শূন্য** — cache ভরা।
- শেষ cache-গুলো ক্লাসের বর্ণনার সাথে হুবহু মেলে (router A ও C দুটোই cache করেছে; C জেনেছে router-এর ডান MAC `E1:E1`)।

> ℹ️ **সীমাবদ্ধতা:** এটি শিক্ষামূলক মডেল — সরাসরি-সংযুক্ত দুই network ও একটা router। বাস্তব routing table, একাধিক router, TTL, ARP timeout, ICMP ইত্যাদি এখানে নেই (সেগুলো §12.3-এর টাস্কে বাড়ানো যায়)।

### 13.3 `nat-sim.js` — NAT + CGNAT

```js
"use strict";
// NAT + CGNAT simulation. Two homes use the SAME private address; the server never sees it.
// Uses documentation-only address ranges (RFC 5737 / RFC 6598) and valid ports (0-65535).
class Nat {
  constructor(name, outsideIp, firstPort) { this.name = name; this.outsideIp = outsideIp; this.next = firstPort; this.out = new Map(); this.back = new Map(); }
  outbound(ip, port) {                       // inside ip:port -> outside ip:port
    const key = `${ip}:${port}`;
    if (!this.out.has(key)) { const ext = `${this.outsideIp}:${this.next++}`; this.out.set(key, ext); this.back.set(ext, key); }
    return this.out.get(key);
  }
  inbound(ext) { return this.back.get(ext); } // outside ip:port -> inside ip:port
  table() { return [...this.out].map(([i, o]) => `    ${i.padEnd(22)} <-> ${o}`).join("\n"); }
}
const SERVER = "198.51.100.7:443";                         // the website (documentation range)
const homeA = new Nat("Home A router", "100.64.0.2", 50001); // ISP-side addresses (shared space 100.64.0.0/10)
const cafe  = new Nat("Cafe router",   "100.64.0.3", 50001);
const cgnat = new Nat("ISP CGNAT",     "203.0.113.10", 40001); // the ISP's real public IP

const clients = [
  { who: "Home PC  ", nat: homeA, ip: "192.168.68.15", port: 4781 },
  { who: "Home mob ", nat: homeA, ip: "192.168.68.7",  port: 8000 },
  { who: "Cafe PC  ", nat: cafe,  ip: "192.168.68.15", port: 4781 }, // SAME private ip:port as Home PC!
];
console.log(`Server ${SERVER}\n`);
const seenByServer = [];
for (const c of clients) {
  const l1 = c.nat.outbound(c.ip, c.port);     // level 1: home/cafe router
  const [ip1, p1] = l1.split(":");
  const l2 = cgnat.outbound(ip1, Number(p1));  // level 2: ISP CGNAT
  seenByServer.push(l2);
  console.log(`${c.who} ${c.ip}:${c.port}  --NAT-->  ${l1}  --CGNAT-->  ${l2}`);
}
console.log("\nNAT tables");
for (const n of [homeA, cafe, cgnat]) console.log(`  ${n.name}\n${n.table()}`);
console.log(`\nServer sees only: ${seenByServer.join(", ")}  (never 192.168.x.x)`);

const reply = seenByServer[2];                  // server replies to the cafe client
const mid = cgnat.inbound(reply);
const inner = cafe.inbound(mid);
console.log(`\nReply to ${reply} -> CGNAT -> ${mid} -> Cafe router -> ${inner}   (correct device)`);
```

**ব্যাখ্যা**

| Code | কী করে | কেন |
|------|--------|-----|
| `class Nat` | একটা NAT device: `out` (inside→outside) ও `back` (উল্টো) দুই map | ক্লাসের **NAT table** |
| `outbound(ip, port)` | নতুন হলে `outsideIp:নতুন-port` বরাদ্দ ও দুই map-এ লেখা; আগে থাকলে একই ম্যাপিং | একই connection-এ একই ম্যাপিং |
| `inbound(ext)` | reply-তে উল্টো খোঁজা | "NAT table দেখে ঠিক device ও port" |
| দুই-স্তর (`homeA`/`cafe` → `cgnat`) | home router-এর outside IP-ই CGNAT-এর inside | ক্লাসের **CGNAT = NAT-এর ওপর NAT** |
| Cafe PC = `192.168.68.15:4781` (Home PC-র মতোই) | ইচ্ছে করে **একই private ip:port** | "একই private IP থাকলেও কীভাবে কাজ করে?" |
| `100.64.x`, `203.0.113.10`, `198.51.100.7` | documentation / shared-space ঠিকানা | বাস্তব ঠিকানা এড়ানো |

**Output (আসল run):**
```text
Server 198.51.100.7:443

Home PC   192.168.68.15:4781  --NAT-->  100.64.0.2:50001  --CGNAT-->  203.0.113.10:40001
Home mob  192.168.68.7:8000  --NAT-->  100.64.0.2:50002  --CGNAT-->  203.0.113.10:40002
Cafe PC   192.168.68.15:4781  --NAT-->  100.64.0.3:50001  --CGNAT-->  203.0.113.10:40003

NAT tables
  Home A router
    192.168.68.15:4781     <-> 100.64.0.2:50001
    192.168.68.7:8000      <-> 100.64.0.2:50002
  Cafe router
    192.168.68.15:4781     <-> 100.64.0.3:50001
  ISP CGNAT
    100.64.0.2:50001       <-> 203.0.113.10:40001
    100.64.0.2:50002       <-> 203.0.113.10:40002
    100.64.0.3:50001       <-> 203.0.113.10:40003

Server sees only: 203.0.113.10:40001, 203.0.113.10:40002, 203.0.113.10:40003  (never 192.168.x.x)

Reply to 203.0.113.10:40003 -> CGNAT -> 100.64.0.3:50001 -> Cafe router -> 192.168.68.15:4781   (correct device)
```

**লক্ষ করুন:**
- **একই `192.168.68.15:4781`** দুই জায়গায় থাকলেও server-এর কাছে **তিনটা আলাদা `public IP:port`** — সংঘর্ষ নেই।
- তিন connection **একই public IP** `203.0.113.10` ভাগ করে; আলাদা **port** দিয়ে।
- Reply ঠিক **ক্যাফের PC**-তে ফিরেছে — দুই স্তরে উল্টো lookup।
- এটাই কেন **ISP ১০০ IP দিয়ে ১০,০০০ গ্রাহক** সামলাতে পারে।

> ⚠️ **সীমাবদ্ধতা:** শুধু outbound-ম্যাপিং; idle timeout, port exhaustion, protocol (TCP/UDP) পার্থক্য, inbound-connection (port forwarding) নেই। (§12.3 টাস্কে যোগ করুন।)

### 13.4 `nic-list.js` — আমার NIC-গুলো দেখি

```js
"use strict";
// List this machine's NICs: name, MAC, IPv4 address + netmask + CIDR, internal(loopback) flag.
const os = require("node:os");
for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
  for (const a of addrs ?? []) {
    if (a.family !== "IPv4") continue;
    console.log(`${name.padEnd(18)} mac=${a.mac}  ip=${a.address}  mask=${a.netmask}  cidr=${a.cidr}  loopback=${a.internal}`);
  }
}
```

| Code | কী করে | কেন |
|------|--------|-----|
| `os.networkInterfaces()` | OS-এর সব **NIC** ও ঠিকানা | "IP ও MAC NIC-র" — সরাসরি দেখুন |
| `a.mac` | NIC-র MAC | §5.7 |
| `a.address` / `a.netmask` / `a.cidr` | IP, mask, `ip/prefix` | §6.2 |
| `a.internal` | loopback (`127.0.0.1`) কিনা | loopback ডেটা বাইরের network-এ যায় না |
| `family !== "IPv4"` | IPv6 বাদ | ক্লাস IPv4-কেন্দ্রিক |

**Output:** আপনার মেশিনের নিজস্ব — প্রতিটা NIC এক লাইন, আর loopback লাইনে `loopback=true`। (এখানে নমুনা দেখানো হলো না, কারণ আসল output-এ নিজের MAC/IP থাকে — **কোথাও প্রকাশ করবেন না**।)
কোডটি আমরা চালিয়ে যাচাই করেছি (loopback সহ একাধিক লাইন ছাপা হয়েছে; আসল output এখানে দেখানো হয়নি)।

---

## 14. Step-by-Step Explanations

### 14.1 একটা request: আপনার PC থেকে Facebook পর্যন্ত (পূর্ণ যাত্রা)

| # | ধাপ | ব্যাখ্যা |
|:-:|-----|----------|
| 1 | App (Chrome) data বানায় | L7: HTTP request / JSON |
| 2 | DNS | `facebook.com` → server IP |
| 3 | OS: local না remote? | mask দিয়ে — remote → **default gateway** |
| 4 | **ARP** (cache না থাকলে) | gateway-র MAC |
| 5 | **Encapsulation** | data → segment (ports) → packet (src/dst IP) → frame (src/dst MAC) → bits |
| 6 | NIC → medium | Wi-Fi radio / voltage / আলো |
| 7 | Home **switch/AP** | MAC দেখে router-এ |
| 8 | Home **router** | L2 ফেলে, L3 পড়ে, **NAT** (private → ISP-side IP:port), নতুন L2 |
| 9 | ISP routers / **CGNAT** | প্রতি hop-এ L2 নতুন, L3 একই; CGNAT আরেক NAT |
| 10 | …অনেক router… | প্রতি hop ARP/MAC |
| 11 | Facebook-এর router/switch/NIC | decapsulation ⬆ |
| 12 | Server app | request প্রসেস, response |
| 13 | ফেরা | উল্টো পথ; NAT table উল্টো অনুবাদ; ARP cache আছে → দ্রুত |

### 14.2 ARP — ধাপে ধাপে (একই network)

1. A জানে `dstIP = 192.168.68.125` (নিজের network-এ), MAC জানে না।
2. A **ARP request** (broadcast) ছাড়ে — "কার IP `.125`? আমার IP `.115`, MAC `A1:A1`।"
3. সবাই পায়; যার IP মেলে (B) সে দেখে "আমাকেই খুঁজছে"।
4. B **cache**-এ লেখে `.115 → A1:A1`; **unicast reply** পাঠায় (`B1:B1`)।
5. A **cache**-এ লেখে `.125 → B1:B1`।
6. A **আসল frame** পাঠায় (`A1:A1 → B1:B1`)।
7. ফিরতি: src/dst উল্টে।

### 14.3 Subnet হিসাব — হাতে-কলমে (`192.168.68.115/24`)

1. mask = `255.255.255.0` = `11111111.11111111.11111111.00000000`।
2. network = IP **AND** mask = `192.168.68.0`।
3. broadcast = network-এর সব host bit `1` = `192.168.68.255`।
4. host range = `.1` – `.254` → **254** usable।
5. `192.168.68.200` কি একই network? `200 & 0 = 0` → network `192.168.68.0` ✔ হ্যাঁ।
6. `192.168.67.9`? তৃতীয় অংশ `67 ≠ 68` ✘ না → gateway।

### 14.4 NAT table কীভাবে ভরে

1. Home PC `192.168.68.15:4781` → Facebook-এ প্রথম packet পাঠায়।
2. Router দেখে এই (ip, port) নতুন → নতুন outside port বরাদ্দ (`P1`), table-এ লেখে।
3. Packet-এর src `192.168.68.15:4781` → `<router public/ISP-side IP>:P1`।
4. Reply `…:P1`-এ এলে router table দেখে `192.168.68.15:4781`-এ ফেরত দেয়।
5. ISP-তে CGNAT একই কাজ আরেকবার।

---

## 15. Sequence Diagrams

### 15.1 Hub বনাম Switch

```mermaid
sequenceDiagram
    participant B as B (sender)
    participant H as Hub (L1)
    participant S as Switch (L2)
    participant A as A (target)
    participant X as X (others)
    rect rgb(250,235,225)
    Note over B,X: Hub — L1, MAC বোঝে না
    B->>H: frame (dst = A)
    H->>A: copy ✔ (MAC মেলে — গ্রহণ)
    H->>X: copy ✘ (MAC মেলে না — ফেলে দেয়)
    end
    rect rgb(225,245,230)
    Note over B,X: Switch — L2, MAC দেখে
    B->>S: frame (dst = A)
    S->>A: শুধু A-কে
    end
```

### 15.2 ARP (একই network)

```mermaid
sequenceDiagram
    participant A as Host A (192.168.68.115 / A1:A1)
    participant N as Network (broadcast)
    participant B as Host B (192.168.68.125 / B1:B1)
    A->>N: ARP Request (broadcast): who has .125? tell .115 / A1:A1
    N->>B: delivered to all; only B matches
    Note over B: cache: .115 → A1:A1
    B-->>A: ARP Reply (unicast): .125 is at B1:B1
    Note over A: cache: .125 → B1:B1
    A->>B: DATA  (L3 .115→.125 | L2 A1:A1→B1:B1)
    B-->>A: reply (src/dst উল্টে)
```

### 15.3 দুই network, মাঝে router

```mermaid
sequenceDiagram
    participant A as A 10.1.1.22 (A1:A1)
    participant RL as Router left NIC 10.1.1.1 (F1:F1)
    participant RR as Router right NIC 10.9.9.1 (E1:E1)
    participant C as C 10.9.9.44 (C1:C1)
    Note over A: 10.9.9.44 আমার /24-এ নেই → gateway 10.1.1.1
    A->>RL: ARP: who has 10.1.1.1?
    RL-->>A: F1:F1
    A->>RL: L3 10.1.1.22→10.9.9.44 | L2 A1:A1→F1:F1
    Note over RL,RR: পুরোনো L2 ফেলে, নতুন L2 বানায়
    RR->>C: ARP: who has 10.9.9.44?
    C-->>RR: C1:C1
    RR->>C: L3 10.1.1.22→10.9.9.44 (অপরিবর্তিত) | L2 E1:E1→C1:C1
    C-->>RR: L3 10.9.9.44→10.1.1.22 | L2 C1:C1→E1:E1
    RL-->>A: L3 10.9.9.44→10.1.1.22 | L2 F1:F1→A1:A1
```

### 15.4 NAT + CGNAT

```mermaid
sequenceDiagram
    participant P as Home PC 192.168.68.15:4781
    participant R as Home router (NAT)
    participant G as ISP CGNAT
    participant S as Server (public)
    P->>R: src 192.168.68.15:4781 → server
    R->>G: src 100.64.0.2:50001 (NAT table #1)
    G->>S: src 203.0.113.10:40001 (CGNAT table #2)
    S-->>G: dst 203.0.113.10:40001
    G-->>R: dst 100.64.0.2:50001
    R-->>P: dst 192.168.68.15:4781
```

### 15.5 পুরো যাত্রা (DNS + ARP + NAT + server)

```mermaid
sequenceDiagram
    autonumber
    participant U as Your PC
    participant D as DNS
    participant GW as Home router (gateway + NAT)
    participant ISP as ISP / CGNAT
    participant F as Facebook server
    U->>D: DNS query (facebook.com)  [via gateway]
    D-->>U: server IP
    U->>GW: ARP gateway MAC (প্রথমবার)
    U->>GW: frame (L3 → server IP | L2 → gateway MAC)
    GW->>ISP: NAT → ISP-side IP:port, নতুন L2
    ISP->>F: CGNAT → public IP:port, … hop-by-hop …
    F-->>ISP: response
    ISP-->>GW: উল্টো NAT
    GW-->>U: উল্টো NAT, L2 → আপনার MAC
```

---

## 16. Mermaid Diagrams (Architecture, State, Flow)

### 16.1 Device ladder

```mermaid
flowchart LR
    R1["Repeater (L1)<br/>signal জোরালো"] --> H["Hub (L1)<br/>সবাইকে spray"] --> B["Bridge (L2)<br/>MAC দেখে ফিল্টার"] --> SW["Switch (L2)<br/>Hub + Bridge"] --> RT["Router (L3)<br/>IP দেখে network জোড়ে"]
    style R1 fill:#fde,stroke:#a55
    style H fill:#fde,stroke:#a55
    style B fill:#def,stroke:#55a
    style SW fill:#def,stroke:#55a
    style RT fill:#dfd,stroke:#5a5
```

### 16.2 দুই network + router (ক্লাসের চিত্র)

```mermaid
flowchart LR
    subgraph L["Left network 10.1.1.0/24"]
      A["A<br/>10.1.1.22<br/>A1:A1"]
    end
    subgraph R["Router (L3)"]
      RL["NIC left<br/>10.1.1.1 · F1:F1"]
      RR["NIC right<br/>10.9.9.1 · E1:E1"]
    end
    subgraph Rt["Right network 10.9.9.0/24"]
      C["C<br/>10.9.9.44<br/>C1:C1"]
    end
    A <-->|"Hop 1: MAC A1:A1 → F1:F1"| RL
    RL --- RR
    RR <-->|"Hop 2: MAC E1:E1 → C1:C1"| C
```

### 16.3 IP vs MAC কোথায় বদলায়

```mermaid
flowchart LR
    S["Source<br/>IP: 10.1.1.22"] -- "L2: A1:A1→F1:F1" --> R1["Router"] -- "L2: E1:E1→C1:C1" --> D["Dest<br/>IP: 10.9.9.44"]
    N1["L3 (IP) packet-এ সারাক্ষণ:<br/>src 10.1.1.22 → dst 10.9.9.44<br/>— অপরিবর্তিত —"]
    N2["L2 (MAC) প্রতি hop-এ নতুন"]
    R1 -.-> N1
    R1 -.-> N2
```

### 16.4 IP ঠিকানা বণ্টনের স্তর

```mermaid
flowchart TD
    IANA["IANA / ICANN<br/>(বিশ্বব্যাপী নিয়ন্ত্রণ)"] --> RIR["RIR — যেমন APNIC (এশিয়া-প্যাসিফিক)"]
    RIR --> ISP["ISP — IP block (যেমন /20 = 4,096 public IP)"]
    ISP --> CG["CGNAT (১০০ IP → ১০,০০০ গ্রাহক)"]
    ISP --> DED["Dedicated IP (অতিরিক্ত টাকায়, CGNAT-এর বাইরে)"]
    CG --> HOME["Home router (NAT) → private IPs"]
```

### 16.5 নেটওয়ার্ক hierarchy

```mermaid
flowchart TD
    Internet(("🌍 Internet")) --- ISP["ISP routers + CGNAT"]
    ISP --- H1["Home A router (NAT)"]
    ISP --- H2["Cafe router (NAT)"]
    H1 --- A1["PC 192.168.68.15"]
    H1 --- A2["Phone 192.168.68.7"]
    H2 --- B1["PC 192.168.68.15"]
```

### 16.6 Troubleshooting flow — "ইন্টারনেট কাজ করছে না"

```mermaid
flowchart TD
    S["ইন্টারনেট নেই"] --> Q1{"নিজের NIC-তে IP আছে?<br/>(ipconfig / ip addr)"}
    Q1 -- না --> F1["DHCP/Wi-Fi/তার সমস্যা"]
    Q1 -- হ্যাঁ --> Q2{"Gateway-তে ping যায়?"}
    Q2 -- না --> F2["mask/gateway ভুল; switch/AP সমস্যা; ARP"]
    Q2 -- হ্যাঁ --> Q3{"৮.৮.৮.৮-এ ping যায়?"}
    Q3 -- না --> F3["ISP/NAT/route সমস্যা"]
    Q3 -- হ্যাঁ --> Q4{"নাম resolve হয়? (nslookup)"}
    Q4 -- না --> F4["DNS সমস্যা"]
    Q4 -- হ্যাঁ --> F5["Application / TLS / firewall"]
```

---

## 17. Hands-On Examples

### 17.1 Example 1 — Subnet হিসাব
```bash
node subnet-calc.js 192.168.68.115/24 192.168.68.200   # একই network
node subnet-calc.js 10.1.1.22/24 10.9.9.44             # ভিন্ন → gateway
node subnet-calc.js 192.168.68.130/26                  # 64 ঠিকানা, 62 usable
node subnet-calc.js 103.100.0.0/20                     # ISP-style block: 4,096
```
**লক্ষ করুন:** ক্লাসের `/24`→256, `/16`→65,536, `/20`→4,096; আর কেন usable = মোট − 2।

### 17.2 Example 2 — Packet ও ARP
```bash
node packet-sim.js
```
**লক্ষ করুন:** (১) L3 অপরিবর্তিত, L2 প্রতি hop-এ নতুন; (২) প্রথম request-এ ২ ARP, ফিরতিতে ০; (৩) শেষের ARP cache।

### 17.3 Example 3 — NAT / CGNAT
```bash
node nat-sim.js
```
**লক্ষ করুন:** একই private `192.168.68.15:4781`; server-এর চোখে আলাদা port।

### 17.4 Example 4 — নিজের নেটওয়ার্ক পরীক্ষা (OS tools)

```bash
# Linux/macOS                       # Windows
ip addr        # NIC, IP, MAC       ipconfig /all
ip route       # default gateway    route print
ip neigh       # ARP cache          arp -a
```
1. আপনার **IP, mask, gateway** লিখুন → `/prefix` বের করুন।
2. gateway-র MAC `arp -a`-তে আছে? (gateway-তে একবার `ping` করার পর দেখুন)
3. ব্রাউজারে "what is my IP" দেখে **public IP** আর আপনার **private IP** তুলনা করুন — NAT ধারণা পরিষ্কার হবে।
4. কেউ পাশে `192.168.x.x` ব্যবহার করলে তার public IP আপনার থেকে আলাদা কিনা (বাসা বনাম মোবাইল ডেটা)।

> 🔒 নিজের MAC/IP/gateway output **কোথাও (GitHub/screenshot) প্রকাশ করবেন না।**

### 17.5 Example 5 — Wireshark (উন্নত, ঐচ্ছিক)
`arp` filter দিয়ে দেখুন: *Who has …? Tell …* (request) ও *… is at …* (reply)। Ethernet header-এর `Source/Destination` MAC এবং IP header-এর `Source/Destination` পাশাপাশি দেখে বুঝুন কোনটা hop-এ বদলায়।

---

## 18. Terminal Command Breakdown

| Command | কী করে | বিস্তারিত |
|---------|--------|-----------|
| `ipconfig /all` (Win) · `ip addr` (Linux) · `ifconfig` (macOS) | NIC, **IP, mask, gateway, MAC** | ক্লাসের "তিনটা জিনিস" |
| `ip route` (Linux) · `route print` (Win) · `netstat -rn` | **routing table**, default gateway | `default via <gateway>` |
| `arp -a` (সব OS) · `ip neigh` (Linux) | **ARP cache** দেখায় | `IP ↔ MAC` টেবিল |
| `ping <gateway>` | gateway পর্যন্ত পৌঁছানো ও **RTT** | `-c 4` (Linux/macOS) · `-n 4` (Windows) |
| `traceroute <host>` (Linux/macOS) · `tracert <host>` (Win) | প্রতিটা **router hop** ও সময় | hop-by-hop পথ চোখে দেখা |
| `nslookup <name>` · `dig <name>` | **DNS** lookup | `dig +short` |
| `nc -zv <host> <port>` | port খোলা কিনা | transport-স্তর পরীক্ষা |
| `curl -I <url>` · `curl -v <url>` | HTTP header / verbose | application-স্তর |
| `node subnet-calc.js …` | subnet হিসাব | §13.1 |
| `node packet-sim.js` · `node nat-sim.js` | সিমুলেশন | §13.2, §13.3 |
| `node nic-list.js` | NIC তালিকা | §13.4 |

> **Windows:** PowerShell-এ `curl` = `Invoke-WebRequest` → `curl.exe` ব্যবহার করুন। `ip`/`ss` নেই → `ipconfig`/`netstat`।
> ⚠️ উপরের OS command-গুলো **ব্যাখ্যা** — আমরা এখানে সেগুলোর output চালাইনি (কারণ আসল output-এ আপনার নিজস্ব IP/MAC থাকে)। §13-এর Node scripts চালিয়ে যাচাই করা।

---

## 19. Common Errors & Fixes

| # | Symptom | সম্ভাব্য কারণ | সমাধান |
|---|---------|---------------|--------|
| 1 | **IP conflict** ("IP address conflict") | দুই device-এ একই IP | একটার IP বদলান; DHCP reservation |
| 2 | LAN-এর device পায়, ইন্টারনেট পায় না | **default gateway** ভুল/নেই | gateway = router IP; `ip route` / `ipconfig` |
| 3 | নিজের network-এর কিছু device-এ পৌঁছানো যায় না | **subnet mask ভুল** (যেমন একজনে `/24`, আরেকজনে `/25`) | সবার mask এক করুন |
| 4 | নাম দিয়ে পায় না, IP দিয়ে পায় | **DNS** সমস্যা | `nslookup`; DNS server বদলান |
| 5 | একসময় কাজ করত, এখন সেই device-এ পৌঁছায় না | **ARP cache stale** / IP বদলে গেছে | cache মুছুন (`arp -d` / `ip neigh flush`), আবার চেষ্টা |
| 6 | Duplicate/অস্বাভাবিক MAC | virtual NIC/VM clone | MAC regenerate |
| 7 | বাসার PC-তে host করা site বাইরে থেকে খোলে না | **CGNAT** বা router-এ port forwarding নেই / dynamic IP | public IP আছে কিনা দেখুন; port forward; dedicated IP |
| 8 | Public IP আজ একটা, কাল আরেকটা | **dynamic public IP** | Dedicated IP / DDNS |
| 9 | ক্যাফেতে/অফিসে নিজের `192.168.x.x` অন্যের সাথে মিলে গেছে | private range ওভারল্যাপ (VPN-এ বড় সমস্যা) | ভিন্ন private range বাছুন |
| 10 | লম্বা connection (SSH/WebSocket) হঠাৎ কাটে | **NAT idle timeout** | TCP keepalive / heartbeat |
| 11 | অনেক connection খুলতেই NAT-এর পেছনে নতুন connection ব্যর্থ | **NAT port exhaustion** | connection pooling/reuse; বেশি public IP |
| 12 | hub-ভিত্তিক network ধীর | সব traffic spray (collision/ভিড়) | switch ব্যবহার |
| 13 | Broadcast ঝড় (network ধীর/বন্ধ) | L2 loop / অনেক বড় broadcast domain | STP; VLAN/subnet ছোট করুন |
| 14 | ভুল MAC-এ packet যাচ্ছে (ARP spoofing সন্দেহ) | আক্রমণ বা ভুল কনফিগ | dynamic ARP inspection; static ARP; সুরক্ষিত L2 |
| 15 | Router-এর পরে নতুন subnet-এ পৌঁছায় না | routing/route নেই | route যোগ; gateway ও mask যাচাই |

### 🧯 নিচ থেকে উপরে debug (ক্লাসের layer-ধারণা কাজে লাগিয়ে)

```
L1  NIC/তার/Wi-Fi চালু?                      → link light, ipconfig
L2  MAC/ARP ঠিক? gateway-র MAC আছে?          → arp -a / ip neigh
L3  IP, mask, gateway ঠিক? route আছে?         → ip addr, ip route, ping gateway, traceroute
L4  port খোলা?                                → nc -zv
L7  DNS/HTTP/TLS ঠিক?                         → nslookup, curl -v
```

---

## 20. Interview Questions (Beginner → Advanced)

### 🟢 Beginner

**Q1. NIC কী? MAC address কার — device-এর না NIC-র?**
**A:** NIC (Network Interface Card) হলো ভৌত hardware যা device-কে network-এ যুক্ত করে। MAC **NIC-র**; ২টা NIC থাকলে ২টা MAC। NIC বদলালে MAC বদলায়।

**Q2. IP আর MAC-এর পার্থক্য?**
**A:** IP = logical, network বদলালে বদলায়, **চূড়ান্ত গন্তব্য** চেনায় (L3)। MAC = physical, NIC-র সাথে স্থির, **পরের hop** চেনায় (L2)।

**Q3. Hub, Switch, Router — কে কোন layer?**
**A:** Hub **L1**, Switch **L2** (MAC), Router **L3** (IP)। Repeater L1, Bridge L2।

**Q4. Hub কেন "spray" করে?**
**A:** Hub L1 — MAC/IP পড়তে পারে না; আসা signal সব port-এ পাঠায়। শুধু MAC-মেলা device গ্রহণ করে।

**Q5. Default gateway কী?**
**A:** গন্তব্য IP নিজের network-এ না থাকলে packet যেখানে ডিফল্টভাবে যায় — সাধারণত router-এর IP।

**Q6. Subnet mask কী করে?**
**A:** IP-র কোন অংশ network, কোন অংশ host তা বলে। `255.255.255.0` (`/24`) = প্রথম ২৪ bit network।

**Q7. `/24`-এ কয়টা IP? Usable কয়টা?**
**A:** 2⁸ = 256 মোট; `.0` (network) ও `.255` (broadcast) বাদে **254 usable**।

**Q8. Public ও Private IP?**
**A:** Public — বিশ্বে unique, ইন্টারনেটে routable। Private (`10/8`, `172.16/12`, `192.168/16`) — শুধু নিজের network-এ unique; দুই বাসার একই হতে পারে।

**Q9. TCP আগে এলো না UDP?**
**A:** TCP আগে (military-র accuracy/consistency প্রয়োজনে, ছোট text data)। UDP পরে — video/audio/streaming-এর গতির জন্য।

### 🟡 Intermediate

**Q10. ARP কীভাবে কাজ করে?**
**A:** Sender জানে dst IP, MAC না। **ARP request (broadcast)** — "কার IP X? আমি IP Y/MAC M।" যার IP মেলে সে **unicast reply**-এ নিজের MAC দেয় (এবং asker-এর IP→MAC cache করে)। Sender cache-এ লেখে, তারপর আসল frame পাঠায়।

**Q11. ARP cache stale হলে কী হয়?**
**A:** ভুল MAC-এ গেলে target packet drop করে; sender ACK না পেয়ে cache invalidate করে নতুন ARP request পাঠায়। (বাস্তবে entry timeout-এও মেয়াদ হারায়।)

**Q12. IP থাকতেও MAC কেন লাগে?**
**A:** IP চূড়ান্ত গন্তব্যের, কিন্তু প্রতি লাফ NIC→NIC; মাঝের router-এর IP packet-এ থাকে না। প্রতি hop-এ MAC দিয়ে পরের device-এ পৌঁছায়; L2-তে যোগাযোগ দ্রুত।

**Q13. Router-এ packet গেলে L2 ও L3 header-এর কী হয়?**
**A:** পুরোনো **L2 header ফেলে** দেয়; **L3 পড়ে** (dst IP দেখে routing); নতুন hop-এর জন্য **নতুন L2** (নিজের outgoing NIC-র MAC → পরের hop-এর MAC)। **L3 অপরিবর্তিত** (NAT ছাড়া)।

**Q14. Host কীভাবে বোঝে destination local না remote?**
**A:** `(my IP AND mask) == (dst IP AND mask)`? হ্যাঁ → সরাসরি (ARP dst-এর জন্য); না → default gateway (ARP gateway-র জন্য)।

**Q15. কেন সব জায়গায় router/L3 device বসানো হয় না?**
**A:** উঁচু layer = বেশি processing = বেশি latency; একই network-এ L2 যথেষ্ট ও দ্রুত।

**Q16. Switch বনাম Hub?**
**A:** Hub সবাইকে spray; Switch MAC দেখে শুধু নির্দিষ্ট port-এ। Switch = Hub + Bridge-এর কাজ।

**Q17. NAT কীভাবে কাজ করে?**
**A:** Router private `IP:port`-কে নিজের public (বা ISP-side) `IP:নতুন port`-এ অনুবাদ করে NAT table-এ রাখে; reply-তে উল্টো অনুবাদ। বাইরের server private IP দেখে না।

**Q18. Public IP আর Dedicated IP-র পার্থক্য?**
**A:** Public = ওই মুহূর্তে unique (dynamic হতে পারে)। Dedicated = স্থায়ীভাবে আপনার। বাসায় website host করতে লাগে (DNS-এ স্থির IP)।

### 🔴 Advanced

**Q19. CGNAT কী ও কেন? তার সমস্যা?**
**A:** ISP-র public IP কম, গ্রাহক বেশি → ISP-র স্তরে আরেক NAT। অনেক গ্রাহক এক public IP ভাগ করে। সমস্যা: ইনবাউন্ড সংযোগ (host/port forward) অসম্ভব, **IP-ভিত্তিক rate limit/ban/geolocation অন্যায্য** (অনেক user এক IP), peer-to-peer কঠিন, log-এ ব্যবহারকারী শনাক্তে NAT log লাগে।

**Q20. একই `192.168.68.15:4781` দুই জায়গায় থাকলে সংঘর্ষ হয় না কেন?**
**A:** প্রতিটা NAT আলাদা outside `IP:port` বরাদ্দ করে; server দেখে (public IP, ভিন্ন port)। reply-তে উল্টো table। আমাদের `nat-sim.js` তিনটা আলাদা mapping দেখিয়েছে।

**Q21. Broadcast domain বনাম collision domain?**
**A:** Hub-এ সব port **এক collision domain**; switch প্রতি port-কে আলাদা collision domain বানায়। **Broadcast domain** switch পেরোয় (ARP broadcast সবাই পায়); **router** broadcast domain ভাগ করে। (ক্লাসে নাম আসেনি — গুরুত্বপূর্ণ বর্ধিত ধারণা।)

**Q22. VLAN কী এবং কেন?**
**A:** একটা ভৌত switch-কে একাধিক logical L2 network-এ ভাগ করা — broadcast domain ছোট, নিরাপত্তা/বিচ্ছিন্নতা। VLAN-এর মধ্যে যেতে router (L3) লাগে।

**Q23. ARP spoofing কী ও প্রতিরোধ?**
**A:** আক্রমণকারী ভুয়া ARP reply দিয়ে অন্যের IP-কে নিজের MAC-এ বেঁধে traffic আটকায় (MITM)। প্রতিরোধ: Dynamic ARP Inspection, static ARP (গুরুত্বপূর্ণ জায়গায়), port security, **TLS** (এনক্রিপ্ট)।

**Q24. DHCP কী? ডিভাইস IP কীভাবে পায়?**
**A:** DHCP server (সাধারণত router) device-কে IP, mask, gateway, DNS দেয় (lease)। (ক্লাসে "OS IP বসায়" বলা হয়েছে; DHCP তার পদ্ধতি।)

**Q25. IPv4 ফুরিয়ে যাওয়ার সমাধান কী?**
**A:** NAT/CGNAT (সাময়িক), **IPv6** (128-bit, প্রায় অসীম, NAT ছাড়াই end-to-end), সঠিক subnetting।

**Q26. `/20` block দিয়ে ISP কয়টা গ্রাহক সামলায়?**
**A:** 2¹² = 4,096 public IP। CGNAT দিয়ে প্রতিটা IP বহু গ্রাহককে ভাগ করা যায় — তাই ১০০ IP-তে ১০,০০০ গ্রাহক সম্ভব।

**Q27. routing table কীভাবে কাজ করে? (ক্লাসে "পরে")**
**A:** Router প্রতিটা packet-এর dst IP-কে routing table-এর **longest prefix match**-এ মেলায়, তারপর next-hop ও outgoing interface ঠিক করে। বাস্তবে routing protocol (OSPF, BGP) table ভরে।

### 🏗️ System Design Interview Perspective

**Q28. "Facebook খুললে কী কী ঘটে?" — পূর্ণ যাত্রা বলুন।**
**A (কাঠামো):** DNS → local/remote সিদ্ধান্ত (mask) → ARP (gateway MAC) → encapsulation (ports, IPs, MAC) → NIC/signal → home router (L2 নতুন, NAT) → ISP routers/CGNAT (প্রতি hop-এ MAC বদলায়, IP একই) → Facebook-এর LB/server (decapsulation) → response উল্টো পথে (cache, NAT table)। *প্রতিটা তীর = network call = latency + failure ঝুঁকি।*

**Q29. AWS VPC-তে এই ধারণাগুলো কোথায়?**
**A:** VPC = আপনার private network (CIDR, যেমন `10.0.0.0/16`); **subnet** = `/24`-এর মতো ভাগ; **route table** = router-এর routing; **Internet Gateway** = ইন্টারনেটে বের হওয়ার পথ; **NAT Gateway** = private subnet-এর instance-কে outbound ইন্টারনেট (NAT); **Security Group/NACL** = L3/L4 firewall; **public subnet** = IGW-তে route আছে; **private subnet** = নেই।

**Q30. IP দিয়ে rate-limit করলে CGNAT/NAT-এর কী সমস্যা? সমাধান?**
**A:** এক public IP-র পেছনে হাজার user → একজনের অপরাধে সবাই block / সীমা অন্যায্য। সমাধান: user/session/API-key ভিত্তিক limit, `X-Forwarded-For`/proxy header সতর্কভাবে, device fingerprint, ক্রমবর্ধমান কঠোরতা; IP-কে শুধু একটা সংকেত ধরুন।

**Q31. WebSocket/long-lived connection NAT-এর পেছনে কীভাবে টিকিয়ে রাখবেন?**
**A:** NAT idle timeout এড়াতে **heartbeat/ping** বা TCP keepalive (নিয়মিত); reconnect + backoff; server-এ idle timeout NAT-এর চেয়ে বেশি/কম হিসাব করে সেট।

**Q32. Load balancer L4 না L7 — আর এই ক্লাসের সাথে সম্পর্ক?**
**A:** ক্লাসের মূল নীতি: device **কত layer পর্যন্ত** পড়ে। L4 LB: IP+port দেখে (দ্রুত, যেকোনো TCP/UDP)। L7 LB: HTTP path/header দেখে (routing, TLS termination)। উঁচু layer = বেশি processing = বেশি latency।

**Q33. একই AZ/subnet-এ service রাখলে latency কম কেন?**
**A:** কম hop, কম router (L3) — বেশিরভাগ L2/switch-এর ভেতরে; propagation কম; তাই ভিন্ন region/AZ-এর তুলনায় RTT কম।

---

## 21. System Design Connections

### 21.1 Networking → System Design মানচিত্র

| এই ক্লাসের ধারণা | System design সিদ্ধান্ত |
|-------------------|--------------------------|
| Subnet / CIDR / `/24` | **VPC / subnet** পরিকল্পনা (কত IP লাগবে, ভবিষ্যতে বাড়ার জায়গা) |
| Default gateway / routing | **Route table**, Internet/NAT Gateway |
| Router L3, switch L2 | কত hop; কম hop = কম latency (একই AZ/region) |
| L1/L2/L3 → L4/L7 | **L4 vs L7 Load Balancer** |
| NAT / CGNAT | NAT Gateway খরচ/ক্ষমতা; **IP-ভিত্তিক logic** (rate limit, allowlist, geo) |
| Dynamic vs Dedicated IP | **Elastic IP / static IP**, DNS record, failover |
| ARP/MAC (L2) | একই L2-এর ভেতরে failover (VRRP/keepalived), container/overlay নেটওয়ার্ক |
| Layering | abstraction: প্রতিটা component প্রতিবেশী চেনে — microservice-এও একই দর্শন |
| Latency per hop | latency budget (প্রতি hop-এর বাজেট); [Module 2 §9](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md) |
| Stateless network | LB-র পেছনে stateless service; health check |

### 21.2 AWS-এর সাথে ম্যাপিং (course: *…with AWS*)

| ধারণা | AWS |
|-------|-----|
| Private network | **VPC** (CIDR block) |
| `/24`-সদৃশ ভাগ | **Subnet** (public / private) |
| Router + routing table | **Route table**, **Internet Gateway** |
| NAT (outbound only) | **NAT Gateway** |
| Dedicated public IP | **Elastic IP** |
| L3/L4 firewall | **Security Group**, **NACL** |
| L4 / L7 LB | **NLB** / **ALB** |
| DNS | **Route 53** |
| ISP-পর্যায়ের public IP বণ্টন | IANA → RIR → AWS (AWS নিজেই বড় block ধরে) |

> ক্লাসের কথা: *"AWS/GCP/Azure ভেতরে private IP আর সীমিত public IP দিয়ে বিশাল নেটওয়ার্ক স্কেল করে।"*

### 21.3 কেন এই ক্লাস "Distributed Systems" section-এর শুরুতে?

Distributed system মানে অনেক node নেটওয়ার্কে কথা বলছে। এই ক্লাস দেখাল **নেটওয়ার্ক নিজেই একটা distributed system**: অনেক স্বাধীন device (switch, router, NAT) — প্রত্যেকের নিজস্ব **table (state)**, প্রত্যেকে শুধু প্রতিবেশী চেনে, **partial failure** (একটা router মরলে পথ বদলায়), **latency** প্রতি hop-এ। (Consistency ও failure model পরের ক্লাসগুলোতে।)

### 21.4 Failure-এর চোখে এই নেটওয়ার্ক

| কী ফেল | প্রভাব | সমাধান |
|--------|--------|--------|
| একটা switch | তার সব device বিচ্ছিন্ন | redundancy, দুই switch |
| gateway/router | সব বাইরের যোগাযোগ বন্ধ | দুই router (VRRP), multi-AZ |
| ARP cache stale | কিছু packet drop → retry | ARP timeout/invalidate |
| NAT table ভরে গেল | নতুন connection ব্যর্থ | বেশি public IP, pooling |
| CGNAT/ISP সমস্যা | বহু গ্রাহক একসাথে ডাউন | ISP redundancy; multi-homing |
| DNS ফেল | নাম resolve হয় না (IP চলে) | একাধিক resolver, cache, TTL |

---

## 22. Production Best Practices

| # | Practice | কেন |
|:-:|----------|-----|
| 1 | **VPC/subnet আগে থেকে পরিকল্পনা** (CIDR ওভারল্যাপ এড়ান, বাড়ার জায়গা রাখুন) | পরে VPN/peering-এ সংঘর্ষ |
| 2 | **Private range ওভারল্যাপ এড়ান** (`10.0.0.0/8` ইত্যাদি ভাগ করে নিন) | পরে merge অসম্ভব |
| 3 | **Public/private subnet আলাদা**; DB private-এ | আক্রমণ-পৃষ্ঠ কমে |
| 4 | **Default route/gateway** স্পষ্ট ও redundant | single point of failure এড়ায় |
| 5 | **Least-privilege Security Group** | শুধু প্রয়োজনীয় port |
| 6 | **Static/Elastic IP** শুধু যেখানে দরকার (DNS-এর স্থির বিন্দু); অন্যত্র DNS/LB | খরচ ও নমনীয়তা |
| 7 | **IP-ভিত্তিক rate limit/ban-এ সাবধান** (NAT/CGNAT) | অন্যায্য block |
| 8 | **Keepalive/heartbeat** লম্বা connection-এ | NAT idle timeout |
| 9 | **Connection pooling/reuse** | NAT/ephemeral port exhaustion এড়ায় |
| 10 | **Health check + LB** | ব্যর্থ node বাদ |
| 11 | **একই AZ-এ chatty service**; cross-AZ/region হিসাব করে | latency + খরচ |
| 12 | **DNS TTL সচেতনভাবে** | failover গতি বনাম lookup খরচ |
| 13 | **L2-সুরক্ষা:** ARP spoofing/rogue DHCP প্রতিরোধ (অন-প্রেম) | MITM |
| 14 | **TLS everywhere** | মাঝের কেউ (switch/router/ISP) পড়তে না পারে |
| 15 | **Monitoring:** packet loss, retransmit, NAT port usage, ARP/ICMP, latency p99 | সমস্যা ধরা |
| 16 | **Documentation:** IP plan, subnet ম্যাপ, route table | সবার জন্য একই সত্য |
| 17 | **Layer-ভিত্তিক debug অভ্যাস** (L1 → L7) | দ্রুত রোগনির্ণয় |
| 18 | **IPv6 প্রস্তুতি** | IPv4 সীমা |

---

## 23. Cheat Sheet / এক নজরে

```
PACKET TRAVEL     device → device → … hop-by-hop ; প্রতি hop = NIC → NIC
  IP  = end-to-end  (final src/dst — অপরিবর্তিত, NAT ছাড়া)
  MAC = hop-to-hop  (প্রতি hop-এ নতুন)   · L2-তে যোগাযোগ দ্রুত

NIC & MAC         MAC = NIC-র (device-এর নয়) · hex · অপরিবর্তনীয় · ২ NIC = ২ MAC · NIC বদলালে MAC বদলায়
                  IP = logical (বদলায়) · Router: প্রতি network-এ এক NIC (একটা MAC + একটা IP)

DEVICES (layer = কত দূর পড়ে)
  Repeater L1  signal জোরালো           Hub    L1  সব port-এ spray (MAC/IP বোঝে না)
  Bridge   L2  MAC দেখে ফিল্টার         Switch L2  = Hub + Bridge, নির্দিষ্ট গন্তব্যে
  Router   L3  IP দেখে network জোড়ে    ↑ উঁচু layer = বেশি processing = বেশি latency
  Hub 5C2=10 cable · 100C2=4,950 → তাই hub/switch

SUBNET            IPv4 = 32 bit = 4×8 · mask 255.255.255.0 = /24 = 24টা '1'
  network = IP AND mask · broadcast = network | ~mask · মোট = 2^(32−prefix) · usable = মোট − 2
  /24→256(254) · /16→65,536 · /20→4,096 · /26→64(62) · /28→16(14) · /30→4(2)
  .0 = network · .255 = broadcast · .1 = gateway (convention)
  ১ bit বদলালেও ভিন্ন network (192.168.68.x ≠ 192.168.67.x)

DEFAULT GATEWAY   dst নিজের network-এ নেই → router-এ · ipconfig = IP + mask + gateway
HOST DECISION     (myIP & mask) == (dstIP & mask) ? ARP dst : ARP gateway

ARP               request = broadcast ("who has X?" + my IP/MAC, কোনো data নেই)
                  reply = unicast (my MAC) · দুই পক্ষই cache বানায় · cache = host নিজে চালায় · stale → invalidate → আবার ARP
ROUTER HOP        পুরোনো L2 ফেলো → L3 পড়ো → নতুন L2 বসাও · L3 অপরিবর্তিত
                  প্রথম request-এ ARP (2 জোড়া), ফিরতিতে 0

NAT               private IP:port → public IP:port (NAT table) · server private IP দেখে না
                  port 0–65535 (67000 বৈধ নয়!) · নাম আসলে PAT/NAPT
CGNAT             ISP-র NAT (NAT-এর ওপর NAT) · shared space 100.64.0.0/10 · ১০০ IP → ১০,০০০ গ্রাহক
PUBLIC vs DEDICATED  public = ওই মুহূর্তে unique (dynamic) · dedicated = স্থায়ী, টাকা, CGNAT-এর বাইরে
IP বণ্টন          IANA → RIR (APNIC = এশিয়া-প্যাসিফিক) → ISP (/20 = 4,096) → গ্রাহক

LAYERING          প্রতিটা layer শুধু ওপর-নিচ চেনে · abstraction বাঁচায় (IP সীমিত)
BINARY            data শুরু থেকেই bytes; Layer 1-এ → voltage / radio / আলো

TCP vs UDP        TCP আগে (military: accuracy) · UDP পরে (video/audio: speed)

DEBUG L1→L7       link → ARP → IP/mask/gateway/route → port → DNS/HTTP/TLS
COMMANDS          ipconfig/ip addr · arp -a/ip neigh · ip route/route print · ping · traceroute/tracert · nslookup/dig
```

---

## 24. Revision Notes / দ্রুত ঝালাই

### 🧠 ৫ মিনিটের revision

1. Packet **hop-by-hop** যায়; প্রতি hop = NIC→NIC।
2. **IP = end-to-end**, **MAC = hop-to-hop**।
3. **MAC NIC-র**; NIC বদলালে MAC বদলায়।
4. **Repeater/Hub = L1** (hub spray করে); **Bridge/Switch = L2** (MAC); **Router = L3** (IP)।
5. উঁচু layer = বেশি latency — তাই সব জায়গায় router নয়।
6. **Subnet mask**: `/24` = প্রথম ২৪ bit network; `2^(host bits)` ঠিকানা।
7. **Default gateway** = non-local packet-এর প্রথম গন্তব্য (router)।
8. **ARP**: broadcast request, unicast reply, দুই পক্ষে cache।
9. Router hop: **L2 ফেলে, L3 পড়ে, নতুন L2**।
10. **NAT** private→public (IP:port টেবিল); **CGNAT** = ISP-র NAT; port ≤ 65535।
11. **Public ≠ Dedicated**; IANA→APNIC→ISP।
12. **Layering**: সবাই শুধু প্রতিবেশী চেনে।

### ❓ Self-test

- [ ] Hub, bridge, switch, router-এর পার্থক্য এক লাইনে বলতে পারি?
- [ ] কেন IP থাকতেও MAC লাগে — ব্যাখ্যা করতে পারি?
- [ ] `192.168.68.115/24`-এর network, broadcast, host range বের করতে পারি?
- [ ] "৩০০ device-এর জন্য কোন prefix?" হিসাব করতে পারি? (`/23`)
- [ ] ARP-র ৫ ধাপ আঁকতে পারি?
- [ ] দুই network-এ router-এর মাধ্যমে L2/L3 কীভাবে বদলায় লিখতে পারি?
- [ ] NAT table ও CGNAT ব্যাখ্যা করতে পারি?
- [ ] public বনাম dedicated IP বলতে পারি?
- [ ] কেন `67000` বৈধ port নয়?
- [ ] "Facebook খুললে কী ঘটে" পূর্ণ যাত্রা বলতে পারি?

### 🔑 Mnemonics

- **IP = "I-P" = International Passport** (গন্তব্য দেশ বদলায় না); **MAC = Metro/Mini-bus ticket** (প্রতি ধাপে নতুন) — ✈️ vs 🚌।
- **Devices:** **R-H-B-S-R** = Repeater → Hub → Bridge → Switch → Router (L1 L1 L2 L2 L3)।
- **ARP = "Ask, Reply, Put-in-cache"।**
- **Subnet usable = মোট − ২** (network + broadcast)।
- **CGNAT = NAT-এর ওপর NAT।**

---

## 25. Key Takeaways

1. 🧭 Packet সরাসরি যায় না — **device থেকে device-এ লাফায়**।
2. 🏷 **IP = চূড়ান্ত গন্তব্য; MAC = পরের ধাপ।** IP স্থির, MAC প্রতি hop-এ বদলায়।
3. 🔌 **MAC NIC-র**, device-এর নয়।
4. 🪜 **Device-গুলো layer অনুযায়ী বুদ্ধিমান:** Repeater/Hub (L1) < Bridge/Switch (L2) < Router (L3)।
5. ⏱ **উঁচু layer = বেশি latency** — যেখানে L2 যথেষ্ট সেখানে L3 নয়।
6. 🧮 **Subnet mask ও CIDR** বলে "আমার network কোনটা" — তাই local না gateway সিদ্ধান্ত।
7. 🚪 **Default gateway** অন্য network-এর দরজা।
8. 📣 **ARP** broadcast করে MAC খোঁজে; cache রাখে; stale হলে নতুন করে।
9. 🔁 **Router হপে L2 নতুন, L3 অপরিবর্তিত।**
10. 🌐 **NAT/CGNAT** IPv4 সীমার সমাধান — অনেক বাসা এক public IP ভাগ করে।
11. 💳 **Public ≠ Dedicated**; host করতে স্থির IP লাগে।
12. 🧅 **Layering/abstraction** ছাড়া ইন্টারনেট স্কেল করত না।
13. 🧪 **হাতে-কলমে সিমুলেশন** (ARP table, hop, NAT) সবচেয়ে ভালো শেখা।
14. 🔁 **৬০% ধরলেই জয়** — রিভিশন ও animation দিয়ে বাকিটা।

---

## 26. Class Q&A Highlights

| প্রশ্ন | সংক্ষিপ্ত উত্তর |
|--------|-----------------|
| TCP আগে না UDP? | **TCP** (military: accuracy; পরে UDP streaming-এর জন্য) |
| Hub-এর জায়গায় Repeater? | না — repeater শুধু signal বাড়ায়; hub অনেক device জোড়ে |
| ডান hub তো সবাইকে spray করেই — bridge-এর লাভ? | internal data অন্য network-এ যেতে দেয় না; নিয়ন্ত্রিত পারাপার |
| একটা bridge-এ দুইয়ের বেশি hub? | basic dual-port: ২; আধুনিক multi-port: অনেক |
| IP দিয়েই তো যাচ্ছি, MAC কেন? | IP চূড়ান্ত গন্তব্য; প্রতি লাফে MAC; L2 দ্রুত |
| IP বদলাতে পারে বলেই MAC? | শুধু তা নয় — মাঝের device-এর IP আপনি জানেন না; packet-এ শুধু src/dst IP |
| ৩০০ device হলে `/16` লাগবে? | বড় subnet লাগবে, তবে ISP যা দেয় তার ওপর নির্ভর; router-এর port-ক্ষমতাও সীমা |
| ARP cache-এর MAC বদলে গেলে? | target drop; ACK না এলে sender cache invalidate করে নতুন ARP |
| ARP cache কি ইউজার বানায়? | না — host নিজে বানায়, চালায়, invalid করে |
| কেন cache-এ পুরো IP? | কোন MAC লাগবে তা dst IP দিয়ে; অন্য network-এর MAC এই network থেকে জানা যায় না |
| Public IP কেন কিনতে হয় যদি ISP unique দেয়? | public ≠ dedicated; ISP-র দেওয়া IP বদলাতে পারে; host করতে স্থির IP লাগে |
| ISP-র ১০০ IP, গ্রাহক ১০,০০০? | **CGNAT** — NAT-এর ওপর NAT |
| NAT table-এর জন্য আলাদা server? | না — প্রতিটা device নিজের table/memory রাখে |
| Cloud (VPC/VPS) কীভাবে? | ভেতরে private IP, সীমিত public IP; dedicated IP-র জন্য টাকা |
| Data কখন binary? | ক্লাস: Transport layer-এর কাছাকাছি; আসলে শুরু থেকেই; L1-এ signal (§27) |
| ক্লাস ধরতে না পারলে? | ৬০% ধরলেই জয়; রিভিশন; Practical Networking-এর animation |

---

## 27. Corrections, Simplifications & Open Points

| # | বিষয় | ক্লাস/lecture note-এ যা ছিল | এই README-তে যা করা হয়েছে |
|:-:|-------|------------------------------|-----------------------------|
| 1 | **Usable host `/24`** | `256 − 3 = 253` (network, broadcast, router `.1`); router সহ ২৫৪ | Protocol-এ কেবল `.0` ও `.255` সংরক্ষিত → **254 usable**; `.1` gateway একটা **convention** (§6.3, §13.1) |
| 2 | **Port সংখ্যা** | NAT-এর উদাহরণে `67000`, `67001`, `67600` | Port **16-bit (0–65535)** — এগুলো **অবৈধ**; আমাদের সিমুলেশনে বৈধ port (§8.2, §13.3) |
| 3 | **`5C2`** | মুখে "twenty" বলা (lecture note-এ ঠিক করা) | **5C2 = 10**; 100C2 = 4,950 (§5.2) |
| 4 | **Data কখন binary** | "Application-এ raw; Transport-এ নামলে binary" | কম্পিউটারে data শুরু থেকেই binary (bytes); L1-এ binary → **voltage/radio/আলো** (§4.4) |
| 5 | **TCP আগে, UDP পরে** | military + missile code গল্প | গল্পটি **সরল ব্যাখ্যা**; ইতিহাসে মূল TCP/IP এক ছিল, পরে TCP ও IP আলাদা হলে UDP এলো — মূল কথা (accuracy বনাম speed) ঠিক |
| 6 | **CGNAT ঠিকানা** | `193.167.68.x`, `100.56.9.x` ইত্যাদি | এগুলো ধারণার উদাহরণ; CGNAT-এর জন্য নির্ধারিত **shared space `100.64.0.0/10`** (RFC 6598) |
| 7 | **Facebook IP `10.56.34.22`** | উদাহরণ হিসেবে | `10.x.x.x` একটা **private** range — আসল public server-এর হতে পারে না; শুধু উদাহরণ। আমাদের কোডে `198.51.100.7` (documentation range) |
| 8 | **ARP cache invalidation** | ACK না এলে sender cache বাতিল করে | বাস্তবে **timeout**ও আছে (OS-ভেদে); TCP-র retransmission/neighbour-unreachability একসাথে কাজ করে (অতিরিক্ত) |
| 9 | **Switch কীভাবে MAC জানে** | "MAC দেখে" | বাস্তবে **MAC table** শেখে frame-এর source MAC দেখে (অতিরিক্ত) |
| 10 | **Router কীভাবে network চেনে** | "বাম ও ডান network জানে" | সরাসরি-সংযুক্ত network-এর ক্ষেত্রে ঠিক; বড় নেটওয়ার্কে **routing table + routing protocol (OSPF/BGP)** — ক্লাসে "পরে" (অতিরিক্ত) |
| 11 | **NAT-এর নাম** | NAT | IP **ও port** অনুবাদ = **PAT/NAPT** (অতিরিক্ত) |
| 12 | **`/16` দিয়ে ৩০০ device** | `/16` | ৩০০-এর জন্য **`/23`** যথেষ্ট (512 ঠিকানা) (অতিরিক্ত) |
| 13 | **Wi-Fi frequency শ্রবণসীমার বাইরে** | বাদুড়ের গল্প | Wi-Fi **radio** (GHz) — শব্দ নয়; মজার উপমা, প্রযুক্তিগত দাবি নয় (README-তে বাদ) |
| 14 | **Transcript অস্পষ্ট** | অনেক IP/MAC/port গোলমেলে (যেমন `192.168.168.115`, `A1A1/D1D1`) | whiteboard ও lecture note-এর পরিষ্কার সংখ্যা ব্যবহার (`192.168.68.115`, `A1:A1`/`B1:B1`; `10.1.1.22`…) |
| 15 | **অতিরিক্ত বিষয়** | — | DHCP, VLAN, broadcast/collision domain, ARP spoofing, FF:FF:… broadcast MAC, NDP, longest-prefix match, AWS ম্যাপিং, §13-এর সিমুলেশন — **ক্লাসে ছিল না** |
| 16 | **ছবি** | — | `raw content/5.png`, `8.png`, `total.png` ফাঁকা (embed করা হয়নি) |

> 📝 **ট্রান্সক্রিপ্ট auto-generated** — কিছু শব্দ/সংখ্যা অস্পষ্ট; প্রসঙ্গ ও lecture note দেখে অর্থ পুনর্গঠন করা হয়েছে। সন্দেহ হলে recorded video-র সাথে মিলিয়ে নিন।
> ✅ **যাচাই:** §13-এর চারটা Node script **Node v24 / Windows**-এ চালানো হয়েছে; §13.1–§13.3-এর output আসল। §18-এর OS-command output চালানো হয়নি।

---

## 28. Additional Resources

| Resource | নোট |
|----------|-----|
| **Practical Networking** (YouTube series — ক্লাসে সুপারিশকৃত) | animation সহ packet travel, ARP, subnetting, NAT — ক্লাসের মূল ভিত্তি |
| Playlist (Module 2-এর `materials.txt`) | <https://www.youtube.com/watch?v=bj-Yfakjllc&list=PLIFyRwBY_4bRLmKfP1KnZA6rZbRHtxmXi> |
| **Hello Interview** — Networking/Subnet লেকচার | subnet গভীরে |
| RFC 826 — ARP | <https://www.rfc-editor.org/rfc/rfc826> |
| RFC 1918 — Private address space | <https://www.rfc-editor.org/rfc/rfc1918> |
| RFC 6598 — Shared address space (CGNAT) | <https://www.rfc-editor.org/rfc/rfc6598> |
| RFC 4632 — CIDR | <https://www.rfc-editor.org/rfc/rfc4632> |
| RFC 3022 — Traditional NAT | <https://www.rfc-editor.org/rfc/rfc3022> |
| RFC 5737 — Documentation address blocks | <https://www.rfc-editor.org/rfc/rfc5737> |
| *Computer Networking: A Top-Down Approach* — Kurose & Ross | Link layer, ARP, network layer, NAT |
| *High Performance Browser Networking* — Ilya Grigorik | latency, TCP, TLS (বিনামূল্যে অনলাইনে) |
| AWS VPC User Guide | <https://docs.aws.amazon.com/vpc/> |
| Node.js `os.networkInterfaces()` | <https://nodejs.org/api/os.html#osnetworkinterfaces> |
| সংশ্লিষ্ট নোট | [Module 1 – Delivery Framework](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/1%20-%20Delivery%20Framework%2C%20Requirement%20Teardown/README.md) · [Module 2 – Networking](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/2%20-%20Networking%20in%20System%20Design/README.md) · [Lab – Hello, Distributed System](../../1%20Introduction%20to%20System%20Design%20%26%20Interview%20Strategy/Lab/Hello%2C%20Distributed%20System/README.md) |

---

## 29. Folder Contents

```
1 - Behind the network/
├── README.md                              ← এই ডকুমেন্ট
├── Behind the network.docx                # lecture note (বাংলা, ১০টা figure)
├── assets/                                # README-তে ব্যবহৃত figure (docx থেকে বের করা)
│   ├── nic-and-mac.png                    # NIC ও MAC (২ NIC = ২ MAC)
│   ├── arp-same-network.png               # ARP request/reply/cache
│   ├── cross-network-hop.png              # IP অপরিবর্তিত, MAC প্রতি hop-এ
│   └── nat-cgnat.png                      # NAT, CGNAT, public IP
└── raw content/
    ├── script.txt                         # live-class transcript (Bengali + English)
    ├── 03 Behind the network.excalidraw   # whiteboard
    ├── 1.png   # Repeater (L1) ও Hub (L1)
    ├── 2.png   # Hub + Bridge = Switch
    ├── 3.png   # Router (L3) দুই network-এর মাঝে
    ├── 4.png   # Subnet notes (/16, /24, mask)
    ├── 6.png   # OSI layers ও header
    ├── 7.png   # router-এর chain (packet travel)
    ├── 5.png   # (ফাঁকা)
    ├── 8.png   # (ফাঁকা)
    └── total.png  # (ফাঁকা)
```

> 📝 **Note:** ক্লাসের মূল বিষয় (§1–§8, §10, §12.1, §14, §26) transcript, lecture note ও whiteboard থেকে। **অতিরিক্ত (README-র সংযোজন):** §9-এর socket-সংযোগ, §11-এর বিশ্লেষণ, §12.2–§12.3, §13-এর চারটা script, §15–§16-এর অনেক diagram, §17–§19, §20–§22 ও §27 — শেখার সুবিধার জন্য; কোনটা ক্লাসের নয় তা §27-এ চিহ্নিত।
