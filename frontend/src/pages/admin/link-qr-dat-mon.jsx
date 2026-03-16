import React, { useEffect, useState } from "react";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { layTatCaBan, normalizePaginated } from "@/api/ban-api";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import { toast } from "react-toastify";

const BASE_ORIGIN = typeof window !== "undefined" ? window.location.origin : "";

export default function LinkQrDatMon() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // { id_ban_an, id_cua_hang, ten_ban }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await layTatCaBan(1, 200);
        const { list } = normalizePaginated(res?.data ?? res);
        const arr = Array.isArray(list) ? list : [];
        if (!cancelled) setTables(arr);
      } catch (e) {
        if (!cancelled) toast.error("Không tải được danh sách bàn.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const linkUrl = selected
    ? `${BASE_ORIGIN}/khachhang/mon-an?id_ban=${selected.id_ban_an}&id_cua_hang=${selected.id_cua_hang}`
    : "";

  const copyLink = () => {
    if (!linkUrl) return;
    navigator.clipboard.writeText(linkUrl).then(
      () => toast.success("Đã copy link"),
      () => toast.error("Copy thất bại")
    );
  };

  const openAsCustomer = () => {
    if (!linkUrl) return;
    window.open(linkUrl, "_blank", "noopener,noreferrer");
  };

  const qrImageUrl = linkUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(linkUrl)}`
    : null;

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-2">
        <QrCode2Icon /> Link / QR đặt món (giả lập khách)
      </h1>
      <p className="text-sm text-gray-600 mb-4">
        Chọn bàn để lấy link mở menu như khách hoặc mã QR in dán lên bàn.
      </p>

      {loading ? (
        <p className="text-gray-500">Đang tải danh sách bàn...</p>
      ) : (
        <>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Chọn bàn
          </label>
          <select
            className="w-full max-w-md border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#DE6604] focus:border-[#DE6604]"
            value={selected ? `${selected.id_cua_hang}-${selected.id_ban_an}` : ""}
            onChange={(e) => {
              const v = e.target.value;
              if (!v) {
                setSelected(null);
                return;
              }
              const [id_cua_hang, id_ban_an] = v.split("-").map(Number);
              const t = tables.find(
                (b) => b.id_cua_hang === id_cua_hang && b.id_ban_an === id_ban_an
              );
              setSelected(t ? { ...t } : null);
            }}
          >
            <option value="">-- Chọn bàn --</option>
            {tables.map((b) => (
              <option
                key={`${b.id_cua_hang}-${b.id_ban_an}`}
                value={`${b.id_cua_hang}-${b.id_ban_an}`}
              >
                CH{b.id_cua_hang} - {b.ten_ban || `Bàn ${b.id_ban_an}`}
              </option>
            ))}
          </select>

          {selected && (
            <div className="mt-6 p-4 border border-gray-200 rounded-xl bg-gray-50 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link đặt món
                </label>
                <div className="flex gap-2 flex-wrap">
                  <input
                    type="text"
                    readOnly
                    className="flex-1 min-w-0 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                    value={linkUrl}
                  />
                  <button
                    type="button"
                    onClick={copyLink}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-700 text-white text-sm hover:bg-gray-800"
                  >
                    <ContentCopyIcon fontSize="small" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={openAsCustomer}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#DE6604] text-white text-sm hover:opacity-90"
                  >
                    <OpenInNewIcon fontSize="small" /> Mở như khách
                  </button>
                </div>
              </div>
              {qrImageUrl && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mã QR (quét để mở menu)
                  </label>
                  <img
                    src={qrImageUrl}
                    alt="QR đặt món"
                    className="inline-block w-[200px] h-[200px] border border-gray-200 rounded-lg bg-white"
                  />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
