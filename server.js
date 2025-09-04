const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const admin = require("firebase-admin");

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Allow only your Netlify frontend
const allowedOrigin = "https://your-frontend-app.netlify.app";
app.use(
  cors({
    origin: allowedOrigin,
  })
);

app.use(bodyParser.json());

// Load Firebase credentials from environment variable
if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT environment variable not set!");
}
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// ✅ Route: Send a message
app.post("/send-message", async (req, res) => {
  try {
    const { text, sender } = req.body;

    if (!text || !sender) {
      return res
        .status(400)
        .send({ success: false, error: "Text and sender are required" });
    }

    const newMessage = {
      text,
      sender,
      timestamp: admin.firestore.Timestamp.now(),
    };

    await db.collection("messages").add(newMessage);
    res.status(200).send({ success: true, message: "Message sent!" });
  } catch (error) {
    res.status(500).send({ success: false, error: error.message });
  }
});

// ✅ Route: Get all messages
app.get("/messages", async (req, res) => {
  try {
    const snapshot = await db
      .collection("messages")
      .orderBy("timestamp", "asc")
      .get();

    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send(messages);
  } catch (error) {
    res.status(500).send({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});
