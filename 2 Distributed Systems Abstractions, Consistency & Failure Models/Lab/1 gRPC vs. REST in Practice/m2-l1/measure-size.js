// Measure the BYTE LENGTH of one request and one response on each side.
// Uses the SAME field values that the two real servers send.
// gRPC bytes reported = protobuf body bytes + 5 bytes gRPC framing.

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
const resp = {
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
};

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

console.log("\n== Wire payload size (one request + one response) ==\n");
console.log("-- REST  (HTTP/JSON body bytes only) --");
row("request  JSON", Buffer.byteLength(reqJson, "utf8"), "bytes");
row("response JSON", Buffer.byteLength(respJson, "utf8"), "bytes");
row("TOTAL   bytes sent+recv", restReqBytes + restRespBytes, "bytes");

console.log("\n-- gRPC  (protobuf body + 5-byte gRPC framing) --");
row("request  protobuf body", grpcReqBuf.length, "bytes");
row("response protobuf body", grpcRespBuf.length, "bytes");
row("request  + framing", grpcReqBytes, "bytes");
row("response + framing", grpcRespBytes, "bytes");
row("TOTAL   bytes sent+recv", grpcReqBytes + grpcRespBytes, "bytes");

console.log("\n-- Saved by gRPC over REST --");
const saved =
  1 - (grpcReqBytes + grpcRespBytes) / (restReqBytes + restRespBytes);
row("saved percent", (saved * 100).toFixed(2) + " %", "");
console.log();
