import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SettingsIcon from "@mui/icons-material/Settings";
import LockIcon from "@mui/icons-material/Lock";
import LanguageIcon from "@mui/icons-material/Language";
const MenuButton = ({ icon: Icon, text, onClick, }) => (_jsxs("button", { className: "w-full flex items-center gap-2 text-left px-2 py-2 hover:bg-[#DE6604] hover:text-white rounded text-sm text-black", onClick: onClick, children: [_jsx(Icon, { fontSize: "small" }), " ", text] }));
const AccountMenu = ({ open = false, anchorRef, onClose, onProfileClick, onSettingsClick, onChangePasswordClick, onLanguageClick, onLogoutClick, }) => {
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (anchorRef?.current &&
                !anchorRef.current.contains(event.target)) {
                onClose?.(); // Gọi onClose khi click ra ngoài
            }
        };
        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [open, anchorRef, onClose]);
    return (_jsx(AnimatePresence, { children: open && (_jsx(motion.div, { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.2 }, className: "absolute right-0 top-14 bg-white shadow-lg rounded p-2 w-56 z-50", children: _jsxs("div", { ref: anchorRef, children: [_jsx(MenuButton, { icon: PersonOutlineIcon, text: "Th\u00F4ng tin c\u00E1 nh\u00E2n", onClick: onProfileClick }), _jsx(MenuButton, { icon: SettingsIcon, text: "C\u00E0i \u0111\u1EB7t h\u1EC7 th\u1ED1ng", onClick: onSettingsClick }), _jsx(MenuButton, { icon: LockIcon, text: "\u0110\u1ED5i m\u1EADt kh\u1EA9u", onClick: onChangePasswordClick }), _jsx(MenuButton, { icon: LanguageIcon, text: "Ng\u00F4n ng\u1EEF", onClick: onLanguageClick }), _jsx("hr", { className: "my-2" }), _jsx("button", { className: "w-full text-center bg-[#DE6604] text-white py-1 rounded hover:bg-orange-600 text-sm font-medium", onClick: onLogoutClick, children: "\u0110\u0103ng xu\u1EA5t" })] }) }, "menu")) }));
};
export default React.memo(AccountMenu);
