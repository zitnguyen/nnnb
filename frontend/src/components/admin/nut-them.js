import { jsx as _jsx } from "react/jsx-runtime";
import { Button } from "@mui/material";
import insert from "../../assets/insert.png"; // Bạn có thể thay bằng AddCircleIcon
export default function NutThem({ onClick }) {
    return (_jsx(Button, { onClick: onClick, variant: "contained", startIcon: _jsx("img", { src: insert, alt: "Save", className: "w-6 h-6" }), sx: {
            backgroundColor: "#0000FF",
            borderRadius: "8px",
            fontWeight: "bold",
            textTransform: "none",
            px: 3,
            py: 1,
            "&:hover": {
                backgroundColor: "#0000CC",
            },
        }, children: "Th\u00EAm" }));
}
