"use client";

import { useEffect, useState } from "react";

export default function Home() {

  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");

  const [language, setLanguage] =
    useState("Français");

  const [loading, setLoading] =
    useState(false);

  const [elapsed, setElapsed] =
    useState(0);

  const [conversations, setConversations] =
    useState<any[]>([]);

  const [selectedConversation, setSelectedConversation] =
    useState<any>(null);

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

      setSelectedConversation(null);

      setElapsed(0);

      const start = Date.now();

      interval = setInterval(() => {

        setElapsed(
          Math.floor(
            (Date.now() - start) / 1000
          )
        );

      }, 1000);

      const res = await fetch(
        "http://localhost:8000/chat",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            message,
            language,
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

      {/* HISTORIQUE */}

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
            onClick={() =>
              setSelectedConversation(item)
            }
            className="
              border
              rounded
              p-3
              mb-2
              cursor-pointer
              hover:bg-gray-100
            "
          >
            <div className="font-medium text-sm">

              {item.question.length > 60
                ? item.question.substring(
                    0,
                    60
                  ) + "..."
                : item.question}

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
              setLanguage(
                e.target.value
              )
            }
            className="
              border
              rounded
              p-2
              w-64
            "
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

 