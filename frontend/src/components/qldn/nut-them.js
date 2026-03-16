import { jsx as _jsx } from "react/jsx-runtime";
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
export default function AddButton(props) {
    return (_jsx(Button, { variant: "contained", startIcon: _jsx(AddIcon, {}), ...props, children: "Th\u00EAm" }));
}
