import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";

export default function InviteActivatePage() {
  const [inviteWord, setInviteWord] = useState("");
  const [alias, setAlias] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    try {
      await api.activateInvite(inviteWord, alias);
      setSuccess(true);
      setTimeout(() => navigate("/"), 2000); // Через 2 секунды вернем на главную
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">
          Активация инвайта
        </h1>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500/10 text-green-400 p-3 rounded-lg mb-4 text-sm">
            Инвайт активирован! Перенаправление...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Кодовое слово
            </label>
            <input
              type="text"
              required
              className="input-field"
              value={inviteWord}
              onChange={(e) => setInviteWord(e.target.value)}
              placeholder="Вставьте сюда инвайт"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Имя (alias) для подключения
            </label>
            <input
              type="text"
              required
              className="input-field"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="Например: MacBook или iPhone"
            />
          </div>
          <button type="submit" className="btn-primary mt-2">
            Активировать
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-400">
          <Link to="/" className="text-accent hover:underline">
            Назад на главную
          </Link>
        </p>
      </div>
    </div>
  );
}
