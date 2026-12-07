require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => console.error(`⚠️ MongoDB unavailable; account storage is disabled: ${err.message}`));
} else {
  console.log("ℹ️ MONGODB_URI is not set; review features remain fully available without accounts.");
}

// Keep the app and its health endpoint available even if MongoDB is unreachable.
// Code review itself does not use MongoDB; only registration and login do.
app.listen(PORT, () => {
  console.log(`🚀 Server started on http://localhost:${PORT}`);
});
