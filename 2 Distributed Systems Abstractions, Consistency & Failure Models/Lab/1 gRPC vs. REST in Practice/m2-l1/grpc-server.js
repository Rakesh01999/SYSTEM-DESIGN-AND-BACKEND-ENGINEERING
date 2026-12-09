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
