import React, { useState } from "react";
import AuthLayout from "@/Layouts/AuthLayout";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/ui/card";
import {
    Field,
    FieldLabel,
    FieldDescription,
    FieldGroup,
} from "@/Components/ui/field";
import { Input } from "@/Components/ui/input";
import { Button } from "@/Components/ui/button";
import { Link, useForm } from "@inertiajs/react";
import { Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2"; // ✅ SweetAlert2 untuk alert interaktif

export default function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    const handleSubmit = (event) => {
        event.preventDefault();

        // === VALIDASI JUMLAH KARAKTER PASSWORD ===
        if (data.password.length < 6) {
            Swal.fire({
                icon: "warning",
                title: "Kata Sandi Terlalu Pendek!",
                text: "Kata sandi minimal harus memiliki 6 karakter.",
                confirmButtonColor: "#f39c12",
            });
            return;
        }

        // === VALIDASI KESESUAIAN PASSWORD ===
        if (data.password !== data.password_confirmation) {
            Swal.fire({
                icon: "error",
                title: "Gagal!",
                text: "Konfirmasi kata sandi harus sama dengan kata sandi yang dibuat.",
                confirmButtonColor: "#d33",
            });
            return;
        }

        // === KIRIM DATA PENDAFTARAN ===
        post("/auth/register", {
            onSuccess: () => {
                Swal.fire({
                    icon: "success",
                    title: "Berhasil!",
                    text: "Pendaftaran berhasil! Silakan masuk ke akun Anda.",
                    confirmButtonColor: "#3085d6",
                }).then(() => {
                    window.location.href =
                        "/auth/login?success=Pendaftaran berhasil! Silakan masuk.";
                });
            },
            onError: (errors) => {
                // ✅ Jika email sudah terdaftar
                if (errors.email) {
                    Swal.fire({
                        icon: "warning",
                        title: "Email Sudah Terdaftar!",
                        text: "Gunakan email lain untuk membuat akun baru.",
                        confirmButtonColor: "#f1c40f",
                    });
                } else {
                    // ✅ Jika error umum lainnya
                    Swal.fire({
                        icon: "error",
                        title: "Gagal!",
                        text: "Terjadi kesalahan saat mendaftar. Silakan coba lagi.",
                        confirmButtonColor: "#d33",
                    });
                }
                reset("password", "password_confirmation");
            },
        });
    };

    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);
    const toggleConfirmationVisibility = () => setShowConfirmation((prev) => !prev);

    return (
        <AuthLayout>
            <div className="container mx-auto px-4 py-8">
                <div className="w-[360px] mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle>Daftar untuk akun baru</CardTitle>
                            <CardDescription>
                                Isi formulir di bawah ini untuk membuat akun baru
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit}>
                                <FieldGroup>
                                    {/* NAMA LENGKAP */}
                                    <Field>
                                        <FieldLabel htmlFor="name">Nama Lengkap</FieldLabel>
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="Masukkan nama lengkap"
                                            value={data.name}
                                            onChange={(e) => setData("name", e.target.value)}
                                            required
                                        />
                                        {errors.name && (
                                            <div className="text-sm text-red-600">
                                                {errors.name}
                                            </div>
                                        )}
                                    </Field>

                                    {/* EMAIL */}
                                    <Field>
                                        <FieldLabel htmlFor="email">Email</FieldLabel>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="contoh@email.com"
                                            value={data.email}
                                            onChange={(e) => setData("email", e.target.value)}
                                            required
                                        />
                                        {errors.email && (
                                            <div className="text-sm text-red-600">
                                                {errors.email}
                                            </div>
                                        )}
                                    </Field>

                                    {/* KATA SANDI */}
                                    <Field>
                                        <FieldLabel htmlFor="password">
                                            Kata Sandi (Min. 6 Karakter)
                                        </FieldLabel>
                                        <div className="relative">
                                            <Input
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Masukkan kata sandi"
                                                value={data.password}
                                                onChange={(e) => setData("password", e.target.value)}
                                                required
                                                minLength={6}
                                                className="pr-10"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:bg-transparent"
                                                onClick={togglePasswordVisibility}
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                        {errors.password && (
                                            <div className="text-sm text-red-600">
                                                {errors.password}
                                            </div>
                                        )}
                                    </Field>

                                    {/* KONFIRMASI KATA SANDI */}
                                    <Field>
                                        <FieldLabel htmlFor="password_confirmation">
                                            Konfirmasi Kata Sandi (Min. 6 Karakter)
                                        </FieldLabel>
                                        <div className="relative">
                                            <Input
                                                id="password_confirmation"
                                                type={showConfirmation ? "text" : "password"}
                                                placeholder="Ulangi kata sandi"
                                                value={data.password_confirmation}
                                                onChange={(e) =>
                                                    setData("password_confirmation", e.target.value)
                                                }
                                                required
                                                minLength={6}
                                                className="pr-10"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:bg-transparent"
                                                onClick={toggleConfirmationVisibility}
                                            >
                                                {showConfirmation ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                        {errors.password_confirmation && (
                                            <div className="text-sm text-red-600">
                                                {errors.password_confirmation}
                                            </div>
                                        )}
                                    </Field>

                                    {/* TOMBOL DAFTAR */}
                                    <Field>
                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={processing}
                                        >
                                            {processing ? "Memproses..." : "Daftar"}
                                        </Button>
                                        <FieldDescription className="text-center">
                                            Sudah punya akun?{" "}
                                            <Link
                                                href="/auth/login"
                                                className="text-primary hover:underline"
                                            >
                                                Masuk di sini
                                            </Link>
                                        </FieldDescription>
                                    </Field>
                                </FieldGroup>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthLayout>
    );
}
