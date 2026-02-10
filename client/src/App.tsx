import { FormEvent, useEffect, useState } from "react";

type FileRef = {
  name: string;
  url: string;
};

type Post = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  projectFile?: FileRef;
  excelFile?: FileRef;
};

const toDataUrl = async (file: File): Promise<string> =>
  await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const uploadFile = async (file: File): Promise<FileRef> => {
  const dataUrl = await toDataUrl(file);
  const response = await fetch("/api/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, dataUrl }),
  });

  if (!response.ok) {
    throw new Error("File upload failed");
  }

  return (await response.json()) as FileRef;
};

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [project, setProject] = useState<File | null>(null);
  const [excel, setExcel] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadPosts = async () => {
    const response = await fetch("/api/posts");
    const data = (await response.json()) as Post[];
    setPosts(data);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const [projectFile, excelFile] = await Promise.all([
        project ? uploadFile(project) : Promise.resolve(undefined),
        excel ? uploadFile(excel) : Promise.resolve(undefined),
      ]);

      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, projectFile, excelFile }),
      });

      if (!response.ok) {
        throw new Error("Unable to create post");
      }

      setTitle("");
      setContent("");
      setProject(null);
      setExcel(null);
      (document.getElementById("project") as HTMLInputElement).value = "";
      (document.getElementById("excel") as HTMLInputElement).value = "";
      await loadPosts();
    } catch {
      setError("Sorry, we could not save your post. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="site-shell">
      <header>
        <h1>Aaron's Personal Website</h1>
        <p>Write posts and share projects + Excel sheets that visitors can download.</p>
      </header>

      <section className="card">
        <h2>Create a post</h2>
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>

          <label>
            Post text
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              required
            />
          </label>

          <label>
            Project file (zip, pdf, etc.)
            <input id="project" type="file" onChange={(e) => setProject(e.target.files?.[0] ?? null)} />
          </label>

          <label>
            Excel file
            <input
              id="excel"
              type="file"
              accept=".xls,.xlsx,.csv"
              onChange={(e) => setExcel(e.target.files?.[0] ?? null)}
            />
          </label>

          {error ? <p className="error">{error}</p> : null}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Posting..." : "Publish post"}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Recent posts</h2>
        <div className="posts">
          {posts.length === 0 ? <p>No posts yet — publish your first one above.</p> : null}
          {posts.map((post) => (
            <article key={post.id} className="post">
              <h3>{post.title}</h3>
              <p className="meta">{new Date(post.createdAt).toLocaleString()}</p>
              <p>{post.content}</p>

              <div className="downloads">
                {post.projectFile ? (
                  <a href={post.projectFile.url} download>
                    Download project: {post.projectFile.name}
                  </a>
                ) : null}
                {post.excelFile ? (
                  <a href={post.excelFile.url} download>
                    Download spreadsheet: {post.excelFile.name}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
