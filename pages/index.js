import { useState } from 'react';
import Head from 'next/head';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [videoInfo, setVideoInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setVideoInfo(null);
    setLoading(true);

    try {
      const response = await fetch('/api/info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch video info');
      }

      setVideoInfo(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (format) => {
    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, format }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Download failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${videoInfo.title}.${format === 'video' ? 'mp4' : 'mp3'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Head>
        <title>YouTube Downloader</title>
        <meta name="description" content="Download YouTube videos easily" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="container">
        <main>
          <h1>YouTube Downloader</h1>
          <p className="subtitle">Download YouTube videos in high quality</p>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Paste YouTube URL here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Loading...' : 'Get Video'}
            </button>
          </form>

          {error && <div className="error">{error}</div>}

          {videoInfo && (
            <div className="video-info">
              <img src={videoInfo.thumbnail} alt={videoInfo.title} />
              <h2>{videoInfo.title}</h2>
              <p className="author">{videoInfo.author}</p>
              <p className="duration">Duration: {videoInfo.duration}</p>

              <div className="download-buttons">
                <button onClick={() => handleDownload('video')} className="download-btn video">
                  Download Video (MP4)
                </button>
                <button onClick={() => handleDownload('audio')} className="download-btn audio">
                  Download Audio (MP3)
                </button>
              </div>
            </div>
          )}
        </main>

        <style jsx>{`
          .container {
            min-height: 100vh;
            padding: 2rem;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }

          main {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 3rem;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          }

          h1 {
            text-align: center;
            color: #333;
            margin-bottom: 0.5rem;
            font-size: 2.5rem;
          }

          .subtitle {
            text-align: center;
            color: #666;
            margin-bottom: 2rem;
          }

          form {
            display: flex;
            gap: 1rem;
            margin-bottom: 2rem;
          }

          input {
            flex: 1;
            padding: 1rem;
            border: 2px solid #e0e0e0;
            border-radius: 10px;
            font-size: 1rem;
            transition: border-color 0.3s;
          }

          input:focus {
            outline: none;
            border-color: #667eea;
          }

          button {
            padding: 1rem 2rem;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
          }

          button:hover:not(:disabled) {
            background: #5568d3;
            transform: translateY(-2px);
          }

          button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .error {
            background: #fee;
            color: #c33;
            padding: 1rem;
            border-radius: 10px;
            margin-bottom: 1rem;
            border-left: 4px solid #c33;
          }

          .video-info {
            background: #f9f9f9;
            padding: 2rem;
            border-radius: 15px;
            text-align: center;
          }

          .video-info img {
            width: 100%;
            max-width: 480px;
            border-radius: 10px;
            margin-bottom: 1.5rem;
          }

          .video-info h2 {
            color: #333;
            margin-bottom: 0.5rem;
            font-size: 1.5rem;
          }

          .author {
            color: #666;
            font-weight: 500;
            margin-bottom: 0.5rem;
          }

          .duration {
            color: #888;
            margin-bottom: 2rem;
          }

          .download-buttons {
            display: flex;
            gap: 1rem;
            justify-content: center;
            flex-wrap: wrap;
          }

          .download-btn {
            padding: 1rem 2rem;
            font-size: 1rem;
            font-weight: 600;
            border-radius: 10px;
            border: none;
            cursor: pointer;
            transition: all 0.3s;
            color: white;
          }

          .download-btn.video {
            background: #667eea;
          }

          .download-btn.video:hover {
            background: #5568d3;
          }

          .download-btn.audio {
            background: #f093fb;
          }

          .download-btn.audio:hover {
            background: #e080ea;
          }

          @media (max-width: 768px) {
            .container {
              padding: 1rem;
            }

            main {
              padding: 2rem 1.5rem;
            }

            h1 {
              font-size: 2rem;
            }

            form {
              flex-direction: column;
            }

            .download-buttons {
              flex-direction: column;
            }

            .download-btn {
              width: 100%;
            }
          }
        `}</style>

        <style jsx global>{`
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          }
        `}</style>
      </div>
    </>
  );
}
