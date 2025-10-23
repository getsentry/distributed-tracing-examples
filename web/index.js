import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import { v4 as uuidv4 } from "uuid";
import { Queue, Worker } from "bullmq";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connection = {
  host: "localhost",
  port: 6379,
};

const emailQueue = new Queue("email", { connection });

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/v1/inviteUser", async (req, res) => {
  const spanId = uuidv4(),
    traceId = req.headers["trace-id"],
    parentId = req.headers["parent-id"];

  console.log(
    "Adding job to email queue",
    `[traceId: ${traceId},`,
    `parentId: ${parentId},`,
    `spanId: ${spanId}]`
  );

  try {
    await emailQueue.add("sendWelcomeEmail", {
      title: "Welcome to our product",
      to: req.body.email,
      meta: {
        traceId: traceId,

        // the downstream span's parent_id is this span's span_id
        parentId: spanId,
      },
    });

    res.status(200).send("ok");
  } catch (error) {
    console.error("Failed to add job to email queue:", error);
    res.status(500).send("Failed to queue email");
  }
});

async function sendEmail(emailData) {
  // Simulate async email sending
  await new Promise((resolve) => setTimeout(resolve, 1000));
  console.log(`Email sent: "${emailData.title}" to ${emailData.to}`);
}

const emailWorker = new Worker("email", async (job) => {
  const spanId = uuidv4();
  const { traceId, parentId } = job.data.meta;

  console.log(
    "Sending email",
    `[traceId: ${traceId},`,
    `parentId: ${parentId},`,
    `spanId: ${spanId}]`
  );

  // actually send the email
  await sendEmail(job.data);
}, { connection });

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
