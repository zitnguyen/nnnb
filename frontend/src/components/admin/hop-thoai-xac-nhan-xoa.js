import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogContent, DialogActions, Button, Typography, } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
export default function HopThoaiXacNhanXoa({ open, onClose, onConfirm, ten, loai = "món ăn", }) {
    return (_jsxs(Dialog, { open: open, onClose: onClose, BackdropProps: {
            sx: { backgroundColor: "rgba(0, 0, 0, 0.2)" },
        }, PaperProps: { sx: { borderRadius: 2.5 } }, children: [_jsxs(DialogContent, { sx: { textAlign: "center", pt: 4 }, children: [_jsx(WarningAmberIcon, { sx: { fontSize: 50, color: "#FFA000", mb: 2 } }), _jsxs(Typography, { variant: "h6", fontWeight: "bold", children: ["B\u1EA1n c\u00F3 ch\u1EAFc mu\u1ED1n x\u00F3a ", loai, " \"", ten, "\" kh\u00F4ng?"] })] }), _jsxs(DialogActions, { sx: { justifyContent: "center", pb: 3 }, children: [_jsx(Button, { onClick: onClose, startIcon: _jsx(CancelIcon, { sx: { color: "red", fontSize: 26 } }), variant: "outlined", sx: { color: "black", borderColor: "black", fontWeight: "bold" }, children: "H\u1EE7y" }), _jsx(Button, { onClick: onConfirm, startIcon: _jsx(CheckCircleIcon, { sx: { color: "green", fontSize: 26 } }), variant: "outlined", sx: { color: "black", borderColor: "black", fontWeight: "bold" }, children: "X\u00E1c Nh\u1EADn" })] })] }));
}
