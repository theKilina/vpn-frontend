import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [searchId, setSearchId] = useState("");
  const [foundUser, setFoundUser] = useState(null);
  const [newRole, setNewRole] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (user.role_id < 5) {
    return (
      <div className="p-8 text-center text-red-400">
        Доступ запрещён. Требуется роль superuser.
      </div>
    );
  }

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFoundUser(null);
    try {
      const data = await api.getUserById(searchId);
      setFoundUser(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetRole = async (e) => {
    e.preventDefault();
    if (!newRole) return;
    setError("");
    setSuccess("");
    try {
      const updated = await api.setRoleForUser(foundUser.id, newRole);
      setFoundUser(updated);
      setSuccess(`Роль обновлена на ${updated.role_id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 mt-10">
      <div className="flex justify-between items-center mb-6">
        <Link to="/" className="text-accent hover:underline">
          &larr; Назад на главную
        </Link>
      </div>

      <div className="card">
        <h1 className="text-2xl font-bold mb-6">Управление пользователями</h1>

        {error && (
          <div className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500/10 text-green-400 p-3 rounded-lg mb-4 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSearch} className="flex gap-2 mb-8">
          <input
            type="number"
            placeholder="ID пользователя"
            className="input-field"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary w-32">
            Найти
          </button>
        </form>

        {foundUser && (
          <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
            <p className="mb-2">
              <span className="text-slate-400">Имя:</span> {foundUser.username}
            </p>
            <p className="mb-2">
              <span className="text-slate-400">Текущая роль:</span>{" "}
              {foundUser.role_id}
            </p>

            <form
              onSubmit={handleSetRole}
              className="flex gap-2 mt-4 pt-4 border-t border-slate-700"
            >
              <select
                className="input-field"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
              >
                <option value="">Выберите новую роль</option>
                <option value="1">1 - User</option>
                <option value="2">2 - VPN Publisher</option>
                <option value="3">3 - Network Admin</option>
                <option value="4">4 - Service Admin</option>
                <option value="5">5 - Superuser</option>
              </select>
              <button
                type="submit"
                className="btn-primary w-32 bg-green-600 hover:bg-green-700"
              >
                Назначить
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
