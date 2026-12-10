"use client";

import { useState, useEffect } from "react";

export default function Home() {

  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [language, setLanguage] = useState("Français");
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [conversations, setConversations] = useState<any[]>([]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {

    try {

      const res = await fetch(
        "http://localhost:8000/conversations"
      );

      const data = await res.json();

      setConversations(data);

    } catch (error) {

      console.error(error);

    }

  };

  const sendMessage = async () => {

    let interval: NodeJS.Timeout;

    try {

      setLoading(true);
      setResponse("");
      setElapsed(0);

      const start = Date.now();

      interval = setInterval(() => {

        setElapsed(
          Math.floor((Date.now() - start) / 1000)
        );

      }, 1000);

      const res = await fetch(
        "http://localhost:8000/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: message,
            language: language,
          }),
        }
      );

      if (!res.ok) {

        const txt = await res.text();

        clearInterval(interval);

        setLoading(false);

        setResponse(
          "ERREUR BACKEND : " + txt
        );

        return;
      }

      const data = await res.json();

      clearInterval(interval);

      setLoading(false);

      setResponse(data.response);

      await loadConversations();

    } catch (error) {

      clearInterval(interval!);

      setLoading(false);

      setResponse(
        "Erreur de connexion au backend"
      );

      console.error(error);

    }

  };

  return (

    <main className="flex h-screen bg-gray-50">

      {/* SIDEBAR */}

      <div className="w-80 border-r bg-white p-4 overflow-y-auto">

        <h2 className="text-xl font-bold mb-4">
          Historique
        </h2>

        {conversations.length === 0 && (
          <p className="text-gray-500">
            Aucune conversation
          </p>
        )}

        {conversations.map((item) => (

          <div
            key={item.id}
            className="border rounded p-3 mb-2 hover:bg-gray-100"
          >
            <div className="font-medium text-sm">
              {item.question}
            </div>

            <div className="text-xs text-gray-500 mt-1">
              {item.created_at}
            </div>
          </div>

        ))}

      </div>

      {/* ZONE PRINCIPALE */}

      <div className="flex-1 p-8 overflow-auto">

        <h1 className="text-4xl font-bold mb-6">
          AI Enterprise OS
        </h1>

        <div className="mb-4">

          <label className="block font-medium mb-2">
            Langue de réponse
          </label>

          <select
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value)
            }
            className="border rounded p-2 w-64"
          >
            <option value="Français">
              🇫🇷 Français
            </option>

            <option value="English">
              🇬🇧 English
            </option>

            <option value="Español">
              🇪🇸 Español
            </option>

            <option value="Deutsch">
              🇩🇪 Deutsch
            </option>

            <option value="Italiano">
              🇮🇹 Italiano
            </option>

          </select>

        </div>

        <textarea
          className="border rounded w-full p-3"
          rows={6}
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          placeholder="Posez votre question au Directeur Général IA..."
        />

        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 mt-4 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Analyse..." : "Envoyer"}
        </button>

        {loading && (

          <div className="mt-4 flex items-center gap-3 text-blue-600 font-medium">

            <span>⏳</span>

            <span>
              Le DG analyse votre demande...
              ({elapsed}s)
            </span>

          </div>

        )}

        <div className="mt-8 border rounded p-6 min-h-[300px] bg-white">

          <h2 className="text-xl font-bold mb-4">
            Réponse du Directeur Général IA
          </h2>

          <pre className="whitespace-pre-wrap text-sm">
            {response}
          </pre>

        </div>

      </div>

    </main>

  );
}