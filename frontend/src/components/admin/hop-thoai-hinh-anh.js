import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Snackbar, } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState, useEffect } from "react";
import SaveButton from "./nut-luu";
import { enqueueSnackbar } from "notistack";
import { capNhatMonAn } from "@/api/mon-an-api";
export default function HopThoaiHinhAnh({ open, onClose, tenMon, urlHinh, idMonAn, onImageUpdated, }) {
    const [preview, setPreview] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [currentUrl, setCurrentUrl] = useState(urlHinh);
    const handleFileChange = (e) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
        }
    };
    useEffect(() => {
        // Mỗi lần mở dialog lại thì reset
        setPreview("");
        setFile(null);
        setErrorMsg("");
        setCurrentUrl(urlHinh); // đồng bộ ảnh hiện tại theo prop
    }, [open, urlHinh]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file)
            return;
        const formData = new FormData();
        formData.append("url_hinh", file);
        formData.append("_method", "PUT");
        formData.append("kha_dung", "1");
        try {
            setLoading(true);
            const response = await capNhatMonAn(idMonAn, formData);
            if (response.data?.error) {
                enqueueSnackbar("Không thể cập nhật hình ảnh", { variant: "error" });
                return;
            }
            const apiUrl = response.data?.data?.url_hinh ||
                response.data?.url_hinh ||
                response.data?.data?.url ||
                "";
            const newUrl = apiUrl
                ? `${apiUrl}${apiUrl.includes("?") ? "&" : "?"}t=${Date.now()}`
                : "";
            if (newUrl)
                setCurrentUrl(newUrl);
            // Báo cho cha biết để update list/bảng
            onImageUpdated?.(newUrl);
            enqueueSnackbar(" Cập nhật thành công", { variant: "success" });
            onClose();
        }
        catch (err) {
            console.error("Upload error", err.response?.data || err.message);
            enqueueSnackbar("Không thể cập nhật hình ảnh", { variant: "error" });
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs(Dialog, { open: open, onClose: onClose, fullWidth: true, maxWidth: "md", children: [_jsxs(DialogTitle, { className: "font-bold text-center", children: [tenMon, _jsx(IconButton, { onClick: onClose, sx: { position: "absolute", right: 8, top: 8 }, children: _jsx(CloseIcon, {}) })] }), _jsxs("form", { onSubmit: handleSubmit, children: [_jsxs(DialogContent, { children: [_jsx("img", { src: currentUrl || "/no-image.png", alt: "\u1EA2nh hi\u1EC7n t\u1EA1i", className: "max-h-80 w-full object-contain rounded-md border border-gray-300 shadow-sm mb-4", onError: (e) => {
                                            e.currentTarget.src = "/no-image.png";
                                        } }, currentUrl), _jsxs(Button, { variant: "outlined", component: "label", className: "mb-4", children: ["T\u1EA3i \u1EA3nh m\u1EDBi", _jsx("input", { type: "file", hidden: true, onChange: handleFileChange, accept: "image/*" })] }), _jsx("div", { className: "border-2 border-dashed border-gray-400 rounded-md w-full h-60 flex flex-col items-center justify-center text-gray-500 cursor-pointer hover:border-blue-400 transition", children: preview ? (_jsx("img", { src: preview, alt: "Preview", className: "max-h-full max-w-full object-contain rounded-md" })) : (_jsxs(_Fragment, { children: [_jsx("img", { src: "https://cdn-icons-png.flaticon.com/512/724/724933.png", alt: "upload", className: "w-10 h-10 mb-2" }), _jsx("p", { children: "\u1EA2nh m\u1EDBi s\u1EBD hi\u1EC3n th\u1ECB t\u1EA1i \u0111\u00E2y" })] })) })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: onClose, children: "\u0110\u00F3ng" }), _jsx(SaveButton, { loading: loading, type: "submit" })] })] })] }), _jsx(Snackbar, { open: !!errorMsg, autoHideDuration: 4000, onClose: () => setErrorMsg(""), message: errorMsg })] }));
}
