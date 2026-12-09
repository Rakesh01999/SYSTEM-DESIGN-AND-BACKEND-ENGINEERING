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
