import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const dataPath = path.join(rootDir, "data", "posts.json");
const uploadsDir = path.join(rootDir, "uploads");

interface Post {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  projectFile?: {
    name: string;
    url: string;
  };
  excelFile?: {
    name: string;
    url: string;
  };
}

interface UploadPayload {
  name: string;
  dataUrl: string;
}

const app = express();
app.use(express.json({ limit: "25mb" }));
app.use("/uploads", express.static(uploadsDir));

const ensureStorage = async () => {
  await fs.mkdir(path.dirname(dataPath), { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });

  try {
    await fs.access(dataPath);
  } catch {
    await fs.writeFile(dataPath, "[]\n", "utf-8");
  }
};

const readPosts = async (): Promise<Post[]> => {
  const fileContent = await fs.readFile(dataPath, "utf-8");
  return JSON.parse(fileContent) as Post[];
};

const writePosts = async (posts: Post[]) => {
  await fs.writeFile(dataPath, `${JSON.stringify(posts, null, 2)}\n`, "utf-8");
};

app.get("/api/posts", async (_req, res) => {
  const posts = await readPosts();
  posts.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  res.json(posts);
});

app.post("/api/uploads", async (req, res) => {
  const body = req.body as UploadPayload;

  if (!body?.name || !body?.dataUrl) {
    return res.status(400).json({ message: "name and dataUrl are required" });
  }

  const [, mime = "application/octet-stream", payload = ""] =
    body.dataUrl.match(/^data:(.*?);base64,(.*)$/) ?? [];

  if (!payload) {
    return res.status(400).json({ message: "Invalid dataUrl format" });
  }

  const extension = path.extname(body.name) || mime.replace("/", ".");
  const safeBaseName = path.basename(body.name, extension).replace(/[^a-zA-Z0-9-_]/g, "-");
  const fileName = `${Date.now()}-${safeBaseName}${extension}`;
  const fullPath = path.join(uploadsDir, fileName);

  await fs.writeFile(fullPath, Buffer.from(payload, "base64"));
  return res.json({ name: body.name, url: `/uploads/${fileName}` });
});

app.post("/api/posts", async (req, res) => {
  const { title, content, projectFile, excelFile } = req.body as Omit<Post, "id" | "createdAt">;

  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ message: "title and content are required" });
  }

  const post: Post = {
    id: crypto.randomUUID(),
    title: title.trim(),
    content: content.trim(),
    createdAt: new Date().toISOString(),
    projectFile,
    excelFile,
  };

  const posts = await readPosts();
  posts.push(post);
  await writePosts(posts);
  return res.status(201).json(post);
});

const start = async () => {
  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "custom",
    });
    app.use(vite.middlewares);
    app.use("*", async (req, res) => {
      const url = req.originalUrl;
      try {
        const indexPath = path.join(rootDir, "client", "index.html");
        let template = await fs.readFile(indexPath, "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (error) {
        vite.ssrFixStacktrace(error as Error);
        res.status(500).end((error as Error).message);
      }
    });
  }

  if (isProduction) {
    const publicDir = path.join(rootDir, "dist", "public");
    app.use(express.static(publicDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(publicDir, "index.html"));
    });
  }

  const port = Number(process.env.PORT) || 5000;
  await ensureStorage();
  app.listen(port, "0.0.0.0", () => {
    console.log(`server listening on ${port}`);
  });
};

void start();
