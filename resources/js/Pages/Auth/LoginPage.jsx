import React, { useState } from "react";
import { useForm, usePage } from "@inertiajs/react";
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
import { Alert, AlertTitle, AlertDescription } from "@/Components/ui/alert";
import { CheckCircle2Icon, Eye, EyeOff } from "lucide-react";
import { Input } from "@/Components/ui/input";
import { Button } from "@/Components/ui/button";
import Swal from "sweetalert2";

export default function LoginPage() {
    // Ambil data dari controller Laravel
    const { success } = usePage().props;

    // STATE BARU: Untuk mengontrol visibilitas password
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const handleSubmit = (event) => {
        event.preventDefault();

        // === VALIDASI TAMBAHAN: Password minimal 6 karakter ===
        if (data.password.length < 6) {
            Swal.fire({
                icon: "warning",
                title: "Kata Sandi Terlalu Pendek",
                text: "Kata sandi harus memiliki minimal 6 karakter.",
                confirmButtonColor: "#3085d6",
            });
            return;
        }

        // === KIRIM DATA LOGIN ===
        post("/auth/login", {
            onSuccess: () => {
                Swal.fire({
                    icon: "success",
                    title: "Berhasil Masuk!",
                    text: "Selamat datang kembali.",
                    timer: 2000,
                    showConfirmButton: false,
                }).then(() => {
                    window.location.href = "/";
                });
            },
            onError: (err) => {
                // === MENAMPILKAN ERROR MENGGUNAKAN SWEETALERT2 ===
                if (err.email) {
                    Swal.fire({
                        icon: "error",
                        title: "Email Salah",
                        text: err.email,
                        confirmButtonColor: "#d33",
                    });
                } else if (err.password) {
                    Swal.fire({
                        icon: "error",
                        title: "Kata Sandi Salah",
                        text: err.password,
                        confirmButtonColor: "#d33",
                    });
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Login Gagal",
                        text: "Periksa kembali email dan kata sandi Anda.",
                        confirmButtonColor: "#d33",
                    });
                }
            },
        });
    };

    // Fungsi untuk mengubah state showPassword
    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev);
    };

    return (
        <AuthLayout>
            <div className="container mx-auto px-4 py-8">
                <div className="w-[360px] mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle>Masuk ke akun Anda</CardTitle>
                            <CardDescription>
                                Masukkan email Anda untuk masuk ke akun
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {success && (
                                <div className="mb-4">
                                    <Alert>
                                        <CheckCircle2Icon />
                                        <AlertTitle>Success!</AlertTitle>
                                        <AlertDescription>
                                            {success}
                                        </AlertDescription>
                                    </Alert>
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor="email">
                                            Email
                                        </FieldLabel>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="contoh@email.com"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData("email", e.target.value)
                                            }
                                        />
                                        {errors.email && (
                                            <div className="text-sm text-red-600">
                                                {errors.email}
                                            </div>
                                        )}
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="password">
                                            Kata Sandi
                                        </FieldLabel>

                                        <div className="relative">
                                            <Input
                                                id="password"
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="Masukkan kata sandi"
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData(
                                                        "password",
                                                        e.target.value
                                                    )
                                                }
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
                                    <Field>
                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={processing}
                                        >
                                            {processing
                                                ? "Memproses..."
                                                : "Masuk"}
                                        </Button>
                                        <FieldDescription className="text-center">
                                            Belum punya akun?{" "}
                                            <a
                                                href="/auth/register"
                                                className="text-primary hover:underline"
                                            >
                                                Daftar di sini
                                            </a>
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
