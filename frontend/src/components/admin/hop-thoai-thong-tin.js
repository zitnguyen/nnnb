import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveButton from "./nut-luu";
import { enqueueSnackbar } from "notistack";
import danhMucApi from "@/api/danh-muc-api";
import monAnApi from "@/api/mon-an-api";
export default function HopThoaiThongTin({ open, onClose, monAn, onSaved, }) {
    const [tenMonAn, setTenMonAn] = useState("");
    const [moTa, setMoTa] = useState("");
    const [gia, setGia] = useState("");
    const [danhMuc, setDanhMuc] = useState("");
    const [danhMucOptions, setDanhMucOptions] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [khaDung] = useState(true);
    // Lấy danh mục
    useEffect(() => {
        danhMucApi
            .layTatCaDanhMuc()
            .then((res) => {
            setDanhMucOptions(res.data?.du_lieu ?? res.data?.data ?? []);
        })
            .catch((err) => {
            console.error("Lỗi khi lấy danh mục:", err.response?.data || err.message);
        });
    }, []);
    // Fill form từ props
    useEffect(() => {
        if (monAn) {
            setTenMonAn(monAn.ten_mon_an || "");
            setMoTa(monAn.mo_ta || "");
            setGia(monAn.gia?.toString() || "");
            const idDM = monAn.id_danh_muc ?? monAn.danh_muc?.id_danh_muc; // ❗ dùng idDM
            setDanhMuc(idDM ? String(idDM) : "");
        }
    }, [monAn]);
    const handleSubmit = async (e) => {
        e?.preventDefault();
        if (!monAn || isSubmitting)
            return;
        setIsSubmitting(true);
        try {
            const payload = {
                ten_mon_an: tenMonAn,
                mo_ta: moTa,
                gia: gia ? parseFloat(gia) : undefined,
                id_danh_muc: danhMuc ? parseInt(danhMuc) : undefined,
                kha_dung: !!khaDung,
            };
            // ❗ LẤY response vào biến res
            const res = await monAnApi.capNhatMonAn(monAn.id_mon_an, payload);
            // Lấy item đã cập nhật từ API nếu có, hoặc gộp local payload
            const serverItem = res?.data?.data;
            const updated = serverItem ?? {
                id_mon_an: monAn.id_mon_an,
                ten_mon_an: payload.ten_mon_an,
                mo_ta: payload.mo_ta,
                gia: (payload.gia ??
                    (typeof monAn.gia === "string"
                        ? parseFloat(monAn.gia)
                        : monAn.gia)),
                id_danh_muc: payload.id_danh_muc ??
                    monAn.id_danh_muc ??
                    monAn.danh_muc?.id_danh_muc,
                kha_dung: payload.kha_dung,
            };
            enqueueSnackbar("Cập nhật thành công", { variant: "success" });
            onSaved?.(updated);
            onClose();
        }
        catch (error) {
            const err = error;
            enqueueSnackbar("Không thể cập nhật món ăn", { variant: "error" });
            console.error("Lỗi khi cập nhật:", err.response?.data || err.message);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    if (!monAn)
        return null;
    return (_jsx(Dialog, { open: open, onClose: onClose, maxWidth: "sm", fullWidth: true, children: _jsx("div", { className: "border-2 border-gray-300 rounded-md m-2 bg-white", children: _jsxs("form", { onSubmit: handleSubmit, children: [_jsxs("div", { className: "flex justify-between items-center px-4 pt-3", children: [_jsx(Button, { type: "button", variant: "outlined", startIcon: _jsx(ArrowBackIcon, {}), onClick: onClose, children: "Quay l\u1EA1i" }), _jsx(SaveButton, { loading: isSubmitting, type: "submit" })] }), _jsx(DialogTitle, { className: "text-center font-bold", children: "Th\u00F4ng tin m\u00F3n \u0103n" }), _jsx(DialogContent, { dividers: true, children: _jsxs("div", { className: "grid grid-cols-5 gap-4 items-center", children: [_jsx("label", { className: "col-span-1 font-bold", children: "T\u00EAn m\u00F3n \u0103n" }), _jsx("input", { value: tenMonAn, onChange: (e) => setTenMonAn(e.target.value), className: "col-span-4 border px-4 py-2 w-full rounded-[15px] bg-white", required: true }), _jsx("label", { className: "col-span-1 font-bold", children: "M\u00F4 t\u1EA3" }), _jsx("textarea", { value: moTa, onChange: (e) => setMoTa(e.target.value), className: "col-span-4 border rounded-[15px] px-4 py-2 w-full min-h-[60px] bg-white" }), _jsx("label", { className: "col-span-1 font-bold", children: "Gi\u00E1" }), _jsx("input", { type: "number", value: gia, onChange: (e) => setGia(e.target.value), className: "col-span-4 border px-4 py-2 w-full rounded-[15px] bg-white", required: true }), _jsx("label", { className: "col-span-1 font-bold", children: "Danh m\u1EE5c" }), _jsxs("select", { value: danhMuc, onChange: (e) => setDanhMuc(e.target.value), className: "col-span-4 border px-4 py-2 w-full rounded-[15px]", required: true, children: [_jsx("option", { value: "", children: "-- Ch\u1ECDn danh m\u1EE5c --" }), danhMucOptions.map((dm) => (_jsx("option", { value: dm.id_danh_muc, children: dm.ten_danh_muc }, dm.id_danh_muc)))] }), _jsx("input", { type: "hidden", value: khaDung ? 1 : 0, name: "kha_dung" })] }) }), _jsx(DialogActions, {})] }) }) }));
}
