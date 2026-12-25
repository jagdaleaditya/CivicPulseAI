process.env.CIVIC_LOCAL = "1";
const app = require("./server");
const port = process.env.PORT || 5000;
app.listen(port, "127.0.0.1", () =>
  console.log("Local API listening on", port),
);
