# Lab 1 — gRPC vs. REST in Practice

> **Module 2 · Distributed Systems Abstractions, Consistency & Failure Models**
> একই `GetUser` কাজ REST (HTTP/JSON) এবং gRPC (HTTP/2 + Protobuf) দিয়ে বানিয়ে **Wire Size, Latency ও Throughput** মেপে তুলনা করার Hands-on Lab।

---

## Table of Contents

1. [Overview & Learning Objectives](#1-overview--learning-objectives)
2. [Background: API কী?](#2-background-api-কী)
3. [REST কী?](#3-rest-কী)
4. [gRPC কী?](#4-grpc-কী)
5. [REST vs gRPC — মূল পার্থক্য](#5-rest-vs-grpc--মূল-পার্থক্য)
6. [Lab Setup & Project Structure](#6-lab-setup--project-structure)
7. [`package.json`](#7-packagejson)
8. [`user.proto` — gRPC Contract](#8-userproto--grpc-contract)
9. [`rest-server.js`](#9-rest-serverjs)
10. [`grpc-server.js`](#10-grpc-serverjs)
11. [`measure-size.js` — Wire Size Measurement](#11-measure-sizejs--wire-size-measurement)
12. [Tools Install (Ubuntu) & Windows Note](#12-tools-install-ubuntu--windows-note)
13. [Servers চালু করা](#13-servers-চালু-করা)
14. [Load Testing: `wrk` ও `ghz`](#14-load-testing-wrk-ও-ghz)
15. [Performance Metrics Glossary](#15-performance-metrics-glossary)
16. [Results & Analysis](#16-results--analysis)
17. [কখন REST, কখন gRPC?](#17-কখন-rest-কখন-grpc)
18. [Common Mistakes & Troubleshooting](#18-common-mistakes--troubleshooting)
19. [Interview Questions](#19-interview-questions)
20. [Revision Notes & Cheat Sheet](#20-revision-notes--cheat-sheet)
21. [Key Takeaways](#21-key-takeaways)

> **Convention:** 📘 **Instructor covered** = lab document-এ সরাসরি আছে। 💡 **Supplementary** = বোঝার সুবিধার জন্য অতিরিক্ত ব্যাখ্যা। 🔎 **Verified** = আমি এই repo-তে code চালিয়ে যাচাই করেছি।

---

## 1. Overview & Learning Objectives

এই Lab-এর মূল উদ্দেশ্য: **একই কাজ দুই পদ্ধতিতে বাস্তবায়ন করে দেখা — কোনটিতে Data কম পাঠাতে হয়, কোনটিতে Response দ্রুত আসে, কোনটি বেশি Request সামলাতে পারে।**

উদাহরণ কাজ: **`GetUser`** — User ID (`u-42`) দিয়ে একজন User-এর তথ্য আনা।

এই Lab শেষে তুমি পারবে:

- REST ও gRPC-এর architecture ও communication model ব্যাখ্যা করতে।
- `.proto` file লিখে gRPC service contract তৈরি করতে।
- Express দিয়ে REST server ও `@grpc/grpc-js` দিয়ে gRPC server বানাতে।
- JSON ও Protobuf-এর **wire size** মাপতে।
- `wrk` (HTTP) ও `ghz` (gRPC) দিয়ে load test চালাতে এবং **p50 / p99 latency, throughput, histogram** পড়তে।
- Benchmark result-এর সীমাবদ্ধতা ও অসঙ্গতি (যেমন নিচের [§11.4](#114--verified-0-byte-request-এর-আসল-কারণ)) ধরতে পারবে।

### Lab-এর তিনটি Measurement

| # | Metric | প্রশ্ন |
|---|---|---|
| 1 | **Wire Format Size** | Network দিয়ে Request + Response পাঠাতে কত Byte লাগে? |
| 2 | **Latency** | একটি Request পাঠানোর পর Response পেতে কত সময় লাগে? |
| 3 | **Throughput** | প্রতি সেকেন্ডে কতগুলো Request সফলভাবে Handle হয়? |

শুধু "API কাজ করছে কি না" দেখলে Performance বোঝা যায় না। একটি API সঠিক Result দিয়েও অনেক বেশি Data পাঠাতে পারে, বা Traffic বাড়লে ধীর হয়ে যেতে পারে।

---

## 2. Background: API কী?

Website-এর Frontend সাধারণত সরাসরি Database-এর সঙ্গে কথা বলে না। মাঝখানে **Backend Server** থাকে।

```mermaid
flowchart LR
    A["Frontend / Client<br/>(Website বা Mobile App)"] -- "API Request / Response" --> B["Backend Server<br/>(Business Logic & Data Processing)"]
    B --> C[("Database<br/>User-এর তথ্য")]
```

**API (Application Programming Interface)** হলো এমন একটি নির্দিষ্ট নিয়ম/মাধ্যম, যার সাহায্যে দুটি Software বা System একে অপরের সঙ্গে যোগাযোগ করে।

1. Frontend বলল: "`u-42` ID-এর User-এর তথ্য দরকার।"
2. Backend Request গ্রহণ করল ও তথ্য বের করল।
3. Backend তথ্য ফেরত দিল।

REST ও gRPC হলো এই যোগাযোগের **দুটি আলাদা পদ্ধতি**।

---

## 3. REST কী?

**REST = Representational State Transfer** — API Design-এর একটি **Architectural Style** (নীতির সমষ্টি)। সাধারণত **HTTP** ব্যবহার করে এবং Data আদান-প্রদানে **JSON** ব্যবহার করে।

### 3.1 Request ও Response

```http
GET /users/u-42
```

| অংশ | অর্থ |
|---|---|
| `GET` | HTTP Method — Data চাওয়া |
| `/users/u-42` | URL / Endpoint |
| `users` | Resource |
| `u-42` | নির্দিষ্ট User-এর ID |

Response Body (JSON):

```json
{
  "user_id": "u-42",
  "name": "Anika Rahman",
  "email": "anika@example.com"
}
```

### 3.2 JSON কী?

**JavaScript Object Notation** — Data সংরক্ষণ ও আদান-প্রদানের **Text-based** Format।

```json
{ "name": "Anika", "age": 25, "is_active": true }
```

`name` → String, `age` → Number, `is_active` → Boolean। মানুষ সহজে পড়তে পারে এবং প্রায় সব Language সমর্থন করে।

### 3.3 REST Flow (Lab diagram)

<p align="center">
  <img src="raw%20content/rest.png" alt="REST: Service A sends HTTP GET /users/123 with JSON, Service B returns 200 OK with JSON" width="760">
</p>

*চিত্র ১ — REST: Service A → `GET /users/123` (Content-Type: application/json); Service B → `200 OK` + JSON body।*

```mermaid
sequenceDiagram
    participant C as Client
    participant S as REST API Server
    C->>S: HTTP GET /users/u-42
    S->>S: User খুঁজে বের করে
    S-->>C: 200 OK + JSON body
```

### 3.4 সুবিধা ও সীমাবদ্ধতা

| সুবিধা | সীমাবদ্ধতা |
|---|---|
| সহজে বোঝা ও ব্যবহার করা যায় | JSON-এ Field Name (`"user_id"`, `"name"`…) প্রতিবার Text হিসেবে পাঠাতে হয় |
| Browser সরাসরি HTTP Request পাঠাতে পারে | একই তথ্য Binary Format-এর তুলনায় বেশি জায়গা নেয় |
| JSON সহজে Debug করা যায় | কিছু Workload-এ Serialization ও Transfer-এর বাড়তি খরচ |
| প্রায় সব Language/Platform সমর্থন করে | |

---

## 4. gRPC কী?

**gRPC = Google Remote Procedure Call** — একটি **RPC Framework**।

### 4.1 Remote Procedure Call (RPC)

- **Procedure/Function** — নির্দিষ্ট কাজ করার Code।
- **Call** — Function চালানোর নির্দেশ।
- **Remote** — নিজের Computer/Process-এর বাইরে, Network-এর অন্য পাশে।

অর্থাৎ Service A এমনভাবে `GetUser("u-42")` লেখে যেন সেটি Local Function, কিন্তু আসলে Function-টি Network-এর অন্য পাশের Server-এ চলে।

### 4.2 gRPC-এর দুটি ভিত্তি

| Technology | ভূমিকা |
|---|---|
| **Protocol Buffers (Protobuf)** | Data-কে Compact **Binary** Format-এ Encode করে |
| **HTTP/2** | Transport Protocol; **Multiplexing** সমর্থন করে |

**Serialization** = Object/Data Structure-কে এমন Format-এ রূপান্তর, যাতে Network দিয়ে পাঠানো বা Store করা যায়। REST-এ সাধারণত JSON Text, gRPC-এ Protobuf Binary। Binary মানুষের চোখে পড়া কঠিন, কিন্তু অনেক ক্ষেত্রে কম Byte লাগে।

**Multiplexing (HTTP/2)** = একই Connection-এ একাধিক Request/Response একসঙ্গে চালানো। ফলে প্রতি Request-এ আলাদা Connection খোলার প্রয়োজন কমে।

### 4.3 gRPC Flow (Lab diagram)

<p align="center">
  <img src="raw%20content/grpc.png" alt="gRPC: Service A calls GetUser(user_id: 123) over Protobuf binary, Service B returns the response" width="760">
</p>

*চিত্র ২ — gRPC: `Method: GetUser`, `Request: (user_id: 123)` → Protobuf (binary) → Response `{id, name, email}`।*

```mermaid
sequenceDiagram
    participant C as gRPC Client
    participant S as gRPC Server
    C->>S: GetUser(user_id="u-42")  [Protobuf binary over HTTP/2]
    S->>S: GetUser function চালায়
    S-->>C: UserResponse  [Protobuf binary over HTTP/2]
```

> ⚠️ **সতর্কতা (Instructor):** gRPC সব পরিস্থিতিতে REST-এর চেয়ে দ্রুত হবে — এমন নয়। Performance নির্ভর করে Workload, Implementation, Network ও অন্যান্য বিষয়ের ওপর।

---

## 5. REST vs gRPC — মূল পার্থক্য

<p align="center">
  <img src="raw%20content/Rest-vs-grpc.png" alt="Side-by-side comparison of REST (JSON) and gRPC (Protobuf binary)" width="900">
</p>

*চিত্র ৩ — পাশাপাশি তুলনা: REST (বাম, নীল) বনাম gRPC (ডান, সবুজ)।*

| বিষয় | REST | gRPC |
|---|---|---|
| ধরন | API Architectural Style | RPC Framework |
| Communication | HTTP | সাধারণত HTTP/2 |
| Data Format | সাধারণত JSON | Protocol Buffers |
| Data Type | Text-based | Binary |
| Request | HTTP Method + URL | Service Method Call |
| Readability | সহজে পড়া যায় | সরাসরি পড়া কঠিন |
| ব্যবহার | Browser, Public API | Service-to-Service |

**E-commerce উদাহরণ:** User Service, Order Service, Payment Service। Order Service-এর User-এর তথ্য দরকার হলে —
REST: `GET /users/u-42` · gRPC: `UserService.GetUser(user_id: "u-42")`। কাজ একই, যোগাযোগের পদ্ধতি আলাদা।

---

## 6. Lab Setup & Project Structure

**Environment (Instructor):** Fresh **Ubuntu 20.04 Virtual Machine** (Software দিয়ে তৈরি Virtual Computer), সঙ্গে VS Code, Load Balancer feature (Lab-এর Application বাইরে থেকে Access করার জন্য) এবং Session শেষ করার Stop/Exit icon। Load Balancer কীভাবে Configure করা, তা Lab document-এ বিস্তারিত নেই।

```text
m2-l1/
├── package.json
├── proto/
│   └── user.proto
├── rest-server.js
├── grpc-server.js
└── measure-size.js
```

| File | কাজ |
|---|---|
| `package.json` | Project Configuration, Dependencies, npm scripts |
| `proto/user.proto` | gRPC Service ও Data Structure-এর Contract |
| `rest-server.js` | REST Server (Port **3000**) |
| `grpc-server.js` | gRPC Server (Port **50051**) |
| `measure-size.js` | JSON বনাম Protobuf Byte Size তুলনা |

> **Fair Comparison:** দুই Server-ই **হুবহু একই User Record** ফেরত দেয়। শুধু Format আলাদা — তাই তুলনা ন্যায্য।

---

## 7. `package.json`

```json
{
  "name": "rpc-vs-rest",
  "version": "1.0.0",
  "private": true,
  "description": "Lab 1 - RPC vs REST comparison",
  "scripts": {
    "rest": "node rest-server.js",
    "grpc": "node grpc-server.js",
    "size": "node measure-size.js"
  },
  "dependencies": {
    "@grpc/grpc-js": "^1.10.0",
    "@grpc/proto-loader": "^0.7.10",
    "express": "^4.19.2",
    "protobufjs": "^7.3.0"
  }
}
```

| Dependency | কাজ |
|---|---|
| `express` | Node.js Web Framework — REST API বানাতে |
| `@grpc/grpc-js` | Node.js-এ gRPC Server/Client |
| `@grpc/proto-loader` | `.proto` পড়ে gRPC-এর ব্যবহারযোগ্য Definition-এ রূপান্তর |
| `protobufjs` | Protobuf Encode/Decode — এখানে Size মাপতে |

**npm scripts:** `npm run rest` = `node rest-server.js`; `npm run grpc`; `npm run size`। বড় Command বারবার না লিখে Shortcut।

---

## 8. `user.proto` — gRPC Contract

`.proto` হলো Protocol Buffers-এর **Schema / Contract**: কোন Service আছে, কী Method আছে, Request ও Response-এর Structure কী — Client ও Server-এর মধ্যকার চুক্তি।

```protobuf
syntax = "proto3";

package user;

service UserService {
  rpc GetUser (UserRequest) returns (UserResponse);
}

message UserRequest {
  string user_id = 1;
}

message UserResponse {
  string   user_id    = 1;
  string   name       = 2;
  string   email      = 3;
  string   created_at = 4;          // ISO-8601 string
  Preferences preferences = 5;      // nested message -> nested object
  repeated string tags = 6;         // repeated -> JSON array
}

message Preferences {
  string theme        = 1;
  string language     = 2;
  bool   email_opt_in = 3;
  int32  page_size    = 4;
}
```

### 8.1 লাইন-বাই-লাইন

| অংশ | ব্যাখ্যা |
|---|---|
| `syntax = "proto3"` | Protobuf Version 3 Syntax |
| `package user;` | Package নাম; পরে Method-এর পূর্ণ নাম হয় `user.UserService/GetUser` |
| `service UserService { rpc GetUser ... }` | Service ও তার RPC Method; Client `UserRequest` পাঠায়, Server `UserResponse` ফেরত দেয় |
| `message` | Protobuf-এ Data Structure |
| `string user_id = 1;` | `string` = Type, `user_id` = Field Name, **`1` = Field Number (Tag)** |

**Field Number কেন গুরুত্বপূর্ণ?** Binary Encoding-এ Field-এর *নাম* নয়, *Number* পাঠানো হয়। এজন্যই Protobuf JSON-এর চেয়ে Compact। 💡 একবার ব্যবহৃত Field Number পরে বদলানো উচিত নয় — তাহলে পুরোনো Client/Server-এর সঙ্গে Compatibility ভেঙে যায়।

**Nested Message:** `Preferences preferences = 5;` — একটি Message-এর ভেতর আরেকটি Message (JSON-এ nested object)।

**`repeated`:** `repeated string tags = 6;` — একই Field-এ একাধিক Value (JSON-এ Array, যেমন `["beta-tester","newsletter"]`)।

**Preferences-এর Field:** `theme`, `language`, `email_opt_in` (`bool`), `page_size` (`int32` = 32-bit Integer)।

### 8.2 proto3 Default Values

> *"proto3 syntax means default values are omitted on the wire"* — Instructor

Scalar Field Default Value-তে থাকলে (`""`, `false`, `0`) সাধারণত Binary Message-এ Encode হয় না। Non-default Value (যেমন `user_id = "u-42"`) Encode হয়। এটি §11.4-এ গুরুত্বপূর্ণ।

---

## 9. `rest-server.js`

```javascript
// REST/JSON server. Same payload shape as the gRPC UserResponse.
// Port: 3000

const express = require("express");

const app = express();
const PORT = 3000;

// Canonical user record - keep field values IDENTICAL to grpc-server.js
// so payloads compare 1:1 across protocols.
const USERS = {
  "u-42": {
    user_id: "u-42",
    name: "Anika Rahman",
    email: "anika@example.com",
    created_at: "2024-03-15T08:42:11Z",
    preferences: {
      theme: "dark",
      language: "en-US",
      email_opt_in: true,
      page_size: 25,
    },
    tags: ["beta-tester", "newsletter", "power-user", "founding-member"],
  },
};

app.get("/users/:id", (req, res) => {
  const user = USERS[req.params.id];
  if (!user) return res.status(404).json({ error: "not_found" });
  res.json(user);
});

app.listen(PORT, () => {
  console.log(`REST listening on http://127.0.0.1:${PORT}`);
  console.log(`Try: curl http://127.0.0.1:${PORT}/users/u-42`);
});
```

| অংশ | ব্যাখ্যা |
|---|---|
| `require("express")` | Node.js Module Import |
| `express()` / `PORT = 3000` | Application তৈরি; **Port** = Computer-এ কোন Application-এ Request যাবে তা চিহ্নিত করার Endpoint |
| `USERS` | **Hardcoded, in-memory** Data — বাস্তব Database নেই। Key `"u-42"` দিয়ে Lookup |
| `app.get("/users/:id", …)` | GET Endpoint; `:id` = **Dynamic Route Parameter** (`/users/u-42` → `req.params.id === "u-42"`) |
| `res.status(404).json({error:"not_found"})` | User না থাকলে **404 Not Found** |
| `res.json(user)` | Object-কে JSON-এ রূপান্তর করে পাঠায় (Status 200) |
| `app.listen` | Server চালু করে; `127.0.0.1` = Loopback (নিজের Computer) |

### Server চালু ও পরীক্ষা

<p align="center"><img src="raw%20content/rest-server.png" alt="Terminal: node rest-server.js prints REST listening on http://127.0.0.1:3000"></p>

*চিত্র ৪ — REST Server চালু; Terminal-এ `REST listening on http://127.0.0.1:3000`।*

```bash
node rest-server.js
curl http://127.0.0.1:3000/users/u-42
```

`curl` = Command-line HTTP Client। এটি Port 3000-এর `/users/u-42`-এ GET Request পাঠায়।

---

## 10. `grpc-server.js`

```javascript
// gRPC server. Same canonical user record as rest-server.js.
// Port: 50051

const path = require("path");
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const PROTO_PATH = path.join(__dirname, "proto", "user.proto");

const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
});
const proto = grpc.loadPackageDefinition(packageDef).user;

// Canonical record - same field values as rest-server.js
const USERS = {
  "u-42": {
    user_id: "u-42",
    name: "Anika Rahman",
    email: "anika@example.com",
    created_at: "2024-03-15T08:42:11Z",
    preferences: {
      theme: "dark",
      language: "en-US",
      email_opt_in: true,
      page_size: 25,
    },
    tags: ["beta-tester", "newsletter", "power-user", "founding-member"],
  },
};

function getUser(call, callback) {
  const u = USERS[call.request.user_id];
  if (!u) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: "user not found",
    });
  }
  callback(null, u);
}

const server = new grpc.Server();
server.addService(proto.UserService.service, { GetUser: getUser });

server.bindAsync(
  "127.0.0.1:50051",
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) return console.error("bindAsync failed:", err);
    console.log(`gRPC listening on 127.0.0.1:${port}`);
    console.log(
      `Try: grpcurl -plaintext -import-path ./proto -proto user.proto ` +
        `-d '{"user_id":"u-42"}' 127.0.0.1:${port} user.UserService/GetUser`,
    );
  },
);
```

### 10.1 ব্যাখ্যা

| অংশ | ব্যাখ্যা |
|---|---|
| `path.join(__dirname, "proto", "user.proto")` | `__dirname` = চলমান File-এর Directory; ফলে `proto/user.proto` নির্ভরযোগ্যভাবে পাওয়া যায় |
| `protoLoader.loadSync(...)` | `.proto` লোড করে। `keepCase: true` → `user_id` নাম যেমন আছে তেমন থাকে (নইলে `userId` হয়ে যায়); `longs: String`, `enums: String` → Long/Enum String হিসেবে; `defaults: true` → Default Value-ও Object-এ থাকে |
| `grpc.loadPackageDefinition(...).user` | `user` Package থেকে `UserService` ইত্যাদি পাওয়া যায় |
| `getUser(call, callback)` | `call.request` = Client-এর Request (`call.request.user_id`)। `callback(err, result)` — `null` মানে Error নেই |
| `grpc.status.NOT_FOUND` | REST-এর **404**-এর সমতুল্য gRPC Status |
| `new grpc.Server()` + `addService(...)` | `.proto`-এর Contract-কে বাস্তব `getUser` Function-এর সঙ্গে যুক্ত করে |
| `bindAsync("127.0.0.1:50051", createInsecure(), …)` | Address/Port-এ Bind। `createInsecure()` = **TLS ছাড়া** — শুধু Local Lab-এর জন্য; Production-এ TLS ব্যবহার করা উচিত |

<p align="center"><img src="raw%20content/grpc-server.png" alt="Terminal: node grpc-server.js prints gRPC listening on 127.0.0.1:50051 and a grpcurl hint"></p>

*চিত্র ৫ — gRPC Server চালু; `gRPC listening on 127.0.0.1:50051`।*

### 10.2 `grpcurl` দিয়ে পরীক্ষা

```bash
grpcurl -plaintext -import-path ./proto -proto user.proto \
  -d '{"user_id":"u-42"}' 127.0.0.1:50051 user.UserService/GetUser
```

| Option | কাজ |
|---|---|
| `-plaintext` | TLS ছাড়া |
| `-import-path ./proto` | Proto Directory |
| `-proto user.proto` | Proto File |
| `-d` | Request Data |
| `127.0.0.1:50051` | Server Address |
| `user.UserService/GetUser` | `package.Service/Method` |

### 10.3 REST বনাম gRPC Handler — পাশাপাশি

| | REST (Express) | gRPC |
|---|---|---|
| Input | `req.params.id` | `call.request.user_id` |
| Success | `res.json(user)` | `callback(null, u)` |
| Not found | `res.status(404).json(...)` | `callback({code: NOT_FOUND, ...})` |

---

## 11. `measure-size.js` — Wire Size Measurement

একই Request/Response-কে **JSON** ও **Protobuf**-এ Encode করে Byte Size মাপে।

```javascript
const path = require("path");
const protobuf = require("protobufjs");

function row(label, value, unit) {
  console.log(`  ${label.padEnd(28)} ${String(value).padStart(10)} ${unit}`);
}

const PROTO_PATH = path.join(__dirname, "proto", "user.proto");
const root = protobuf.loadSync(PROTO_PATH);

function make(typeName) {
  const T = root.lookupType(typeName);
  return (obj) => T.encode(T.fromObject(obj)).finish();
}

const encodeUserRequest = make("user.UserRequest");
const encodeUserResponse = make("user.UserResponse");

const req = { user_id: "u-42" };
const resp = { /* একই User record: user_id, name, email, created_at, preferences, tags */ };

const reqJson = JSON.stringify(req);
const respJson = JSON.stringify(resp);
const restReqBytes = Buffer.byteLength(reqJson, "utf8");
const restRespBytes = Buffer.byteLength(respJson, "utf8");

// gRPC framing: 1 byte compressed flag + varint length prefix.
// Simplified to 5 bytes here only because the payload is small and uncompressed.
const GRPC_FRAMING_BYTES = 5;
const grpcReqBuf = encodeUserRequest(req);
const grpcRespBuf = encodeUserResponse(resp);
const grpcReqBytes = grpcReqBuf.length + GRPC_FRAMING_BYTES;
const grpcRespBytes = grpcRespBuf.length + GRPC_FRAMING_BYTES;

// ... console output ...
const saved =
  1 - (grpcReqBytes + grpcRespBytes) / (restReqBytes + restRespBytes);
```

(পূর্ণ source: [m2-l1/measure-size.js](m2-l1/measure-size.js))

### 11.1 কী কী হচ্ছে

| অংশ | ব্যাখ্যা |
|---|---|
| **Byte** | ৮ Bit; Network-এ কত Byte যায় তা Bandwidth-এ প্রভাব ফেলে |
| `JSON.stringify` | Object → JSON Text |
| `Buffer.byteLength(str, "utf8")` | UTF-8 Encoding-এ String-এর Byte সংখ্যা |
| `make(typeName)` | Schema Lookup করে Encoder Function বানায় (`fromObject` → `encode` → `finish`) |
| `GRPC_FRAMING_BYTES = 5` | প্রতিটি gRPC Message-এর আগে **১ Byte** Compression Flag + **৪ Byte** Message Length |
| `saved` | `1 − (gRPC মোট / REST মোট)` |

### 11.2 Lab-এর Output

<p align="center"><img src="raw%20content/mesure.png" alt="Output of node measure-size.js: REST 274 bytes, gRPC 112 bytes, saved 59.12 percent"></p>

*চিত্র ৬ — `node measure-size.js` (Lab-এর Output)।*

| | Request | Response | Total |
|---|---|---|---|
| REST (JSON) | 18 B | 256 B | **274 B** |
| gRPC (Protobuf + 5B framing) | 0 + 5 = 5 B | 102 + 5 = 107 B | **112 B** |

`saved = 1 − 112/274 ≈ 59.12 %`

### 11.3 কেন Protobuf ছোট?

JSON-এ `"user_id"`, `"name"` ইত্যাদি Field নাম প্রতিবার Text হিসেবে যায়। Protobuf-এ Schema আগে থেকেই দুই পক্ষ জানে, তাই শুধু **Field Number + Value** Encode হয়। Number/Boolean-ও Text-এর বদলে Compact Binary।

**সীমাবদ্ধতা (Instructor):** এই Script শুধু Body ও সরলীকৃত gRPC Message Framing মাপে। **HTTP/2 Headers, Connection-level Overhead, TLS** মাপা হয়নি — এটি সম্পূর্ণ Network Traffic নয়। REST-এর HTTP Headers-ও গোনা হয়নি।

### 11.4 🔎 Verified: "0 byte Request"-এর আসল কারণ

Instructor লক্ষ করেছেন: `req = { user_id: "u-42" }` Non-default Value, তাই Request Body **0 byte** হওয়ার কথা নয় — Table-এ অসঙ্গতি। Lab-এ কারণ দেওয়া নেই। আমি Repo-র code চালিয়ে কারণ পেয়েছি:

> `protobufjs.loadSync(PROTO_PATH)` **default-এ Field নাম camelCase-এ রূপান্তর করে** (`user_id` → `userId`)। `T.fromObject({ user_id: "u-42" })` তখন `user_id` Key চিনতে পারে না এবং **নীরবে বাদ দেয়** → Empty Message → **0 byte**।

যাচাই (`protobufjs` দিয়ে):

```text
Object.keys(UserRequest.fields)            → [ 'userId' ]
keepCase না দিলে  Request body              → 0 bytes
keepCase:true দিলে Request body             → 6 bytes   (tag 1B + length 1B + "u-42" 4B)
keepCase না দিলে  Response body             → 102 bytes (snake_case Field বাদ গেছে)
keepCase:true দিলে Response body            → 134 bytes
```

Response-এ `user_id`, `created_at`, `preferences.email_opt_in`, `preferences.page_size` — সব snake_case Field — হারিয়ে গিয়েছিল, তাই 102 byte। সঠিক হিসাব (`protobuf.loadSync(PROTO_PATH, { keepCase: true })` অথবা `protoLoader`-এর মতো `keepCase: true`):

| | Request | Response | Total |
|---|---|---|---|
| REST (JSON) | 18 B | 256 B | **274 B** |
| gRPC — Lab-এর (ত্রুটিপূর্ণ) | 0 + 5 | 102 + 5 | 112 B → saved **59.12 %** |
| gRPC — সংশোধিত (`keepCase: true`) | 6 + 5 = 11 | 134 + 5 = 139 | **150 B → saved ≈ 45.26 %** |

**ফলাফল:** gRPC তবুও **প্রায় ৪৫% কম Byte** ব্যবহার করে — সিদ্ধান্ত (Protobuf Compact) বদলায় না, কিন্তু Lab-এর 59.12% সংখ্যাটি অতিরঞ্জিত। বাস্তব gRPC Server (`proto-loader`-এ `keepCase: true` আছে) আসল 134-byte Response-ই পাঠায়।

> **শিক্ষা:** Benchmark-এর Output নিজে যাচাই করো। Silent Failure (unknown Key বাদ পড়া) সবচেয়ে বিপজ্জনক।

> 💡 আরও একটি ছোট নোট: Source-এর Comment-এ লেখা "varint length prefix" ঠিক নয়। gRPC Framing হলো **১ Byte Compressed-flag + ৪ Byte Big-endian Message-length** (মোট ৫, সবসময়)।

---

## 12. Tools Install (Ubuntu) & Windows Note

| Tool | কাজ |
|---|---|
| Node.js | JavaScript Server চালানো |
| npm | Package Install/Manage |
| `wrk` | REST (HTTP) Load Test |
| `ghz` | gRPC Load Test |

```bash
# 1. Package List Update
sudo apt update

# 2. Node.js 22 Repository Setup
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -

# 3. Node.js ও wrk Install
sudo apt install -y nodejs wrk

# 4. ghz Download
curl -fsSL -o /tmp/ghz.tar.gz https://github.com/bojand/ghz/releases/download/v0.121.0/ghz-linux-x86_64.tar.gz

# 5. Extract
tar -xzf /tmp/ghz.tar.gz -C /tmp ghz

# 6. PATH-এ রাখা
sudo mv /tmp/ghz /usr/local/bin/ghz

# 7. Project Directory + Dependencies
mkdir -p ~/code/proto && cd ~/code
npm install

# 8. Verify
node -v
npm -v
wrk --version
ghz --version
```

| Command/Flag | অর্থ |
|---|---|
| `sudo` | Administrator Permission |
| `apt` | Ubuntu/Debian Package Manager |
| `curl -f -s -S -L` | HTTP Error-এ Fail / Silent / Error দেখাও / Redirect Follow |
| `\|` | এক Command-এর Output অন্যটির Input |
| `-y` | Confirmation-এ Auto-Yes |
| `-o` | Output File নাম |
| `tar -x -z -f -C` | Extract / gzip / File / Target Directory |
| `/usr/local/bin` | System PATH-এর মধ্যে — `ghz` সরাসরি চালানো যায় |
| `mkdir -p` | Parent না থাকলে তৈরি করে |
| `&&` | আগের Command সফল হলে পরেরটি |
| `~` | Home Directory |

### Windows-এ চালালে (Supplementary 💡)

`wrk` **নেটিভ Windows-এ চলে না**। Lab-এর Ubuntu VM/WSL2 ব্যবহার করাই ভালো। Windows-এ `wrk --version` চালালে `CommandNotFoundException` আসবে — এটি Tool Install না থাকার Error, Project-এর Bug নয়।

| উপায় | নোট |
|---|---|
| **WSL2 (Ubuntu)** | `wsl --install`, তারপর উপরের Ubuntu Command — Lab-এর সবচেয়ে কাছাকাছি |
| `autocannon` (`npm i -g autocannon`) | `wrk`-এর বিকল্প; তবে ভিন্ন Engine, তাই সংখ্যা সরাসরি তুলনীয় নয় |
| `ghz` | Windows Binary আছে (GitHub Releases / Scoop) |

---

## 13. Servers চালু করা

তিনটি Terminal:

| Terminal | Command | Port | কাজ |
|---|---|---|---|
| **A** | `node rest-server.js` | 3000 | REST চালু রাখা |
| **B** | `node grpc-server.js` | 50051 | gRPC চালু রাখা |
| **C** | `wrk` / `ghz` / `node measure-size.js` | — | Testing |

```mermaid
flowchart LR
    subgraph Machine["Ubuntu VM (127.0.0.1)"]
        A["Terminal A<br/>REST :3000"]
        B["Terminal B<br/>gRPC :50051"]
        C["Terminal C<br/>wrk · ghz · measure-size"]
    end
    C -- "HTTP GET /users/u-42" --> A
    C -- "gRPC GetUser" --> B
```

Server-চালু Terminal বন্ধ করলে Server বন্ধ হয়ে যায় — Testing শেষ না হওয়া পর্যন্ত খোলা রাখো।

---

## 14. Load Testing: `wrk` ও `ghz`

**Load Testing** = একসঙ্গে অনেক Request পাঠিয়ে দেখা Server কত দ্রুত Response দেয়, কতগুলো Handle করে এবং চাপে কী হয়।

### 14.1 `wrk` — HTTP Benchmark

```bash
wrk -t4 -c64 -d10s http://127.0.0.1:3000/users/u-42
```

| Option | অর্থ |
|---|---|
| `-t4` | 4টি **Thread** (Process-এর ভেতর আলাদা Execution ধারা) |
| `-c64` | 64টি **Concurrent Connection** (একসঙ্গে ৬৪ Client) |
| `-d10s` | ১০ সেকেন্ড ধরে Test |

<p align="center"><img src="raw%20content/first-cmnd.png" alt="wrk output: 2637.55 requests/sec, average latency 41.51ms, 26509 requests in 10.05s"></p>

*চিত্র ৭ — `wrk` Output (Lab-এর উদাহরণ Run)।*

| Output | মান | অর্থ |
|---|---|---|
| Latency (Avg / Stdev / Max) | 41.51 ms / 106.46 ms / 1.28 s | Per-thread Latency; Stdev ও Max অনেক বড় → **Tail Latency সমস্যা** |
| Req/Sec (per thread) | 683.71 avg | প্রতি Thread-এর Throughput |
| Total | 26 509 requests in 10.05 s, 12.46 MB | |
| **Requests/sec** | **2637.55** | মোট Throughput |
| Transfer/sec | 1.24 MB | Network Data Rate |

> ⚠️ **অসঙ্গতি (Instructor):** এই Run-এ REST Throughput ≈ 2 637 req/s, কিন্তু §16-এর Comparison Table-এ 2 955.20 req/s। এগুলো **ভিন্ন Run**। Benchmark Run-to-Run বদলায় — তাই একাধিকবার চালিয়ে গড়/Median নেওয়া উচিত।

### 14.2 `ghz` — gRPC Benchmark

```bash
ghz --insecure --proto ./proto/user.proto \
    --call user.UserService/GetUser \
    -d '{"user_id":"u-42"}' \
    -c 64 -n 20000 -z 10s --format summary \
    127.0.0.1:50051
```

| Option | কাজ |
|---|---|
| `--insecure` | TLS ছাড়া |
| `--proto` | Proto File |
| `--call` | `package.Service/Method` |
| `-d` | Request Data |
| `-c 64` | ৬৪টি Concurrent Call |
| `-n 20000` | সর্বোচ্চ ২০ ০০০ Request |
| `-z 10s` | ১০ সেকেন্ড Duration |
| `--format summary` | Summary Report |

`-n` ও `-z` **দুটিই** সীমা — যেটি আগে পূর্ণ হয়। (নিচের Run-এ Count = 34 597 > 20 000, অর্থাৎ Duration `-z 10s`-ই কার্যকর হয়েছে; `ghz`-এ `-z` থাকলে `-n` উপেক্ষিত হয় — 💡 Tool-এর আচরণ হিসেবে Lab-এর Output থেকেই এটি দেখা যায়।)

<p align="center"><img src="raw%20content/ghz.png" alt="ghz summary: Count 34597, Total 10.00 s, Slowest 135.07 ms, Fastest 0.66 ms, Average 15.93 ms, Requests/sec 3458.81"></p>

*চিত্র ৮ — `ghz` Summary: Count 34 597, Average 15.93 ms, **3458.81 req/s**।*

<p align="center"><img src="raw%20content/histogram.png" alt="ghz response time histogram with the tallest bar near 14 ms"></p>

*চিত্র ৯ — Response Time Histogram: বেশিরভাগ Request ≈ 14–27 ms Bucket-এ।*

| Bucket (ms) | Count |
|---|---|
| 0.655 | 1 |
| **14.096** | **19 539** |
| 27.538 | 12 020 |
| 40.979 | 1 917 |
| 54.420 | 728 |
| 67.861 | 212 |
| 81.303 | 88 |
| 94.744 / 108.185 | 7 / 6 |
| 121.626 / 135.068 | 27 / 24 |

<p align="center"><img src="raw%20content/latency-distri.png" alt="ghz latency distribution (p50 13.18 ms, p99 54.88 ms) and status code distribution with 28 Unavailable"></p>

*চিত্র ১০ — Latency Distribution ও Status Code Distribution।*

| Percentile | Latency |
|---|---|
| 10 % | 8.69 ms |
| 25 % | 10.59 ms |
| **50 %** | **13.18 ms** |
| 75 % | 17.65 ms |
| 90 % | 26.51 ms |
| 95 % | 35.26 ms |
| **99 %** | **54.88 ms** |

**Status:** `[OK] 34 569` ও `[Unavailable] 28` (≈ 0.08 %)। Error: `code = Unavailable desc = error reading from server: … use of closed network connection`।

**`Unavailable` কেন?** Instructor: Test বন্ধ হওয়ার সময় কিছু Request/Connection শেষ করতে না পারলে এমন হতে পারে। 💡 Message-এ "use of closed network connection" ও Test-এর সময়সীমা শেষ হওয়ার সঙ্গে সামঞ্জস্যপূর্ণ — তবে সব `Unavailable`-কে স্বাভাবিক ধরে নেওয়া ঠিক নয়; Context ও সময় দেখে যাচাই করো।

---

## 15. Performance Metrics Glossary

| Term | ব্যাখ্যা |
|---|---|
| **Latency** | একটি Request শেষ হতে কত সময় (ms)। কম = ভালো |
| **Average Latency** | সব Latency-র যোগফল ÷ Request সংখ্যা; উদাহরণ: (10+20+30)/3 = 20 ms |
| **p50 (Median)** | ৫০% Request এই সময় বা তার কমে শেষ |
| **p99 (Tail Latency)** | ৯৯% Request এই সময়ের মধ্যে শেষ; সবচেয়ে ধীর ১% এর চেয়ে বেশি নিয়েছে |
| **Throughput** | প্রতি সেকেন্ডে Handle হওয়া Request (req/s) |
| **Histogram** | কত Request কোন Latency Range-এ পড়েছে তার Bar Graph |
| **Concurrency** | একই সময়ে চলমান Request/Connection সংখ্যা |
| **Wire size** | Network-এ পাঠানো Byte সংখ্যা |

**p99 কেন গুরুত্বপূর্ণ?** একটি API সাধারণত 10 ms-এ Response দিলেও মাঝে মাঝে 500 ms নিলে Average এই সমস্যা লুকিয়ে ফেলতে পারে; p99 ধীর Request-গুলো ধরিয়ে দেয়। ব্যবহারকারীর খারাপ অভিজ্ঞতা সাধারণত Tail Latency থেকেই আসে।

---

## 16. Results & Analysis

### 16.1 Lab-এর Final Comparison Table

| Metric | REST | gRPC |
|---|---|---|
| Request payload | 18 B | 5 B |
| Response payload | 256 B | 107 B |
| Total wire size | 274 B | 112 B |
| Latency p50 | 19.97 ms | 13.18 ms |
| Latency p99 | 469.03 ms | 54.88 ms |
| Throughput | 2 955.20 req/s | 3 458.81 req/s |

(gRPC-র p50 13.18, p99 54.88 ও 3458.81 req/s চিত্র ৮ ও ১০ থেকে যাচাইযোগ্য। REST-এর p50/p99/2955.20 Lab document-এর Table থেকে; সংশ্লিষ্ট `wrk --latency` Screenshot Lab-এ নেই।)

### 16.2 Instructor-এর সিদ্ধান্ত (Lab Result অনুযায়ী)

| Metric | gRPC-র সুবিধা |
|---|---|
| Wire size | ≈ 59.12 % কম (⚠️ নিচের সংশোধন দেখো) |
| Throughput | ≈ 17 % বেশি (3458.81 / 2955.20 ≈ 1.17) |
| p99 Latency | ≈ 8.5 গুণ কম (469.03 / 54.88 ≈ 8.55) |
| p50 Latency | ≈ 34 % কম |

### 16.3 সংশোধিত পর্যবেক্ষণ

- **Wire size:** §11.4 অনুযায়ী `keepCase` ত্রুটি ঠিক করলে সঠিক সংখ্যা **≈ 45 % কম (150 B vs 274 B)**।
- Result একটি **নির্দিষ্ট Lab Environment**-এর — সব Application/Environment-এ Guarantee নয়।
- `wrk` ও `ghz` **ভিন্ন Tool**; একই `-c64 -d10s` দিলেও Load পুরোপুরি অভিন্ন নয় (Connection Reuse, Request Generation ভিন্ন)।
- REST-এর Max Latency 1.28 s এবং বড় Stdev (চিত্র ৭) ইঙ্গিত দেয় REST Run-এ Tail Latency বেশি ছিল।
- Server ও Load Generator একই Machine-এ চলছে — CPU ভাগাভাগি হয়, তাই Absolute সংখ্যা Production-এর প্রতিনিধি নয়।
- ন্যায্য তুলনার জন্য: একই Environment, একই Request, একই Server Condition, একই Measurement Method, একাধিকবার Run।

---

## 17. কখন REST, কখন gRPC?

| gRPC উপযোগী | REST উপযোগী |
|---|---|
| Backend Service-to-Service Communication | Browser থেকে সরাসরি API ব্যবহার |
| অনেক Request আদান-প্রদান | Third-party Developer-দের Public API |
| Compact Binary Format দরকার | Human-readable JSON দরকার |
| Performance/Latency গুরুত্বপূর্ণ | সাধারণ Web/Mobile API |
| Client ও Server উভয়ই gRPC সমর্থন করে | Client gRPC সমর্থন করে না |

```mermaid
flowchart LR
    W["Website / Mobile App"] -- "REST (JSON)" --> G["API Gateway / Backend"]
    G -- "gRPC" --> O["Order Service"]
    O -- "gRPC" --> I["Inventory Service"]
    O -- "gRPC" --> P["Payment Service"]
```

এটি বাধ্যতামূলক নিয়ম নয় — একই System-এ REST ও gRPC একসঙ্গে ব্যবহার করা যায়।

---

## 18. Common Mistakes & Troubleshooting

| সমস্যা | কারণ | সমাধান |
|---|---|---|
| `wrk`/`ghz` : *not recognized* (PowerShell) | Tool Install নেই; `wrk` নেটিভ Windows-এ নেই | Ubuntu VM/WSL2; `ghz` Binary PATH-এ রাখো; নতুন Terminal খোলো |
| `Cannot find module 'express'` | `npm install` করা হয়নি | Project Directory-তে `npm install` |
| `EADDRINUSE` (Port 3000/50051) | Port আগে থেকেই ব্যবহৃত | পুরোনো Process বন্ধ করো |
| `ghz` : file not found / proto error | ভুল `--proto` Path | Project Root থেকে চালাও (`./proto/user.proto`) |
| gRPC Request Body `0 bytes` | `protobufjs` `user_id`→`userId` রূপান্তর | `loadSync(path, { keepCase: true })` |
| `Unavailable` শেষে কিছু | Test শেষে Connection বন্ধ | সংখ্যা কম হলে ও শেষে হলে স্বাভাবিক; নইলে তদন্ত করো |
| REST/gRPC-এর সংখ্যা মেলে না | ভিন্ন Run/Tool | একাধিকবার Run, Median নাও |
| gRPC Client `UNIMPLEMENTED`/TLS Error | `-plaintext`/`--insecure` ভুলে গেছ | Local-এ Insecure Flag দাও |

---

## 19. Interview Questions

### Beginner

**১. REST ও gRPC-এর মূল পার্থক্য কী?**
REST হলো HTTP-ভিত্তিক Architectural Style (সাধারণত JSON, Resource + Method)। gRPC হলো RPC Framework (সাধারণত HTTP/2 + Protobuf, Service Method Call)।

**২. Protobuf কী?**
Google-এর Binary Serialization Format; `.proto` Schema থেকে Compact Encoding।

**৩. `.proto` File-এর কাজ কী?**
Service, Method, Request/Response Message-এর Contract নির্ধারণ।

**৪. p99 Latency কী?**
৯৯% Request যে সময়ের মধ্যে শেষ হয়; Tail Latency নির্দেশ করে।

**৫. Throughput কী?** প্রতি সেকেন্ডে সফলভাবে Handle হওয়া Request।

### Intermediate

**৬. Protobuf-এ Field Number কেন লাগে?** Binary-তে Field নাম নয়, Number (Tag) পাঠানো হয় — ফলে ছোট Payload; Number বদলালে Compatibility ভাঙে।

**৭. HTTP/2 Multiplexing কী এবং gRPC-র জন্য কেন গুরুত্বপূর্ণ?** একই Connection-এ একাধিক Request/Response সমান্তরালে; Connection Overhead কমায়।

**৮. proto3-তে Default Value Wire-এ কেন থাকে না?** Bandwidth সাশ্রয়; Receiver Default ধরে নেয়। (তাই `""`, `0`, `false` Encode হয় না।)

**৯. Load Test-এ `-c64` ও `-t4`-এর পার্থক্য?** `-c` = Concurrent Connection, `-t` = Load Generator-এর Thread।

**১০. REST-এর 404-এর gRPC সমতুল্য কী?** `grpc.status.NOT_FOUND`।

### Advanced

**১১. কেন Average Latency-র বদলে p99 দেখা উচিত?** Average Outlier লুকায়; ব্যবহারকারী-অভিজ্ঞতা ও SLO Tail-এর ওপর নির্ভর করে। REST Run-এর Avg 41.51 ms কিন্তু Max 1.28 s — Tail স্পষ্ট।

**১২. এই Lab-এর Benchmark তুলনায় কী কী সীমাবদ্ধতা?** ভিন্ন Tool (`wrk` বনাম `ghz`); Client/Server একই Machine; In-memory Data (Database/Network নেই); HTTP/2 Header ও TLS অগণিত; Run-to-Run Variance; ছোট Payload।

**১৩. `measure-size.js` 0-byte Request দিল কেন?** `protobufjs` Default-এ `user_id`-কে `userId` করে; snake_case Object Key unknown হয়ে বাদ পড়ে → Empty Message। সমাধান `keepCase: true`। (Silent Data Loss-এর উদাহরণ।)

**১৪. gRPC Message Framing কেমন?** ১ Byte Compressed-flag + ৪ Byte Big-endian Length, তারপর Protobuf Body।

**১৫. কখন REST বাছবে যদিও gRPC দ্রুত?** Browser-direct Access, Public/Third-party API, Human-readable Debuggability, gRPC-অসমর্থিত Client।

---

## 20. Revision Notes & Cheat Sheet

### Quick Reference

| বিষয় | মান |
|---|---|
| REST Port / gRPC Port | 3000 / 50051 |
| REST Endpoint | `GET /users/:id` |
| gRPC Method | `user.UserService/GetUser` |
| REST Not Found | HTTP 404 `{"error":"not_found"}` |
| gRPC Not Found | `grpc.status.NOT_FOUND` |
| gRPC Framing | 5 Byte (1 flag + 4 length) |
| `keepCase: true` | Field নাম `user_id` অপরিবর্তিত রাখে |

### Commands

```bash
npm install                      # Dependencies
npm run rest | grpc | size       # Scripts
curl http://127.0.0.1:3000/users/u-42
grpcurl -plaintext -import-path ./proto -proto user.proto \
  -d '{"user_id":"u-42"}' 127.0.0.1:50051 user.UserService/GetUser
wrk -t4 -c64 -d10s http://127.0.0.1:3000/users/u-42
ghz --insecure --proto ./proto/user.proto --call user.UserService/GetUser \
    -d '{"user_id":"u-42"}' -c 64 -n 20000 -z 10s --format summary 127.0.0.1:50051
node measure-size.js
```

### Lab-এর স্ব-যাচাই প্রশ্ন (Document থেকে) — উত্তর

| # | প্রশ্ন | উত্তর |
|---|---|---|
| 1 | REST সাধারণত কোন Format? | **JSON** |
| 2 | gRPC Serialization Format? | **Protocol Buffers** |
| 3 | `user.proto`-র মূল কাজ? | **Service, Request ও Response-এর Contract নির্ধারণ** |
| 4 | p99 Latency? | **৯৯% Request যে সময়ের মধ্যে শেষ হয়** |
| 5 | REST Load Test Tool? | **wrk** |

---

## 21. Key Takeaways

1. REST = HTTP + (সাধারণত) JSON Text; gRPC = HTTP/2 + Protobuf Binary।
2. `.proto` হলো দুই পক্ষের Contract; Field Number-ই Wire Format-এর ভিত্তি।
3. তুলনা ন্যায্য রাখতে দুই Server-এ **একই Data** ব্যবহার হয়েছে।
4. Lab-এ gRPC কম Byte, কম p50/p99 Latency ও বেশি Throughput দেখিয়েছে — বিশেষত **p99 ≈ 8.5× ভালো**।
5. কিন্তু ফলাফল Environment-নির্ভর; Tool, Run ও Setup-এর পার্থক্য মাথায় রাখো।
6. **Benchmark-এর Output যাচাই করো** — `0 byte` Request-এর কারণ ছিল `keepCase` ত্রুটি; সংশোধনের পর Size Saving ≈ **45%**, 59% নয়।
7. Internal Service-to-Service-এ gRPC, Public/Browser-facing API-তে REST — আবার দুটি একসঙ্গেও ব্যবহার করা যায়।
