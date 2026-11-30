import { useState } from "react";

const API_URL = "https://is.gd/create.php";
// is.gd custom aliases: 5-30 characters, letters, numbers and underscores only
const ALIAS_PATTERN = /^[A-Za-z0-9_]{5,30}$/;

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function Home() {
  const [longUrl, setLongUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setShortUrl("");
    setCopied(false);

    const url = longUrl.trim();
    const customName = alias.trim();

    if (!isValidUrl(url)) {
      setError("Enter a full URL that starts with http:// or https://");
      return;
    }
    if (customName && !ALIAS_PATTERN.test(customName)) {
      setError("Custom name must be 5-30 characters: letters, numbers or underscores.");
      return;
    }

    const params = new URLSearchParams({ format: "json", url });
    if (customName) params.set("shorturl", customName);

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?${params.toString()}`);
      const data = await response.json();

      if (data?.errormessage) {
        setError(data.errormessage);
      } else if (!response.ok) {
        setError(`Shortening service returned an error (${response.status}).`);
      } else if (data?.shorturl) {
        setShortUrl(data.shorturl);
        setHistory((prev) => [{ long: url, short: data.shorturl }, ...prev]);
      } else {
        setError("Unexpected response from the shortening service.");
      }
    } catch {
      setError("Could not reach the shortening service. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
    } catch {
      setError("Copy failed. Select the link and copy it manually.");
    }
  }

  return (
    <section>
      <h1>Shorten a link</h1>
      <p className="hint">Paste a long URL, and optionally choose your own short name.</p>

      <form onSubmit={handleSubmit} className="form">
        <label htmlFor="longUrl">Long URL</label>
        <input
          id="longUrl"
          type="text"
          value={longUrl}
          onChange={(e) => setLongUrl(e.target.value)}
          placeholder="https://example.com/a/very/long/link"
        />

        <label htmlFor="alias">Custom short name (optional)</label>
        <input
          id="alias"
          type="text"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          placeholder="my_link"
        />

        <button type="submit" disabled={loading}>
          {loading ? "Shortening..." : "Shorten"}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {shortUrl && (
        <div className="result">
          <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
          <button type="button" onClick={handleCopy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}

      {history.length > 0 && (
        <div className="history">
          <h2>Created in this session</h2>
          <ul>
            {history.map((item, index) => (
              <li key={`${item.short}-${index}`}>
                <a href={item.short} target="_blank" rel="noopener noreferrer">{item.short}</a>
                <span className="long">{item.long}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
