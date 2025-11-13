import React, { useState } from "react";
import AppLayout from "@/Layouts/AppLayout";
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { usePage, Link, router } from "@inertiajs/react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/ui/dialog";
import EditTodoModal from "@/Components/EditTodoModal";
import ChangeCoverModal from "@/Components/ChangeCoverModal";

export default function Show() {
    const { todo } = usePage().props;

    const [editingTodo, setEditingTodo] = useState(null);
    const [deletingTodo, setDeletingTodo] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);

    const handleDelete = () => {
        if (!deletingTodo) return;
        setIsDeleting(true);
        router.delete(`/todos/${deletingTodo.id}`, {
            onSuccess: () => {
                router.visit('/');
            },
            onError: () => setIsDeleting(false),
        });
    };

    return (
        <AppLayout>
            <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900">
                <div className="container mx-auto px-4 py-6 sm:py-8">
                    <div className="max-w-5xl mx-auto">
                        {/* Tombol Kembali ke Home */}
                        <div className="mb-6">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Kembali ke Home
                            </Link>
                        </div>

                        {/* Card Container dengan Shadow dan Border Gradient */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-purple-100 dark:border-purple-900/50">
                            {/* Gambar Cover dengan Overlay Gradient */}
                            <div className="relative w-full h-64 sm:h-80 md:h-96 overflow-hidden group">
                                {todo.cover_url ? (
                                    <>
                                        <img
                                            src={todo.cover_url}
                                            alt={todo.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-violet-400 via-purple-400 to-fuchsia-400 dark:from-violet-600 dark:via-purple-600 dark:to-fuchsia-600 flex items-center justify-center relative overflow-hidden">
                                        {/* Decorative circles */}
                                        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                                        <div className="absolute bottom-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                                        <div className="relative z-10 text-center">
                                            <svg className="w-20 h-20 mx-auto mb-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span className="text-2xl font-bold text-white drop-shadow-lg">
                                                No Cover
                                            </span>
                                        </div>
                                    </div>
                                )}
                                
                                {/* Floating Action Buttons - Responsive */}
                                <div className="absolute top-4 right-4 flex flex-col sm:flex-row gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => setIsCoverModalOpen(true)}
                                        className="bg-white/95 hover:bg-white text-purple-700 border-purple-200 shadow-lg backdrop-blur-sm text-sm px-3 py-2 h-auto"
                                    >
                                        <svg className="w-4 h-4 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="hidden sm:inline">Ganti Cover</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => setEditingTodo(todo)}
                                        className="bg-white/95 hover:bg-white text-blue-700 border-blue-200 shadow-lg backdrop-blur-sm text-sm px-3 py-2 h-auto"
                                    >
                                        <svg className="w-4 h-4 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        <span className="hidden sm:inline">Edit</span>
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={() => setDeletingTodo(todo)}
                                        className="bg-red-500/95 hover:bg-red-600 shadow-lg backdrop-blur-sm text-sm px-3 py-2 h-auto"
                                    >
                                        <svg className="w-4 h-4 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        <span className="hidden sm:inline">Hapus</span>
                                    </Button>
                                </div>
                            </div>

                            {/* Content Section */}
                            <div className="p-6 sm:p-8 lg:p-10">
                                {/* Title Section */}
                                <div className="mb-8">
                                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent mb-3 break-words">
                                        {todo.title}
                                    </h1>
                                    <div className="h-1 w-20 bg-gradient-to-r from-violet-600 to-purple-600 rounded-full"></div>
                                </div>

                                {/* Info Cards Grid - Responsive */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                                    {/* Status Card */}
                                    <Card className="border-2 border-purple-100 dark:border-purple-900/30 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-white to-purple-50/30 dark:from-gray-800 dark:to-purple-900/10">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className={`p-2 rounded-lg ${todo.is_finished ? 'bg-green-100 dark:bg-green-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30'}`}>
                                                    {todo.is_finished ? (
                                                        <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    )}
                                                </div>
                                                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Status</h3>
                                            </div>
                                            {todo.is_finished ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl font-bold text-green-700 dark:text-green-400">
                                                        Selesai
                                                    </span>
                                                    <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
                                                        ✓ Completed
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl font-bold text-yellow-700 dark:text-yellow-400">
                                                        Belum Selesai
                                                    </span>
                                                    <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-xs font-medium animate-pulse">
                                                        ⏳ In Progress
                                                    </span>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    {/* Quick Info Card */}
                                    <Card className="border-2 border-blue-100 dark:border-blue-900/30 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-white to-blue-50/30 dark:from-gray-800 dark:to-blue-900/10">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                </div>
                                                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Info</h3>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span className="font-medium text-gray-700 dark:text-gray-300">ID:</span>
                                                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded font-mono text-xs">
                                                        #{todo.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Description Card */}
                                <Card className="border-2 border-fuchsia-100 dark:border-fuchsia-900/30 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-white to-fuchsia-50/30 dark:from-gray-800 dark:to-fuchsia-900/10">
                                    <CardContent className="pt-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 rounded-lg bg-fuchsia-100 dark:bg-fuchsia-900/30">
                                                <svg className="w-5 h-5 text-fuchsia-600 dark:text-fuchsia-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                                                </svg>
                                            </div>
                                            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Deskripsi</h3>
                                        </div>
                                        {todo.description ? (
                                            <p className="text-base sm:text-lg leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                                                {todo.description}
                                            </p>
                                        ) : (
                                            <div className="text-center py-8">
                                                <svg className="w-16 h-16 mx-auto mb-3 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <p className="text-lg text-gray-400 dark:text-gray-500 italic">
                                                    Tidak ada deskripsi
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal-modal */}
            <EditTodoModal
                todo={editingTodo}
                onClose={() => setEditingTodo(null)}
            />

            <ChangeCoverModal
                todo={todo}
                isOpen={isCoverModalOpen}
                onClose={() => setIsCoverModalOpen(false)}
            />

            <Dialog open={!!deletingTodo} onOpenChange={() => setDeletingTodo(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-red-600 dark:text-red-400">Apakah Anda Yakin?</DialogTitle>
                        <DialogDescription className="text-base pt-2">
                            Aksi ini akan menghapus <span className="font-semibold text-gray-900 dark:text-gray-100">"{todo.title}"</span> secara permanen dan tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            variant="outline"
                            onClick={() => setDeletingTodo(null)}
                            disabled={isDeleting}
                            className="w-full sm:w-auto"
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
                        >
                            {isDeleting ? "Menghapus..." : "Hapus"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}