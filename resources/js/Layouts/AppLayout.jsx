import React, { useEffect } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import { Button } from "@/Components/ui/button";
import Swal from "sweetalert2";
import { Helmet } from "react-helmet"; // untuk manipulasi <head>

export default function AppLayout({ children }) {
    const { flash } = usePage().props;

    // 🔔 SweetAlert flash message handler
    useEffect(() => {
        if (flash.success) {
            Swal.fire({
                title: "Berhasil!",
                text: flash.success,
                icon: "success",
                position: "top-end",
                showConfirmButton: false,
                timer: 3000,
                toast: true,
            });
        }

        if (flash.error) {
            Swal.fire({
                title: "Gagal!",
                text: flash.error,
                icon: "error",
                position: "top-end",
                showConfirmButton: false,
                timer: 3000,
                toast: true,
            });
        }
    }, [flash]);

    const onLogout = () => {
        router.get("/auth/logout");
    };

    return (
        <div className="min-h-screen bg-background">
            {/* 🧩 Head Section (favicon & title) */}
            <Helmet>
                <link rel="icon" href="/logo.png" type="image/x-icon" />
                <title>{import.meta.env.VITE_APP_NAME || "Catatan Keuangan"}</title>
            </Helmet>

            {/* 🔝 Navigation Bar */}
            <nav className="border-b bg-card">
                <div className="container mx-auto px-4">
                    <div className="flex h-16 items-center justify-between">
                        {/* Logo + Nama */}
                        <div className="flex items-center space-x-3">
                            <Link href="/">
                                {/* 🖼️ Logo diambil dari public/logo.png */}
                                <img
                                    src="/logo.png"
                                    alt="Logo"
                                    className="h-8 w-8 object-contain"
                                />
                            </Link>
                            <Link href="/" className="text-lg font-bold">
                                DelTodos
                            </Link>
                        </div>

                        {/* Tombol Logout */}
                        <Button variant="outline" size="sm" onClick={onLogout}>
                            Logout
                        </Button>
                    </div>
                </div>
            </nav>

            {/* 🧭 Main Content */}
            <main>{children}</main>

            {/* 🔚 Footer */}
            <footer className="border-t bg-card py-6">
                <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                    &copy; 2025 Dibuat oleh Aisah Sipahutar
                </div>
            </footer>
        </div>
    );
}
