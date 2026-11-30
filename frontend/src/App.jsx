import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [health, setHealth] = useState({ status: 'loading', text: 'Checking backend...' });

  useEffect(() => {
    let ignore = false;

    async function checkBackend() {
      try {
        const response = await fetch(`${API_URL}/api/health`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!ignore) {
          setHealth({
            status: 'ok',
            text: `Backend connected (${data.service} — ${data.status})`,
          });
        }
      } catch (err) {
        if (!ignore) {
          setHealth({
            status: 'error',
            text: `Backend not reachable at ${API_URL} (${err.message})`,
          });
        }
      }
    }

    checkBackend();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="container">
      <section className="card">
        <h1>Sweety – Blood Glucose Tracker</h1>
        <p>Phase 1 setup is complete. Authentication and glucose tracking will be added next.</p>
        <div className={`status ${health.status}`}>{health.text}</div>
      </section>
    </main>
  );
}
