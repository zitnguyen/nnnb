import http from "@/config/axios";
import React from "react";
const isTTLWrap = (x) => x && typeof x === "object" && "v" in x && "e" in x;
export const ls = {
    set(k, v, ttlMs) {
        const p = { v, e: Date.now() + ttlMs };
        localStorage.setItem(k, JSON.stringify(p));
    },
    get(k) {
        const raw = localStorage.getItem(k);
        if (!raw)
            return null;
        try {
            const p = JSON.parse(raw);
            if (isTTLWrap(p)) {
                if (Date.now() > p.e) {
                    localStorage.removeItem(k);
                    return null;
                }
                return p.v;
            }
            return p;
        }
        catch {
            localStorage.removeItem(k);
            return null;
        }
    },
    remove(k) {
        localStorage.removeItem(k);
    },
    refresh(k, ttlMs) {
        const v = this.get(k);
        if (v !== null)
            this.set(k, v, ttlMs);
    },
    purgeExpired() {
        Object.keys(localStorage).forEach((k) => void this.get(k));
    },
    migrateKey(k, ttlMs) {
        const raw = localStorage.getItem(k);
        if (!raw)
            return;
        try {
            const p = JSON.parse(raw);
            if (isTTLWrap(p))
                return;
            this.set(k, p, ttlMs);
        }
        catch {
            localStorage.removeItem(k);
        }
    },
};
const K_REMEMBER_ON = "remember_me_on";
const K_REMEMBER_CREDS = "remember_me_creds";
const K_PREFILL_AFTER_LOGOUT = "prefill_after_logout";
const DEFAULT_TTL = 30 * 24 * 60 * 60 * 1000;
const b64e = (s) => btoa(unescape(encodeURIComponent(s)));
const b64d = (s) => decodeURIComponent(escape(atob(s)));
export function rememberSet(on) {
    localStorage.setItem(K_REMEMBER_ON, on ? "1" : "0");
    if (!on)
        ls.remove(K_REMEMBER_CREDS);
}
export function rememberIsOn() {
    return localStorage.getItem(K_REMEMBER_ON) === "1";
}
export function rememberSaveCreds(creds, ttlMs = DEFAULT_TTL) {
    ls.set(K_REMEMBER_CREDS, b64e(JSON.stringify(creds)), ttlMs);
}
export function rememberLoadCreds() {
    const b64 = ls.get(K_REMEMBER_CREDS);
    if (!b64)
        return null;
    try {
        return JSON.parse(b64d(b64));
    }
    catch {
        ls.remove(K_REMEMBER_CREDS);
        return null;
    }
}
export function rememberRefresh(ttlMs = DEFAULT_TTL) {
    ls.refresh(K_REMEMBER_CREDS, ttlMs);
}
export function prefillSetAfterLogout() {
    localStorage.setItem(K_PREFILL_AFTER_LOGOUT, "1");
}
export function prefillConsumeAfterLogout() {
    const f = localStorage.getItem(K_PREFILL_AFTER_LOGOUT) === "1";
    if (f)
        localStorage.removeItem(K_PREFILL_AFTER_LOGOUT);
    return f;
}
/* TTL cho các key tính năng KH/thu ngân */
export const TTLs = {
    gioHang: 2 * 60 * 60 * 1000,
    donHang: 7 * 24 * 60 * 60 * 1000,
    extraPriceMap: 6 * 60 * 60 * 1000,
    id_ban: 12 * 60 * 60 * 1000,
    id_cua_hang: 12 * 60 * 60 * 1000,
};
const KEYS = Object.keys(TTLs);
/* Component “worker” để mount 1 lần ở App */
export function TTLWorker() {
    React.useEffect(() => {
        KEYS.forEach((k) => ls.migrateKey(k, TTLs[k]));
        const purge = () => ls.purgeExpired();
        purge();
        const id = setInterval(purge, 60_000);
        const refreshAll = () => KEYS.forEach((k) => ls.refresh(k, TTLs[k]));
        window.addEventListener("mousemove", refreshAll);
        window.addEventListener("keydown", refreshAll);
        window.addEventListener("touchstart", refreshAll);
        return () => {
            clearInterval(id);
            window.removeEventListener("mousemove", refreshAll);
            window.removeEventListener("keydown", refreshAll);
            window.removeEventListener("touchstart", refreshAll);
        };
    }, []);
    return null;
}
export async function login(email, password) {
    const res = await http.post("/post-dang-nhap", { email, password }, { withCredentials: true });
    return res.data;
}
export async function logout() {
    const res = await http.post("/post-dang-xuat-don-gian", {}, { withCredentials: true });
    return res.data;
}
export async function checkLoginStatus() {
    try {
        const res = await http.get("/get-kiem-tra-dang-nhap", {
            withCredentials: true,
        });
        return res.data;
    }
    catch (e) {
        if (e?.response?.status === 401)
            return { isLoggedIn: false };
        return { isLoggedIn: false };
    }
}
export async function getCurrentUser() {
    const s = await checkLoginStatus();
    return s.isLoggedIn ? s.user : null;
}
export async function isAdmin() {
    const u = await getCurrentUser();
    return u?.id_vai_tro === 1;
}
export async function isStaff() {
    const u = await getCurrentUser();
    return u?.id_vai_tro === 2;
}
export async function hasRole(roleId) {
    const u = await getCurrentUser();
    return u?.id_vai_tro === roleId;
}
