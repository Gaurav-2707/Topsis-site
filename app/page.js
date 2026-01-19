'use client';
import { useState, useMemo } from 'react';

export default function Home() {
  const [file, setFile] = useState(null);
  const [weights, setWeights] = useState('');
  const [impacts, setImpacts] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [mailSent, setMailSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setMailSent(false);

    if (!file) return setError('📂 Please upload a CSV file.');
    if (!weights.trim()) return setError('⚖️ Please provide weights.');
    if (!impacts.trim()) return setError('➕➖ Please provide impacts.');
    if (!email.trim()) return setError('📧 Email is required.');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('weights', weights);
    formData.append('impacts', impacts);
    formData.append('email', email);

    setLoading(true);
    try {
      const res = await fetch('/api/analyze', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed.');
      setResult(data);
      setMailSent(true);
    } catch (err) {
      setError(
        "❌ TOPSIS calculation failed. Please check:\n" +
        "• Your CSV file format\n" +
        "• Number of weights vs columns\n" +
        "• Number of impacts vs columns\n" +
        "• That impacts are only + or -"
      );
    } finally {
      setLoading(false);
    }
  };

  /* Sort rows by TOPSIS Score (descending) */
  const sortedData = useMemo(() => {
    if (!result?.data) return [];
    return [...result.data].sort(
      (a, b) => parseFloat(b["Topsis Score"]) - parseFloat(a["Topsis Score"])
    );
  }, [result]);

  /* Smooth gradient using HSL (Green → Yellow → Red) */
  const getRowColor = (i, total) => {
    const ratio = i / (total - 1 || 1);
    const hue = 120 - 120 * ratio; // 120 = green, 0 = red
    return `hsla(${hue}, 70%, 35%, 0.45)`;
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center px-4">
      <div className="w-full max-w-5xl space-y-6 text-white font-sans">

        {/* Title */}
        <div className="text-center">
          <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-blue-500">
            TOPSIS MCDM Analyzer
          </h1>
          <p className="text-gray-400 mt-2">
            Multi-Criteria Decision Making – Ranked & Visualized
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-gray-900/80 backdrop-blur rounded-2xl shadow-xl p-6 space-y-5"
        >
          <div>
            <label className="block text-sm mb-1">CSV File</label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-sm bg-gray-800 rounded-lg p-2"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Weights</label>
              <input
                value={weights}
                onChange={(e) => setWeights(e.target.value)}
                placeholder="1,2,3,4"
                className="w-full p-3 rounded-lg bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Impacts</label>
              <input
                value={impacts}
                onChange={(e) => setImpacts(e.target.value)}
                placeholder="+,-,+,+"
                className="w-full p-3 rounded-lg bg-gray-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full p-3 rounded-lg bg-gray-800"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-400/40 text-red-300 p-4 rounded-xl text-sm">
              {error.split("\n").map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-lg 
              bg-gradient-to-r from-green-400 to-blue-500
              hover:scale-[1.02] transition transform disabled:opacity-50"
          >
            {loading ? 'Analyzing…' : 'Run TOPSIS'}
          </button>
        </form>

        {/* Mail Success */}
        {mailSent && (
          <div className="bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 p-4 rounded-xl text-center">
            📧 The result CSV file has been successfully mailed to <strong>{email}</strong>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="bg-gray-900 rounded-2xl p-6 shadow-xl space-y-4 overflow-hidden">
            <h2 className="text-xl font-bold text-green-400">🏆 Ranking Results</h2>

            <div className="overflow-x-auto rounded-xl border border-gray-700">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="text-gray-400 bg-gray-950">
                    {result.headers.map((h, i) => (
                      <th key={i} className="px-3 py-2 text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedData.map((row, i) => (
                    <tr
                      key={i}
                      style={{ backgroundColor: getRowColor(i, sortedData.length) }}
                      className="transition-colors"
                    >
                      {Object.entries(row).map(([key, cell], j) => (
                        <td key={j} className="px-3 py-2">
                          {key === "Topsis Score"
                            ? Number(cell).toFixed(4)
                            : typeof cell === "number"
                            ? cell.toFixed(2)
                            : cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="text-center text-gray-500 text-xs">
          Powered by TOPSIS Algorithm
        </div>
      </div>
    </main>
  );
}
