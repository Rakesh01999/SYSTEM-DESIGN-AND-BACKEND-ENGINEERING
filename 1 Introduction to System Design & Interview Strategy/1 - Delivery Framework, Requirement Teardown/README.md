# 📘 Module 1 — Delivery Framework & Requirement Teardown

> **Course:** System Design and Backend Engineering with AWS
> **Class type:** Live Class #1 (Introduction to System Design & Interview Strategy)
> **Language / ভাষা:** English + বাংলা (সহজ ভাষায়, উদাহরণসহ)
> **Source / সোর্স:** Live class transcript ([`raw content/script.txt`](raw%20content/script.txt)), board screenshots ([`raw content/`](raw%20content/)) and the lecture note `.docx` in this folder.

---

## 📑 Table of Contents / সূচিপত্র

1. [Big Picture — এই ক্লাসে কী শেখা হলো?](#1-big-picture--এই-ক্লাসে-কী-শেখা-হলো)
2. [System Design Knowledge vs Interview Strategy](#2-system-design-knowledge-vs-interview-strategy)
3. [The Delivery Framework (5 Steps)](#3-the-delivery-framework-5-steps)
4. [HLD vs LLD](#4-hld-vs-lld-high-level-vs-low-level-design)
5. [Why Requirement Analysis Matters (Cost of Late Fixes)](#5-why-requirement-analysis-matters-cost-of-late-fixes)
6. [Requirement Mental Model: What / How well / How far](#6-requirement-mental-model-what--how-well--how-far)
7. [Functional Requirements (FR)](#7-functional-requirements-fr)
8. [Non-Functional Requirements (NFR)](#8-non-functional-requirements-nfr)
9. [FR vs NFR — Side-by-Side](#9-fr-vs-nfr--side-by-side)
10. [NFR Trade-offs (Negotiation)](#10-nfr-trade-offs-negotiation)
11. [Scope In / Scope Out](#11-scope-in--scope-out)
12. [Student Q&A Highlights](#12-student-qa-highlights)
13. [How to Learn in This Course](#13-how-to-learn-in-this-course)
14. [Cheat Sheet / এক নজরে](#14-cheat-sheet--এক-নজরে)
15. [Practice Checklist](#15-practice-checklist)
16. [Glossary](#16-glossary)
17. [Folder Contents](#17-folder-contents)

---

## 1. Big Picture — এই ক্লাসে কী শেখা হলো?

| # | Topic | এক লাইনে |
|---|-------|----------|
| 1 | Interview Strategy | শুধু জানলেই হয় না, **সময়ের মধ্যে গুছিয়ে বলতেও** পারতে হয় |
| 2 | Delivery Framework | System Design interview-র **৫ ধাপের রোডম্যাপ** |
| 3 | HLD vs LLD | HLD = ম্যাপ, LLD = রাস্তার ভেতরের ডিটেইল |
| 4 | Requirement Analysis | **FR** (কী করবে) + **NFR** (কত ভালো করবে) + **Scope** (কতদূর যাবে) |
| 5 | NFR Trade-off | একটা quality বাড়ালে আরেকটা কমে — এটা negotiation |

> 💡 **মূল কথা:** *"It's not about how much you know, it's about where to stop."* — কতটা জানেন তার চেয়ে গুরুত্বপূর্ণ, **কোথায় থামতে হবে** সেটা জানা।

---

## 2. System Design Knowledge vs Interview Strategy

ক্লাসে দুইটা আলাদা skill-এর কথা বলা হয়েছে:

| | System Design Knowledge (Depth) | Interview Strategy |
|---|---|---|
| **কী?** | সিস্টেম কীভাবে কাজ করে তার গভীর জ্ঞান | জ্ঞানকে নির্দিষ্ট সময়ে interviewer-এর সামনে উপস্থাপন |
| **কীভাবে শিখবো?** | পড়া, practice, hands-on lab, tutorial | কিছু template ও practice follow করে |
| **সময় লাগে** | বেশি (লম্বা process, মাঝে মাঝে বোরিং) | তুলনামূলক কম, জ্ঞান থাকলে সহজ |

**উদাহরণ (University analogy):** কেউ সারাদিন বই পড়ে কিন্তু viva board-এ গুছিয়ে বলতে পারে না। আবার কেউ কম পড়ে কিন্তু ভালো presentation দেয়। Interview-তে **দুটোই** দরকার।

### Recommended resources

- 📗 *System Design Interview* — Alex Xu (Vol 1 & 2) → interview-এ কীভাবে approach করবেন
- 🌐 Hello Interview, CodeCloud → interview practice
- ⚠️ **সীমাবদ্ধতা:** এগুলো শুধু "এখানে cache বসাও, ওখানে component বসাও" শেখায়, **গভীর জ্ঞান** দেয় না। তাই **দুটো একসাথে** পড়াই ভালো।

---

## 3. The Delivery Framework (5 Steps)

**Delivery Framework** মানে: interview-এ আপনাকে একটা system design করতে বলা হলে (যেমন URL Shortener, Rate Limiter, WhatsApp-এর মতো messaging app, Food Delivery app) আপনি **সময়কে কীভাবে ভাগ করবেন** তার একটা রোডম্যাপ।

![Delivery Framework](raw%20content/Screenshot.2png.png)

```
Requirements → Entities → API → High Level Design → Deep Dive
  (5–7 min)    (3–5 min)  (5–7)    (10–15 min)       (10–15 min)
```

| Step | সময় | কী করবেন | Food Express উদাহরণ |
|------|------|----------|---------------------|
| **1. Requirements** | ৫–৭ মিনিট | FR, NFR, Scope লিখুন | "User order দিতে পারবে", "৯৫% search ≤ 500ms" |
| **2. Core Entities** | ৩–৫ মিনিট | সিস্টেমের মূল "জিনিস/ব্যক্তি" চিহ্নিত করুন | Rider, User, Restaurant |
| **3. API Design** | ৫–৭ মিনিট | কোন কোন endpoint লাগবে | `POST /orders`, `GET /restaurants` |
| **4. High Level Design** | ১০–১৫ মিনিট | Diagram-এ component ও data flow | Server, Database, Cache, API Gateway |
| **5. Deep Dive** | ১০–১৫ মিনিট | NFR ensure, edge case, bottleneck | Sharding, caching, TTL |

**মোট ≈ ৫০ মিনিট – ১ ঘণ্টা।**

> ⚠️ এই সময়গুলো **মুখস্থ করার নিয়ম নয়**, শুধু একটা idea। বেশি practice করলে muscle memory-তে চলে আসবে।
> প্রথমে এগুলো অস্পষ্ট লাগতে পারে — ঠিক আছে! Component শেখার পর আবার revisit করলে অনেক বেশি make sense করবে।

### Step 1 — Requirements (ধাপ ১)

পুরো interview-র **boundary (সীমানা)** এই ধাপেই ঠিক হয়। এখানে যা বলবেন, design শেষে সেগুলো **satisfy** করতে হবে।

- ✅ FR, NFR, Scope Out — তিনটাই লিখুন
- ❌ **Over-estimate করবেন না:** এমন requirement তুলবেন না যা ১ ঘণ্টায় explain করতে পারবেন না
- 🎯 সাধারণত **৩–৪টা FR + ৩–৪টা NFR** যথেষ্ট

### Step 2 — Core Entities (ধাপ ২)

**Entity** = আপনার system যাদের ঘিরে তৈরি (DBMS-এর entity-র মতোই)। Database design পরে এদের ওপর ভিত্তি করেই হবে।

**উদাহরণ — Food Express:**

| Entity | কাজ |
|--------|-----|
| 🧑 User | অর্ডার করে |
| 🍔 Restaurant | খাবার তৈরি করে |
| 🛵 Rider | ডেলিভারি করে |

এই তিনটা ছাড়া food delivery app বানানোই যাবে না। বাকি কিছু আসলে সেগুলো আলাদা (extra) entity।

**Requirement যেমন, Entity তেমন:**

| Requirement | লাগে |
|-------------|------|
| User order place করতে পারবে | User + Restaurant |
| Order deliver হবে | Rider + Restaurant |
| Customer support থাকবে | **নতুন entity:** Support Service |

> 👉 Requirement বাড়লে entity বাড়ে। তাই **Requirement-ই বাকি সবকিছু drive করে।** Over-complicate করবেন না।

### Step 3 — API Design (ধাপ ৩)

Requirement + Entity মিলিয়ে endpoint-এর list বানান।

```http
POST /orders          # User order place করবে
GET  /restaurants     # User restaurant list দেখবে (filter সহ)
```

**REST vs RPC — কোনটা কখন?**

| | REST | RPC (যেমন gRPC) |
|---|------|-----------------|
| **ব্যবহার** | User-facing / external API | Microservice-to-microservice (internal) |
| **Format** | JSON (encode/decode লাগে, একটু ধীর) | Buffer (বাইনারি) — দ্রুত |
| **Browser support** | ✅ Native | ❌ Default নেই |
| **Pattern** | Request → Response | একই channel-এ multiple communication |

**উদাহরণ:** Order হলে Analytics Service-কে জানাতে হবে — এটা user-facing না, তাই **RPC** ব্যবহার করা যায়। কিন্তু mobile app/browser থেকে order দিতে **REST** সবচেয়ে suitable।

> 📌 Interview-তে সাধারণত user-centric API **REST** দিয়ে design করা হয়। (GraphQL কিছু বিশেষ service-এ ব্যবহার হয়।)

### Step 4 — High Level Design (ধাপ ৪)

Excalidraw / whiteboard-এ component বসিয়ে **data flow** দেখান।

**উদাহরণ flow:**

```
User ──► API Gateway ──► Order Service ──► Database
                              │
                              └──► Cache Layer
```

- Server, Database, Cache Layer, API Gateway দেখান
- শুধু ততটুকু আঁকুন যতটুকু আপনার **requirement-এ আছে** — over-complicate নয়

### Step 5 — Deep Dive (ধাপ ৫)

- ✔ **NFR** ঠিকমতো satisfy হচ্ছে কিনা explain করুন
- ✔ **Edge case** mention করুন
- ✔ **Bottleneck** খুঁজুন (কোন DB/service পুরো system ধীর করছে?)
- ✔ Interviewer-এর প্রশ্নের উত্তর দিন

**উদাহরণ:** "১০ কোটি daily active user search করে" — interviewer জিজ্ঞেস করবে কীভাবে scale করবেন? আপনি বলবেন: *Cache introduce করবো, Database sharding করবো।* তখন sharding নিয়ে আরও গভীরে (deep dive) আলোচনা করতে হবে।

---

## 4. HLD vs LLD (High Level vs Low Level Design)

![HLD vs LLD](raw%20content/images.png)

| | HLD (High Level Design) | LLD (Low Level Design) |
|---|------------------------|------------------------|
| **বর্ণনা** | Structure, components, relationships | Implementation details |
| **কে করে** | Architects | Engineers |
| **দৃষ্টিভঙ্গি** | Bird's-eye view / Abstraction | গভীরে গিয়ে ডিটেইল |

**🗺 Map analogy (সহজ উদাহরণ):**
Google Map zoom-out করলে শুধু **দেশ** দেখা যায় → এটা **High Level**।
Zoom-in করলে **জেলা, রাস্তা, গলি** দেখা যায় → এটা **Low Level**।

**💻 Programming analogy:**
Assembly = hardware-level (Low Level)। Python/JS/C = abstraction (High Level)।

**🗄 Database উদাহরণ:**

| Level | উদাহরণ |
|-------|--------|
| **High** | "আমার PostgreSQL বা MongoDB লাগবে" |
| **Low** | "কোন column-এ index করবো?" (ভুল key-তে index করলে performance আরও খারাপ হয়!) |

> ❓ **Q: Database normalization HLD নাকি LLD?**
> **উত্তর:** মাঝামাঝি — "thin line" আছে। Implementation-এর আগে করা হয়, তাই HLD-ish। কিন্তু implementation ডিটেইল LLD। এটা কোনো hard rule না, situation-এর ওপর নির্ভর করে।

**Rule of thumb:**
- যে জ্ঞান আপনাকে **idea** দেয় → HLD
- যে জ্ঞান দিয়ে **hands-on implement** করা যায় → LLD

**Interview-তে কী হয়?**
১ ঘণ্টায় বিশাল system implement সম্ভব না, তাই interview মূলত **HLD**। তবে interviewer কিছু low-level প্রশ্ন করতে পারে:
- কোন component shard করবেন? কোন key-তে?
- কীভাবে index করবেন?
- Cache-এ TTL কত দেবেন?

---

## 5. Why Requirement Analysis Matters (Cost of Late Fixes)

![Cost of fixing](raw%20content/Screenshot4.png)

যে ধাপে ভুল ধরা পড়ে, ঠিক করার খরচ তত বেশি:

| Stage | Relative Cost |
|-------|---------------|
| Requirements | **1x** |
| Design | 5x |
| Coding | 10x |
| Testing | 25x |
| Production | **100x** |

> ℹ️ এই সংখ্যাগুলো সঠিক হিসাব নয়, **ধারণা (abstraction)**। Cost বলতে বোঝানো হয়েছে: team salary, cloud bill (dev/staging/prod environment), অফিস/WFH খরচ ইত্যাদি সবকিছু।

**কেন Requirement-এ সবচেয়ে সস্তা?** কারণ তখনো কিছু code/test/design হয়নি — কোনো overhead নেই।
**শিক্ষা:** *"The later you find, the more it costs."*

### 💬 Real-world: Client-এর সাথে Negotiation

Client সাধারণত "entity" বা "API" বলে না — সাধারণ ভাষায়, অস্পষ্টভাবে বলে। আপনার কাজ negotiation করে সেখান থেকে requirement বের করা।

- ❌ যা দিতে পারবেন না, সেটা কখনো promise করবেন না
- ✅ সময় নিন, scope negotiate করুন: *"Version 1-এ এটা দেবো, Version 2-তে ওটা।"*
- ✅ Budget আর timeline বিবেচনা করুন
- 🎯 Interview-তেও একই — যা explain করতে পারবেন না, সেই requirement তুলবেন না

---

## 6. Requirement Mental Model: What / How well / How far

![Mental Model](raw%20content/Screenshot5.png)

যেকোনো requirement পেলে নিজেকে তিনটা প্রশ্ন করুন:

| প্রশ্ন | Category | সংজ্ঞা | উদাহরণ |
|--------|----------|--------|--------|
| **What?** (কী করবে) | **Functional Requirement** | Behavior: input → process → output | "The system **shall** let a customer add an item to the cart." |
| **How well?** (কত ভালো) | **Non-Functional Requirement** | Quality ও constraint | "95% of searches ≤ 500ms" |
| **How far?** (কতদূর) | **Scope In/Out** | কী বানাবো আর কী বানাবো না | "Live GPS tracking is out of scope" |

> 🧠 **মনে রাখার কৌশল:**
> FR → **Verbs** (ক্রিয়া: search, add, place)
> NFR → **Adjectives + Numbers** (যেমন: fast + 500ms)
> Scope → **Boundary** (সীমানা)

---

## 7. Functional Requirements (FR)

**FR = "সিস্টেম কী করবে?"** — এটাই সিস্টেমের মৌলিক প্রথম ধাপ। FR না থাকলে NFR-এর প্রশ্নই আসে না।

- ভাষা: `shall` ব্যবহার করুন (must) — NFR-এ `should` ব্যবহার হয়।
- যদি কোনো entity কিছু **করতে পারে**, সেটাই FR।

### Sample FRs — Food Express

![Sample FRs and quality checks](raw%20content/Screenshot6.png)

**🧑 Customer**
1. Register / Login *(Interview-এ সময় নষ্ট করবেন না — এটা সব system-এ common, interviewer ধরেই নেয় আপনি জানেন)*
2. Restaurant name, cuisine বা item দিয়ে **search** করতে পারবে
3. Cart-এ item **add** করতে পারবে
4. Promo code apply, address set, payment method add করতে পারবে
5. Order **place** করতে পারবে ও **payment** (advance/complete) করতে পারবে
6. Order status **দেখতে** পারবে, order **cancel** করতে পারবে, order **rate** করতে পারবে

**🍔 Restaurant**
1. নতুন order-এ **alert** পাবে
2. Order **accept** বা **reject** করতে পারবে (দুটো আলাদা requirement)
3. Item stock-out হলে **unavailable** mark করতে পারবে
4. Order **ready** mark করতে পারবে (rider pickup-এর জন্য)
5. দিন শেষে **daily summary** দেখতে পারবে

**🛵 Rider**
1. কাছের rider **identify** (radius ভিত্তিক — মিরপুরের rider মতিঝিলের order পাবে না)
2. Order **accept** করতে পারবে
3. Pickup-এর পর **status update** করতে পারবে
4. Cash on Delivery হলে cash পাওয়ার **update** করতে পারবে
5. দিন শেষে delivered order-এর **summary**

> 💡 **টিপ:** Entity ধরে ধরে (Customer → Restaurant → Rider) FR লিখুন, কিছু মিস হবে না।
> ⚠️ এগুলো real-life উদাহরণ। **Interview-তে scope অনেক ছোট** হবে। এখন interview-র সময় নিয়ে না ভেবে, আগে ঠিকমতো design শিখুন; পরে trim করে fit করবেন।

### ✅ FR Quality Checks (তিনটা পরীক্ষা)

| Check | মানে | ❌ খারাপ উদাহরণ | কেন খারাপ | ✅ ঠিক করুন |
|-------|------|----------------|-----------|-------------|
| **Atomic** | এক statement-এ **একটাই** behavior | "Let users log in **and** reset their password" | দুটো আলাদা কাজ | দুইটা requirement-এ ভাগ করুন |
| **Testable** | Tester pass/fail test লিখতে পারবে | "The system shall handle errors gracefully" | কোন error? "graceful" মানে কী? | নির্দিষ্ট error ও আচরণ লিখুন |
| **Unambiguous** | একটাই মানে হবে | "The order is confirmed **quickly**" | কে confirm করবে? কত দ্রুত? | "Restaurant accepts the order within 2 min" (এখানে "দ্রুত" NFR-এ যায়) |

**"Confirmed by whom?" ব্যাখ্যা:** Rider confirm করে সে deliver করবে; Restaurant confirm করে accept; User confirm করে payment (prepaid/COD) দিয়ে। তাই **কোন entity** করছে সেটা স্পষ্ট লিখতে হবে।

---

## 8. Non-Functional Requirements (NFR)

**NFR = Qualities, not features.** Feature হলো FR, সেই feature-এর **মান (quality)** হলো NFR।

![Qualities not features](raw%20content/Screenshot7.png)

| Quality | সহজ ব্যাখ্যা | Food Express উদাহরণ |
|---------|-------------|---------------------|
| **Performance** | কত দ্রুত respond করে (latency) | Search ৫০০ms-এর মধ্যে |
| **Scalability** | লোড বাড়লে কি সামলাতে পারে? | ৫০% discount campaign-এ order spike |
| **Availability** | সিস্টেম কি চালু আছে? | Uptime ≥ 99.9% |
| **Security** | কতটা নিরাপদ? | MFA; Kubernetes-এ Payment Service শুধু Order Service থেকেই access-যোগ্য |
| **Usability** | ব্যবহার কতটা সহজ? | নতুন user ৩ মিনিটে প্রথম order করতে পারে |
| **Maintainability** | মেইনটেইন করা কতটা সহজ? | — |

> 🏛 **এক লাইনে:** **FR drives Features. NFR drives Architecture.**
> (FR → High Level Design-এ আসে। NFR → Deep Dive-এ আলোচনা হয়।)

**Interview scenario:** আপনি HLD দিলেন (order + search)। Interviewer বললো: *"৫০% coupon campaign শুরু হয়েছে, সবাই order করবে — কীভাবে handle করবেন? response time কত থাকবে?"* — এটাই NFR ও Deep Dive।

### 🏆 Golden Rule: *"A NFR without a number is just a wish."*

![Golden Rule](raw%20content/Screenshot8.png)

| ❌ Wish (ইচ্ছা) | ✅ Real NFR (সংখ্যাসহ) |
|----------------|----------------------|
| "The system should be **fast**" | "**95%** of restaurant searches ≤ **500ms** with **2k** concurrent users" |
| "The system should be **available**" | "**Uptime ≥ 99.9%**" |
| "The system should be **user-friendly**" | "A first-time user completes a first order in **≤ 3 minutes**" |

**কেন সংখ্যা জরুরি?**
- সংখ্যা না দিলে client নিজের মতো assumption করে। যেমন "fast" শুনে সে ভাববে ১০ লাখ user হলেও ৫০০ms-এ response পাবে। আপনি ২ হাজার user-এর জন্য বানিয়েছেন — **expectation মিলবে না।**
- এটাই client-এর সাথে **agreement (SLA)** তৈরি করে।
- ১০০% availability কেউ দেয় না — Amazon-ও না।
- 0.1% downtime ছোট শোনালেও ১–২ বছরে অনেক সময়। ঠিক campaign-এর সময় down হলে অনেক user হারাবেন।

**Percentile (৯৫%) মানে:** ২,০০০ জন একসাথে search করলে অন্তত ৯৫% জন ৫০০ms-এর কম সময়ে result পাবে।

### 📝 NFR কীভাবে লিখবেন?
Paragraph নয় — **Notion style:** মূল requirement title হিসেবে, details bullet point আকারে। পরে review করা সহজ হয় (যেমন error handling করার সময়)।

---

## 9. FR vs NFR — Side-by-Side

![FR vs NFR](raw%20content/Screenshot9.png)

| Dimension | Functional (FR) | Non-Functional (NFR) |
|-----------|-----------------|----------------------|
| **মূল প্রশ্ন** | What does the system do? | How well does it do it? |
| **ভাষা** | Verbs — search, calculate, notify | Adjectives + numbers — Uptime ≥ 99.9% |
| **ব্যর্থতা** | Feature missing বা ভুল | Feature কাজ করে, কিন্তু slow / unsafe / unusable |
| **Test** | Functional ও Acceptance test | Load, Penetration, Usability, Chaos test |
| **কী drive করে** | Features ও backlog items | Architecture ও infrastructure |

### ⏳ FR defer করা যায়, NFR যায় না

- **FR:** ৩টা feature চাইলে ২টা এই sprint-এ, ১টা পরের sprint-এ দেওয়া যায়।
  *উদাহরণ:* Login, Registration, Password Reset এখন; **MFA** পরের sprint-এ।
- **NFR:** যে feature-ই দেন, তাকে NFR satisfy করতেই হবে।

---

## 10. NFR Trade-offs (Negotiation)

> **NFR কোনো "Bible" নয় — এটা negotiation।** একটা বাড়ালে আরেকটা কমতে পারে।

![Trade-offs](raw%20content/Screenshot10.png)

| Trade-off | উদাহরণ (Food Express) |
|-----------|---------------------|
| **Security ↔ Usability** | Spam order ঠেকাতে প্রতি order-এ OTP দিলে নিরাপত্তা বাড়ে, কিন্তু যারা প্রতিদিন অফিস থেকে অর্ডার করেন তারা বিরক্ত হবেন → usability কমে। (Foodpanda প্রথমবার authorize করে device bind করে রাখে।) |
| **Performance ↔ Consistency** | Menu/search **cache** করলে দ্রুত হয়। কিন্তু cache ঠিকমতো update না হলে sold-out item "available" দেখায় → user order দেয় → rider গিয়ে জানে item নেই। |
| **Availability ↔ Consistency** | Highly available নাকি highly consistent? (**CAP theorem** — পরে বিস্তারিত আসবে) |
| **Availability ↔ Cost** | বাংলাদেশের **৬৪ জেলায়** delivery দিলে খরচ বাড়ে। *(এখানে geo-coverage বোঝানো হয়েছে, uptime নয় — এটা business decision।)* |

**মনে রাখুন:** "It depends on your requirement and situation." — Interview-তেও trade-off স্পষ্ট করে বলুন।

---

## 11. Scope In / Scope Out

**Scope = আপনার সীমানা — কী বানাবেন, আর কী বানাবেন না।**

Scope নির্ভর করে: ⏱ Timeline · 💰 Budget · 🧑‍💼 Client · (Interview-তে) ⌛ আপনার ১ ঘণ্টা।

### Food Express উদাহরণ

| ✅ Scope In | 🚫 Scope Out |
|------------|-------------|
| User search | **Live GPS tracking** of rider |
| Order place | (আলাদা বড় component, এক ঘণ্টায় সম্ভব না) |
| Payment (gateway / COD) | |
| Restaurant accept | |
| Rider pickup & deliver | |

**Notification-ও একটা লুকানো বড় কাজ:** কীভাবে পাঠাবেন? কোন Message Queue (Kafka?)? কীভাবে scale? **একই notification দুইবার গেলে** — payment notification দুইবার গেলে user ভাববে টাকা দুইবার কেটেছে!

> 🎯 *"You can bring unlimited things, but you can't finish them in your time."*

### Scope ঠিক করার তিনটা বিষয়

#### 1️⃣ কোনো Assumption নয় — Clarify করুন

| Assumption (ঝুঁকিপূর্ণ) | সঠিক পথ |
|------------------------|---------|
| "Client bKash Merchant Account দেবে" | জিজ্ঞেস করুন। দিলে bKash integrate; না দিলে **Cash on Delivery** |
| "প্রতিটা Restaurant-এর Tablet আছে" | জিজ্ঞেস করুন। না থাকলে Owner/Cashier-এর **Mobile App** বানাতে হবে (Foodpanda নিজের device দেয়) |

**কেন বিপজ্জনক?** Sandbox-এ test করে design শেষ করার পর Client বললো "merchant account দিতে পারবো না" → **Architecture বদলাতে হবে!**

#### 2️⃣ Constraints (সীমাবদ্ধতা)

- ⏱ **Time:** "১০ সপ্তাহের মধ্যে launch"
- 📱 **Platform:** Android 9-এর পুরনো version support করতে হবে
- 💰 **Budget:** কয়জনের team? ২ জন? ৩ জন? একা?
- ⌛ **Interview-র সবচেয়ে বড় constraint = সময় (১–১.৫ ঘণ্টা)**

#### 3️⃣ Dependencies

- ⚖️ **Legal:** কোনো কাজ বেআইনি কিনা?
- 🏦 Merchant account, agreement, financial audit ঠিক আছে কিনা

Constraints + Dependencies মিলে ঠিক করে দেয় কী in-scope, কী out-of-scope।

---

## 12. Student Q&A Highlights

| প্রশ্ন | সংক্ষিপ্ত উত্তর |
|--------|-----------------|
| Rider location/radius কি Scope Out, NFR নাকি FR? | **Scope Out** — Live GPS + algorithm ১ ঘণ্টায় সম্ভব না। তবে interview যদি geolocation app নিয়েই হয়, তখন এটা core feature। Real-life design-এ অবশ্যই রাখতে হবে। |
| Agile-এ client হঠাৎ requirement বদলালে? | কোম্পানি ও client handling-এর ওপর নির্ভর করে। বড় কোম্পানিতে process কড়া (৪–৫ জনের agreement)। Startup-এ কঠিন, কারণ client চলে যেতে পারে। |
| NFR কীভাবে document করবো? | Paragraph নয়, **bullet point** (Notion style) — পরে review সহজ। |
| Lab কি কোনো language-focused? | না। System Design lab-এ syntax নয়, **system** গুরুত্বপূর্ণ। বেশিরভাগ Node.js/Python; copy-paste করে **deploy** করে run করুন। |
| Login/Register কি interview-এ FR হিসেবে লিখবো? | Real design-এ হ্যাঁ। Interview-এ সময় নষ্ট করবেন না — এটা সব system-এ common। |

---

## 13. How to Learn in This Course

| উৎস | অবদান | ভূমিকা |
|------|-------|--------|
| 🧪 **Lab** | **৮০–৯০%** | মূল জ্ঞান — *"Lab must!"* |
| 🎥 Recorded video + Live class | ১০–২০% | Helper (theory ও আলোচনা) |

**টিপস:**
- সব lab **একাধিকবার** করুন, শুধু lab-এর লেখা follow করবেন না।
- AI/Claude-কে প্রশ্ন করে বুঝুন। Split-screen: এক পাশে lab, অন্য পাশে AI। AI-কে diagram বানাতে বলুন, Excalidraw-তে আঁকুন।
- Live class নিয়মিত নয় — আলোচনাভিত্তিক বিষয়ে হয়। Pure theory recorded video-তে।
- AWS lab-এ temporary credential পাবেন (১–২ ঘণ্টার জন্য)।

**পরের ধাপ:** *Requirement Teardown* (২টা session) — একটা prompt থেকে কীভাবে FR / NFR / Scope বের করতে হয় তার আরও structured অনুশীলন। Module 1-এর lab শুধু এই structure practice করা (কোনো command নেই)।

---

## 14. Cheat Sheet / এক নজরে

```
DELIVERY FRAMEWORK
Requirements (5–7) → Entities (3–5) → API (5–7) → HLD (10–15) → Deep Dive (10–15)

REQUIREMENT = 3 প্রশ্ন
  What?     → Functional      → Verbs                     → "shall"
  How well? → Non-Functional  → Adjectives + Numbers      → "should"
  How far?  → Scope In/Out    → Boundary / Assumptions / Constraints / Dependencies

FR quality    : Atomic · Testable · Unambiguous
NFR golden    : "A NFR without a number is just a wish"
FR  → Features → High Level Design
NFR → Architecture → Deep Dive
FR defer করা যায়; NFR যায় না
NFR = Negotiation (Security↔Usability, Performance↔Consistency, Availability↔Cost)
Cost to fix : Requirements 1x · Design 5x · Coding 10x · Testing 25x · Production 100x
```

**Interview-র সোনালি নিয়ম:**

1. যা শুরু করবেন, **শেষ** করতে পারবেন এমন requirement-ই রাখুন
2. **Assumption নয়, clarify করুন**
3. সবকিছুতে **সংখ্যা** দিন
4. **Trade-off** স্পষ্ট বলুন
5. **কোথায় থামতে হবে** জানুন — এটাই বড় skill

---

## 15. Practice Checklist

কোনো নতুন system (যেমন URL Shortener, Rate Limiter, Chat App) পেলে এই checklist ধরে এগোন:

- [ ] ৩–৪টা **FR** লিখেছি? (Verb, `shall`, Atomic, Testable, Unambiguous)
- [ ] ৩–৪টা **NFR** লিখেছি **সংখ্যাসহ**?
- [ ] **Scope Out** লিখেছি এবং কারণ বলতে পারি?
- [ ] কোনো **assumption** করেছি কিনা — থাকলে clarify করেছি?
- [ ] Constraints (time/budget/platform) ও Dependencies (legal/payment) ভেবেছি?
- [ ] ৩–৫টা মূল **Entity** চিহ্নিত করেছি?
- [ ] প্রতিটা FR-এর জন্য **API endpoint** আছে?
- [ ] HLD-তে server / DB / cache / data flow এঁকেছি?
- [ ] Deep Dive-এ NFR, edge case ও bottleneck আলোচনা করেছি?
- [ ] সময় ভাগ ঠিক আছে (≈ ৫০–৬০ মিনিট)?

### ✍️ নিজে চেষ্টা করুন: "Ride Sharing App" (উদাহরণ)

| | উদাহরণ উত্তর |
|---|---|
| **FR** | Rider ride request করতে পারবে · Driver accept/reject করতে পারবে · Rider fare estimate দেখতে পারবে |
| **NFR** | ৯৫% ride-match ≤ ২ সেকেন্ড · Uptime ≥ ৯৯.৯% · ৫ হাজার concurrent request |
| **Scope Out** | In-app chat, surge pricing, ride scheduling |
| **Entities** | Rider, Driver, Ride, Payment |
| **API** | `POST /rides` · `GET /rides/{id}` · `POST /rides/{id}/accept` |

---

## 16. Glossary

| Term | বাংলা অর্থ / ব্যাখ্যা |
|------|---------------------|
| **FR** | Functional Requirement — সিস্টেম *কী* করবে |
| **NFR** | Non-Functional Requirement — সিস্টেম *কত ভালোভাবে* করবে |
| **HLD / LLD** | High / Low Level Design |
| **Entity** | সিস্টেমের মূল জিনিস (User, Order, Rider...) |
| **API** | Application Programming Interface — সিস্টেমের সাথে কথা বলার দরজা |
| **REST** | HTTP + JSON ভিত্তিক API style |
| **RPC / gRPC** | Service-to-service দ্রুত যোগাযোগের protocol |
| **Latency** | একটা request-এর response আসতে কত সময় লাগে |
| **Percentile (p95)** | ৯৫% request এই সময়ের মধ্যে শেষ হয় |
| **Concurrent users** | একই সময়ে যত user ব্যবহার করছে |
| **Availability / Uptime** | সিস্টেম কত শতাংশ সময় চালু থাকে |
| **SLA / SLO** | Service Level Agreement / Objective — client-কে দেওয়া মানের প্রতিশ্রুতি |
| **Scalability** | লোড বাড়লে সামলানোর ক্ষমতা |
| **Cache / TTL** | দ্রুত data রাখার জায়গা / কতক্ষণ রাখবে |
| **Sharding** | Database ভাগ করে একাধিক জায়গায় রাখা |
| **Bottleneck** | যে অংশ পুরো system-কে ধীর করে |
| **Edge case** | বিরল বা ব্যতিক্রমী পরিস্থিতি |
| **MFA** | Multi-Factor Authentication |
| **COD** | Cash on Delivery |
| **CAP Theorem** | Consistency, Availability, Partition tolerance-এর মধ্যে trade-off (পরের module-এ) |
| **Scope** | কী বানাবো/বানাবো না তার সীমানা |
| **Assumption** | যাচাই না করে ধরে নেওয়া কিছু (ঝুঁকিপূর্ণ!) |
| **Constraint** | সীমাবদ্ধতা (time, budget, platform) |
| **Dependency** | অন্য কিছুর ওপর নির্ভরতা (legal, merchant account) |

---

## 17. Folder Contents

```
1 - Delivery Framework, Requirement Teardown/
├── README.md                                           ← এই ডকুমেন্ট
├── 1 -Delivery Framework, Requirement Teardown Lecture Note.docx
└── raw content/
    ├── script.txt          # Live class transcript (Bengali + English)
    ├── Screenshot.2png.png # Delivery Framework diagram
    ├── images.png          # HLD vs LLD
    ├── Screenshot4.png     # Cost of late fixes graph
    ├── Screenshot5.png     # Mental model (What / How well / How far)
    ├── Screenshot6.png     # Sample FRs + Quality checks
    ├── Screenshot7.png     # Qualities, not features
    ├── Screenshot8.png     # Golden rule for NFR
    ├── Screenshot9.png     # FR vs NFR comparison
    ├── Screenshot10.png    # Trade-offs, Assumptions, Constraints
    └── Screenshot1.png     # (blank image)
```

> 📝 **Note:** The transcript is auto-generated and some Bengali words are garbled, so a few terms were reconstructed from context. Examples include "Motijheel", "GPS" and "shall". Please cross-check with the recorded video if anything looks unclear.
