import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [vlessClients, setVlessClients] = useState([]);
  const [hysteriaClients, setHysteriaClients] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [qrData, setQrData] = useState({});

  // Состояния для редактирования
  const [editingId, setEditingId] = useState(null);
  const [editAlias, setEditAlias] = useState("");
  const [editType, setEditType] = useState(null);

  // Состояния для удаления
  const [deleteId, setDeleteId] = useState(null);
  const [deleteType, setDeleteType] = useState(null);

  const loadData = async () => {
    try {
      const [vless, hysteria] = await Promise.all([
        api.getXrayClients(user.id),
        api.getHysteriaClients(user.id),
      ]);
      setVlessClients(vless || []);
      setHysteriaClients(hysteria || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.id]);

  const handleCopy = async (type, id, link) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(`${type}-${id}`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      alert("Ошибка копирования");
    }
  };

  const handleGetLink = async (type, id) => {
    try {
      const res =
        type === "vless"
          ? await api.getXrayLink(id)
          : await api.getHysteriaLink(id);
      return res.connection_link;
    } catch (err) {
      alert(err.message);
      return null;
    }
  };

  const handleGenerateQr = async (type, id) => {
    const link = await handleGetLink(type, id);
    if (link) {
      const qr = await QRCode.toDataURL(link, { width: 200, margin: 2 });
      setQrData((prev) => ({ ...prev, [`${type}-${id}`]: qr }));
    }
  };

  const handleEditStart = (client, type) => {
    setEditingId(client.id);
    setEditType(type);
    setEditAlias(client.alias);
  };

  const handleEditSave = async (id) => {
    try {
      if (editType === "vless") {
        await api.updateXrayAlias(id, editAlias);
      } else {
        await api.updateHysteriaAlias(id, editAlias);
      }
      setEditingId(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      if (deleteType === "vless") await api.deleteXrayClient(deleteId);
      else await api.deleteHysteriaClient(deleteId);
      setDeleteId(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const ClientCard = ({ client, type }) => {
    const isVless = type === "vless";
    const qrKey = `${type}-${client.id}`;

    return (
      <div className="card flex flex-col gap-3 relative">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            {editingId === client.id && editType === type ? (
              <div className="flex gap-2 items-center">
                <input
                  className="input-field py-1 px-2 text-sm w-full max-w-[200px]"
                  value={editAlias}
                  onChange={(e) => setEditAlias(e.target.value)}
                  autoFocus
                />
                <button
                  onClick={() => handleEditSave(client.id)}
                  className="text-green-400 hover:text-green-300"
                >
                  ✓
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="text-red-400 hover:text-red-300"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg">
                  {client.alias || "Без имени"}
                </h3>
                <button
                  onClick={() => handleEditStart(client, type)}
                  className="text-slate-500 hover:text-slate-300 text-sm"
                >
                  ✎
                </button>
              </div>
            )}
            <p className="text-xs text-slate-400">
              ID: {client.id} • {client.status}
            </p>
          </div>
          <span
            className={`px-2 py-1 text-xs rounded ${isVless ? "bg-indigo-500/20 text-indigo-300" : "bg-teal-500/20 text-teal-300"}`}
          >
            {isVless ? "VLESS" : "Hysteria"}
          </span>
        </div>

        <div className="flex gap-2 mt-2">
          <button
            onClick={async () => {
              const link = await handleGetLink(type, client.id);
              if (link) handleCopy(type, client.id, link);
            }}
            className="flex-1 btn-primary text-sm bg-slate-700 hover:bg-slate-600"
          >
            {copiedId === qrKey ? "Скопировано!" : "Копировать ссылку"}
          </button>
          <button
            onClick={() => handleGenerateQr(type, client.id)}
            className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            QR
          </button>
          <button
            onClick={() => {
              setDeleteId(client.id);
              setDeleteType(type);
            }}
            className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
          >
            Удалить
          </button>
        </div>

        {qrData[qrKey] && (
          <div className="mt-4 pt-4 border-t border-slate-700 flex flex-col items-center">
            <p className="text-sm text-slate-400 mb-2">
              Отсканируйте в приложении:
            </p>
            <img
              src={qrData[qrKey]}
              alt="QR Code"
              className="rounded-lg w-48 h-48 bg-white p-2"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Модалка удаления */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="card max-w-sm w-full">
            <h3 className="text-lg font-bold mb-2">Удалить клиента?</h3>
            <p className="text-slate-400 text-sm mb-6">
              Это действие нельзя отменить. Ссылка перестанет работать.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 btn-primary bg-slate-700 hover:bg-slate-600"
              >
                Отмена
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 btn-primary bg-red-600 hover:bg-red-700"
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex justify-between items-center mb-8 pb-4 border-b border-slate-700">
        <div>
          <h1 className="text-2xl font-bold">Мои подключения</h1>
          <p className="text-sm text-slate-400">
            Привет, {user.username} (Роль: {user.role_id})
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/invites/activate"
            className="text-sm text-accent hover:underline"
          >
            Активировать
          </Link>
          {user.role_id >= 2 && (
            <Link
              to="/admin/invites"
              className="text-sm text-accent hover:underline"
            >
              Создать инвайт
            </Link>
          )}
          {user.role_id >= 5 && (
            <Link
              to="/admin/users"
              className="text-sm text-accent hover:underline"
            >
              Пользователи
            </Link>
          )}
          <button
            onClick={logout}
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Выйти
          </button>
        </div>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        <section>
          <h2 className="text-xl font-semibold mb-4 text-indigo-400">
            XRay (VLESS)
          </h2>
          <div className="space-y-4">
            {vlessClients.length === 0 ? (
              <p className="text-slate-500">Нет активных клиентов</p>
            ) : (
              vlessClients.map((c) => (
                <ClientCard key={c.id} client={c} type="vless" />
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4 text-teal-400">
            Hysteria2
          </h2>
          <div className="space-y-4">
            {hysteriaClients.length === 0 ? (
              <p className="text-slate-500">Нет активных клиентов</p>
            ) : (
              hysteriaClients.map((c) => (
                <ClientCard key={c.id} client={c} type="hysteria" />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
