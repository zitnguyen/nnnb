import { useEffect, useState } from "react";
import danhMucApi from "@/api/danh-muc-api";
// Hook trả về categories, loading và error
export function useCategory() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
        const layTatCaDanhMuc = async () => {
            try {
                setLoading(true);
                const response = await danhMucApi.layTatCaDanhMuc();
                const data = response.data?.du_lieu ?? response.data?.data ?? [];
                setCategories(data);
                setError("");
            }
            catch (err) {
                const axiosError = err;
                setError(axiosError.message || "Lỗi không xác định");
            }
            finally {
                setLoading(false);
            }
        };
        layTatCaDanhMuc();
    }, []);
    const removeCategory = (id) => {
        setCategories((prevCategories) => prevCategories.filter((category) => category.id_danh_muc.toString() !== id));
    };
    return { categories, loading, error, removeCategory };
}
