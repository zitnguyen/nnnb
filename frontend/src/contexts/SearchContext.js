import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
export const SearchContext = createContext(undefined);
export const SearchProvider = ({ children, }) => {
    const location = useLocation();
    // Map URL → section (đồng bộ với AdminSidebar)
    const sectionMap = {
        "/admin/menu": "menu",
        "/admin/quanlydanhmuc": "danhmuc",
        "/admin/orders": "donhang",
        "/admin/quanlybanan": "banan",
        "/admin/staff": "staff",
        "/admin/thongke": "thongke",
    };
    const getSectionFromPath = (path) => {
        const found = Object.keys(sectionMap).find((key) => path.startsWith(key));
        return found ? sectionMap[found] : "khac";
    };
    const [searchQuery, setSearchQuery] = useState("");
    const [currentSection, setCurrentSection] = useState(getSectionFromPath(location.pathname));
    useEffect(() => {
        const newSection = getSectionFromPath(location.pathname);
        setCurrentSection(newSection);
        setSearchQuery(""); // reset tìm kiếm khi đổi section
    }, [location.pathname]);
    return (_jsx(SearchContext.Provider, { value: { searchQuery, setSearchQuery, currentSection, setCurrentSection }, children: children }));
};
export const useSearch = () => {
    const context = useContext(SearchContext);
    if (!context)
        throw new Error("useSearch phải dùng trong SearchProvider");
    return context;
};
