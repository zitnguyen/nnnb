import { useCallback, useEffect, useRef, useState } from "react";
import nhanVienApi from "../api/nhan-vien-api";
const EMPTY_FILTERS = {};
export function useActivityLogs(opts = {}) {
    const { auto = true, initialFilters } = opts;
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // Giữ reference ổn định để không đổi dependency liên tục
    const baseFiltersRef = useRef(initialFilters || EMPTY_FILTERS);
    const executingRef = useRef(false); // tránh overlap
    const ranAutoRef = useRef(false); // tránh StrictMode double-call
    const reload = useCallback(async (filters = {}) => {
        if (executingRef.current)
            return; // bỏ qua nếu đang chạy
        executingRef.current = true;
        try {
            setLoading(true);
            setError(null);
            const params = {
                ...baseFiltersRef.current,
                ...filters,
            };
            const hasParams = Object.values(params).some((v) => v !== undefined && v !== "" && v !== "all");
            console.log("[useActivityLogs] -> fetch start", { params, hasParams });
            const res = hasParams
                ? await nhanVienApi.timKiemNhatKyHoatDong(params)
                : await nhanVienApi.layTatCaNhatKyHoatDong();
            setLogs(res.data);
            console.log("[useActivityLogs] <- fetch success count", res.data.length);
        }
        catch (err) {
            const e = err;
            const status = e.response?.status;
            const msg = e.response?.data?.message || e.message || "Không thể tải nhật ký";
            setError(status ? `${msg} (HTTP ${status})` : msg);
            console.log("[useActivityLogs] !! fetch error", err);
        }
        finally {
            setLoading(false);
            executingRef.current = false;
        }
    }, []);
    useEffect(() => {
        if (auto && !ranAutoRef.current) {
            ranAutoRef.current = true;
            reload();
            console.log("[useActivityLogs] auto initial load");
        }
    }, [auto, reload]);
    return { logs, loading, error, reload };
}
export default useActivityLogs;
