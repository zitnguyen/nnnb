import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, } from "@mui/material";
export default function TaoBanAnMoi({ open, onClose, onSave, formData, setFormData }) {
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    return (_jsxs(Dialog, { open: open, onClose: onClose, fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: "Th\u00EAm B\u00E0n" }), _jsxs(DialogContent, { className: "space-y-4 mt-2", children: [_jsx(TextField, { sx: { marginBottom: "20px", marginTop: "10px" }, label: "T\u00EAn b\u00E0n", name: "name", value: formData.name, onChange: handleChange, fullWidth: true }), _jsx(TextField, { sx: { marginBottom: "20px" }, label: "URL QR", name: "url_qr", value: formData.url_qr, onChange: handleChange, fullWidth: true })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: onClose, children: "Hu\u1EF7" }), _jsx(Button, { onClick: onSave, variant: "contained", children: "L\u01B0u" })] })] }));
}
