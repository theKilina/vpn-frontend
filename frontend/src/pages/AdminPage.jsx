import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { Link } from "react-router-dom";

export default function AdminPage() {
  const { user } = useAuth();
  const [inviteWord, setInviteWord] = useState("");
  const [vpnType, setVpnType] = useState("vless");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  if (user.role_id < 2) {
    return (
      <div className="p-8 text-center text-red-400">
        Доступ запрещён. Требуется роль vpn_publisher и выше.
      </div>
    );
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    try {
      const data = await api.createInvite(inviteWord, vpnType);
      setResult(data);
      setInviteWord("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 mt-10">
      <Link to="/" className="text-accent hover:underline mb-6 inline-block">
        &larr; Назад на главную
      </Link>

      <div className="card">
        <h1 className="text-2xl font-bold mb-6">Создание инвайта</h1>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}
        {result && (
          <div className="bg-green-500/10 text-green-400 p-4 rounded-lg mb-4">
            <p className="font-bold mb-1">Инвайт успешно создан!</p>
            <p>
              Код:{" "}
              <span className="font-mono bg-black/30 px-2 py-1 rounded">
                {inviteWord}
              </span>
            </p>
            <p className="text-sm mt-2">
              Тип: {result.vpn_type} • Статус: {result.status}
            </p>
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4">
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
              placeholder="Например: secret-access"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Тип VPN</label>
            <select
              className="input-field"
              value={vpnType}
              onChange={(e) => setVpnType(e.target.value)}
            >
              <option value="vless">XRay (VLESS)</option>
              <option value="hysteria">Hysteria2</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Создать инвайт
          </button>
        </form>
      </div>
    </div>
  );
}
