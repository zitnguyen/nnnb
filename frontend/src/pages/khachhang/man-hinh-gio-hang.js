import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteIcon from "@mui/icons-material/Delete";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import TextField from "@mui/material/TextField";
import { datDon, layDonChuaThanhToan } from "../../api/don-hang-api";
import { layMonThemOptions } from "../../api/mon-an-api";
import { ls, TTLs } from "@/api/dang-nhap-api";
const VAT_RATE = 0.1;
const SERVICE_RATE = 0.05;
const toNumber = (val) => typeof val === "number"
    ? val
    : parseFloat(String(val).replace(/[.,](?=\d{3}\b)/g, ""));
const formatVND = (n) => n.toLocaleString("vi-VN") + " VND";
/** Ưu tiên ls.get(); nếu localStorage lưu dạng TTL {v,e} thì trả v */
const getPersistedParam = (key) => {
    const ttlVal = ls.get(key);
    if (ttlVal !== undefined && ttlVal !== null)
        return String(ttlVal);
    const raw = localStorage.getItem(key);
    if (!raw)
        return "";
    try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && "v" in parsed)
            return String(parsed.v);
    }
    catch { }
    return raw;
};
const ManHinhGioHang = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [showSuccess, setShowSuccess] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState(""); // Add phone number state
    const [extraPriceMap, setExtraPriceMap] = useState(() => ls.get("extraPriceMap") || {});
    /** Strip id_ban/id_cua_hang khỏi URL nếu có (nhưng vẫn lưu storage) */
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const idCH = params.get("id_cua_hang");
        const idBan = params.get("id_ban") ?? params.get("id_ban_an");
        let changed = false;
        if (idCH) {
            try {
                ls.set("id_cua_hang", Number(idCH), TTLs.id_cua_hang);
            }
            catch { }
            localStorage.setItem("id_cua_hang", idCH);
            params.delete("id_cua_hang");
            changed = true;
        }
        if (idBan) {
            try {
                ls.set("id_ban", Number(idBan), TTLs.id_ban);
            }
            catch { }
            localStorage.setItem("id_ban", idBan);
            params.delete("id_ban");
            params.delete("id_ban_an");
            changed = true;
        }
        if (changed) {
            navigate({
                pathname: location.pathname,
                search: params.toString() ? `?${params}` : "",
            }, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.search]);
    /** Build query sạch (loại id_ban/id_cua_hang) để quay lại menu */
    const buildSafeSearch = () => {
        const params = new URLSearchParams(location.search);
        params.delete("id_ban");
        params.delete("id_ban_an");
        params.delete("id_cua_hang");
        const s = params.toString();
        return s ? `?${s}` : "";
    };
    // Load giỏ
    useEffect(() => {
        const saved = ls.get("gioHang");
        if (saved)
            setCartItems(saved);
    }, []);
    // Persist giỏ
    useEffect(() => {
        ls.set("gioHang", cartItems, TTLs.gioHang);
    }, [cartItems]);
    // Bảng giá món thêm (cache vào ls)
    useEffect(() => {
        layMonThemOptions(1, 200)
            .then((res) => {
            const items = res?.data?.data ?? [];
            const map = {};
            items.forEach((it) => (map[it.ten_mon_an] = Number(it.gia) || 0));
            setExtraPriceMap(map);
            ls.set("extraPriceMap", map, TTLs.extraPriceMap);
        })
            .catch(() => { });
    }, []);
    const handleQuantityChange = (index, delta) => {
        setCartItems((prev) => {
            const updated = [...prev];
            updated[index].quantity = Math.max(1, updated[index].quantity + delta);
            return updated;
        });
    };
    const handleRemoveItem = (index) => {
        setCartItems((prev) => {
            const updated = [...prev];
            updated.splice(index, 1);
            return updated;
        });
    };
    const tinhGiaExtras = (extras) => extras.reduce((sum, name) => sum + (extraPriceMap[name] ?? 0), 0);
    const tinhTamTinh = () => cartItems.reduce((total, item) => {
        const giaMon = toNumber(item.monAn.gia);
        const giaExtras = tinhGiaExtras(item.extras);
        return total + (giaMon + giaExtras) * item.quantity;
    }, 0);
    const tinhPhiPhucVu = () => Math.round(tinhTamTinh() * SERVICE_RATE);
    const tinhVAT = () => Math.round((tinhTamTinh() + tinhPhiPhucVu()) * VAT_RATE);
    const tinhTongTien = () => tinhTamTinh() + tinhPhiPhucVu() + tinhVAT();
    const handleDatHang = async () => {
        const idBan = Number(getPersistedParam("id_ban"));
        if (!idBan || isNaN(idBan)) {
            alert("Không xác định được bàn ăn. Vui lòng scan QR lại để chọn bàn.");
            return;
        }
        const idCuaHang = Number(getPersistedParam("id_cua_hang"));
        if (!idCuaHang || isNaN(idCuaHang)) {
            alert("Không xác định được cửa hàng. Vui lòng scan QR đúng cửa hàng.");
            return;
        }
        // Kiểm tra QR hết hạn (dựa trên đơn chưa thanh toán gắn với bàn này, nếu có)
        try {
            const donChuaTT = await layDonChuaThanhToan(idCuaHang, idBan);
            const existingOrder = (donChuaTT)?.data ?? null;
            const existingOrderId = existingOrder
                ? Number((existingOrder === null || existingOrder === void 0 ? void 0 : existingOrder.id_don_hang) ??
                    (existingOrder === null || existingOrder === void 0 ? void 0 : existingOrder.id))
                : NaN;
            if (existingOrderId && !isNaN(existingOrderId)) {
                const rawCreated = existingOrder.qr_created_at;
                if (rawCreated) {
                    const created = new Date(rawCreated);
                    if (!isNaN(created.getTime())) {
                        const hoursOld = (Date.now() - created.getTime()) / (1000 * 60 * 60);
                        if (hoursOld > 12) {
                            try {
                                ls.remove("id_ban");
                            }
                            catch { }
                            localStorage.removeItem("id_ban");
                            alert("QR đã hết hạn, vui lòng quét lại tại bàn");
                            return;
                        }
                    }
                }
            }
        }
        catch (e) {
            // Nếu kiểm tra QR lỗi, vẫn cho đặt hàng bình thường
            console.error("Lỗi kiểm tra hết hạn QR", e);
        }
        try {
            const tam_tinh = tinhTamTinh();
            const phi_dich_vu = tinhPhiPhucVu();
            const vat = tinhVAT();
            const tong_tien = tam_tinh + phi_dich_vu + vat;
            const payload = {
                id_ban_an: idBan,
                id_cua_hang: idCuaHang,
                phi_dich_vu,
                vat,
                tong_tien,
                sdt_khach_hang: phoneNumber || null, // Add customer phone number
                items: cartItems.map((item) => ({
                    id_mon_an: item.monAn.id_mon_an,
                    so_luong: item.quantity,
                    don_gia: parseFloat(item.monAn.gia),
                    ghi_chu: item.aranaText,
                })),
            };
            const res = await datDon(payload);
            const donHangMoi = {
                id: res.du_lieu?.id_don_hang ?? Date.now(),
                createdAt: new Date().toLocaleString(),
                items: cartItems,
                tam_tinh,
                phi_dich_vu,
                vat,
                tong_tien,
                id_cua_hang: idCuaHang,
            };
            const donHangCu = ls.get("donHang") || [];
            ls.set("donHang", [...donHangCu, donHangMoi], TTLs.donHang);
            setShowSuccess(true);
            ls.remove("gioHang");
            setCartItems([]);
            setTimeout(() => {
                navigate({
                    pathname: "/khachhang/don-hang",
                    search: buildSafeSearch(),
                });
            }, 1300);
        }
        catch (err) {
            alert("Đặt hàng thất bại. Vui lòng thử lại!");
            console.error(err);
        }
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-gray-50", children: [_jsxs("div", { className: "flex items-center gap-3 px-4 py-3 bg-white shadow-md", children: [_jsx(Link, { to: { pathname: "/khachhang/mon-an", search: buildSafeSearch() }, children: _jsx(ArrowBackIcon, { className: "text-gray-700 hover:text-orange-600" }) }), _jsx("h1", { className: "text-xl font-bold text-orange-600", children: "Gi\u1ECF H\u00E0ng" })] }), _jsx("div", { className: "flex-1 px-4 py-4 overflow-y-auto", children: cartItems.length === 0 ? (_jsx("p", { className: "text-center text-gray-500 mt-20", children: "\uD83D\uDED2 Gi\u1ECF h\u00E0ng \u0111ang tr\u1ED1ng." })) : (_jsx("div", { className: "flex flex-col gap-4", children: cartItems.map((item, index) => {
                        const imageUrl = item.monAn.url_hinh || "/no-image.png";
                        const giaExtras = tinhGiaExtras(item.extras);
                        const giaTong = (parseFloat(item.monAn.gia) + giaExtras) * item.quantity;
                        return (_jsxs("div", { className: "bg-white rounded-xl shadow-sm flex gap-3 p-3 relative", children: [_jsx("img", { src: imageUrl, alt: item.monAn.ten_mon_an, className: "w-24 h-24 rounded-xl object-cover", onError: (e) => {
                                        e.currentTarget.src = "/no-image.png";
                                    } }), _jsxs("div", { className: "flex-1 flex flex-col justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-orange-600 font-semibold text-base", children: item.monAn.ten_mon_an }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Ghi ch\u00FA:", " ", _jsx("span", { className: "italic", children: item.aranaText || "(không)" })] }), item.extras.length > 0 && (_jsxs("p", { className: "text-sm text-gray-700", children: ["M\u00F3n th\u00EAm: ", item.extras.join(", "), " (+", giaExtras.toLocaleString("vi-VN"), " VND)"] }))] }), _jsxs("div", { className: "flex items-center justify-between mt-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { onClick: () => handleQuantityChange(index, -1), className: "w-7 h-7 border rounded-full text-orange-500 hover:bg-orange-100", children: "\u2212" }), _jsx("span", { children: item.quantity }), _jsx("button", { onClick: () => handleQuantityChange(index, 1), className: "w-7 h-7 border rounded-full text-orange-500 hover:bg-orange-100", children: "+" })] }), _jsxs("p", { className: "text-sm font-medium text-gray-800", children: [giaTong.toLocaleString("vi-VN"), " VND"] })] })] }), _jsx("button", { onClick: () => handleRemoveItem(index), className: "absolute top-2 right-2 text-gray-400 hover:text-red-500", children: _jsx(DeleteIcon, {}) })] }, index));
                    }) })) }), cartItems.length > 0 && (_jsxs("div", { className: "px-4 py-3 bg-white shadow-inner border-t", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "T\u1EA1m t\u00EDnh" }), _jsx("span", { children: formatVND(tinhTamTinh()) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Ph\u00ED ph\u1EE5c v\u1EE5 (5%)" }), _jsx("span", { children: formatVND(tinhPhiPhucVu()) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "VAT (10%)" }), _jsx("span", { children: formatVND(tinhVAT()) })] }), _jsxs("div", { className: "flex justify-between items-center text-base font-semibold text-gray-700", children: [_jsx("span", { children: "T\u1ED5ng c\u1ED9ng:" }), _jsxs("span", { className: "text-orange-600", children: [tinhTongTien().toLocaleString("vi-VN"), " VND"] })] }), _jsx("div", { className: "mt-4", children: _jsx(TextField, { label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i (t\u00F9y ch\u1ECDn)", value: phoneNumber, onChange: (e) => setPhoneNumber(e.target.value), placeholder: "Nh\u1EADp S\u0110T \u0111\u1EC3 nh\u1EADn \u01B0u \u0111\u00E3i", variant: "outlined", size: "small", fullWidth: true, helperText: "\u0110\u1EC3 l\u1EA1i \u0111\u1EC3 nh\u1EADp -> s\u1EBD g\u1ECDi x\u00E1c nh\u1EADn \u0111\u01A1n h\u00E0ng" }) }), _jsx("button", { onClick: handleDatHang, className: "w-full mt-4 bg-green-500 hover:bg-green-600 text-white py-3 rounded-full text-center font-medium", children: "\u0110\u1EB7t h\u00E0ng" })] })), _jsx(Snackbar, { open: showSuccess, anchorOrigin: { vertical: "top", horizontal: "center" }, autoHideDuration: 1200, onClose: () => setShowSuccess(false), sx: {
                    "& .MuiPaper-root": {
                        backgroundColor: "#e0f7f1",
                        color: "#1b5e20",
                        fontWeight: 500,
                        px: 2,
                        py: 1,
                        borderRadius: "10px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        fontSize: "0.875rem",
                    },
                }, children: _jsx(Alert, { severity: "success", icon: _jsx(CheckCircleIcon, { fontSize: "small" }), sx: {
                        backgroundColor: "transparent",
                        color: "#1b5e20",
                        fontWeight: "bold",
                        width: "100%",
                        boxShadow: "none",
                    }, children: "\u0110\u01A1n h\u00E0ng \u0111\u00E3 \u0111\u01B0\u1EE3c g\u1EEDi th\u00E0nh c\u00F4ng!" }) })] }));
};
export default ManHinhGioHang;
