import React, { useState, useRef } from "react";
import AppLayout from "@/Layouts/AppLayout";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { useForm, usePage, router, Link } from "@inertiajs/react";
import { Card, CardContent } from "@/Components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/Components/ui/dialog";
import { Textarea } from "@/Components/ui/textarea";
import { Checkbox } from "@/Components/ui/checkbox";
import { Label } from "@/Components/ui/label";
import { Field, FieldLabel, FieldGroup } from "@/Components/ui/field";
import EditTodoModal from "@/Components/EditTodoModal";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Download } from "lucide-react";

// Komponen Pagination
function Pagination({ links, currentPage, lastPage }) {
    if (lastPage <= 1) {
        return null;
    }

    return (
        <div className="flex justify-center items-center gap-2 mt-8 flex-wrap">
            {links.map((link, index) => {
                let label = link.label;

                if (link.label.includes("...")) {
                    return (
                        <span
                            key={index}
                            className="text-muted-foreground px-3 py-1"
                        >
                            ...
                        </span>
                    );
                }

                if (
                    link.label.includes("Previous") ||
                    link.label === "pagination.previous"
                ) {
                    label = "Previous";
                } else if (
                    link.label.includes("Next") ||
                    link.label === "pagination.next"
                ) {
                    label = "Next";
                }

                const isActive = link.active;
                const isPreviousOrNextDisabled = !link.url && !link.active;

                if (isPreviousOrNextDisabled) {
                    return (
                        <span
                            key={index}
                            className="px-3 py-1 text-muted-foreground opacity-50 cursor-not-allowed rounded-md"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveState
                        className={`inline-flex items-center justify-center h-10 px-4 text-sm font-medium rounded-lg transition-all duration-200 ${
                            isActive
                                ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md pointer-events-none"
                                : "bg-white dark:bg-gray-800 hover:bg-violet-50 dark:hover:bg-gray-700 text-foreground border-2 border-violet-200 dark:border-violet-900/50 hover:border-violet-400 dark:hover:border-violet-700 shadow-sm hover:shadow-md"
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </div>
    );
}

// Komponen Pie Chart
function TodoStatsChart({ finished, unfinished }) {
    const chartRef = useRef(null);

    const chartData = [
        { name: "Selesai", value: finished, color: "#10b981" },
        { name: "Belum Selesai", value: unfinished, color: "#f59e0b" },
    ];

    const total = finished + unfinished;

    if (total === 0) {
        return (
            <Card className="shadow-lg border-2 border-purple-100 dark:border-purple-900/50 bg-gradient-to-br from-white to-purple-50/30 dark:from-gray-800 dark:to-purple-900/10">
                <CardContent className="p-8 flex flex-col items-center justify-center min-h-[280px]">
                    <div className="text-center">
                        <div className="relative inline-block mb-6">
                            <div className="absolute inset-0 bg-purple-200 dark:bg-purple-800 rounded-full blur-2xl opacity-50"></div>
                            <div className="relative text-7xl">📊</div>
                        </div>
                        <p className="text-xl font-bold text-foreground mb-3 bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                            Tidak ada data Rencana
                        </p>
                        <p className="text-base text-muted-foreground">
                            Buat rencana pertamamu untuk melihat statistik
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const renderCustomizedLabel = ({
        cx,
        cy,
        midAngle,
        innerRadius,
        outerRadius,
        percent,
    }) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
        const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

        if (percent * 100 > 5) {
            return (
                <text
                    x={x}
                    y={y}
                    fill="white"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={14}
                    fontWeight="bold"
                >
                    {`${(percent * 100).toFixed(0)}%`}
                </text>
            );
        }
        return null;
    };

    const handleDownload = () => {
        if (!chartRef.current) {
            alert("Chart belum dirender dengan sempurna. Coba lagi.");
            return;
        }

        const innerSvgElement = chartRef.current.querySelector("svg");
        if (!innerSvgElement) {
            alert("Elemen SVG chart tidak ditemukan.");
            return;
        }

        let chartDrawingGroup = innerSvgElement.querySelector(
            "g:not(.recharts-tooltip-wrapper)"
        );

        if (!chartDrawingGroup) {
            const fallbackGroup = innerSvgElement.querySelector("g");
            if (fallbackGroup) {
                chartDrawingGroup = fallbackGroup;
            } else {
                alert("Konten chart tidak ditemukan. Coba lagi.");
                return;
            }
        }

        const chartMarkup = new XMLSerializer().serializeToString(
            chartDrawingGroup
        );

        const svgWidth = 600;
        const svgHeight = 500;
        const chartTranslationX = 100;
        const chartTranslationY = 130;

        let legendMarkup = "";
        let yPos = 100;

        chartData.forEach((entry) => {
            const percentage =
                total > 0 ? ((entry.value / total) * 100).toFixed(0) : 0;

            legendMarkup += `
                <g transform="translate(300, ${yPos})" font-family="sans-serif">
                    <rect x="0" y="-10" width="16" height="16" fill="${entry.color}" rx="3" />
                    <text x="25" y="5" font-size="14" fill="#333">
                        ${entry.name}: ${entry.value} (${percentage}%)
                    </text>
                </g>
            `;
            yPos += 30;
        });

        const titleMarkup = `
            <text x="${
                svgWidth / 2
            }" y="30" text-anchor="middle" font-size="20" font-weight="bold" fill="#333" font-family="sans-serif">
                Statistik Rencana
            </text>
            <text x="${
                svgWidth / 2
            }" y="60" text-anchor="middle" font-size="14" fill="#666" font-family="sans-serif">
                Total Rencana: ${total}
            </text>
        `;

        const combinedSvgMarkup = `
            <svg width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title-chart">
                <style>
                    text { font-family: sans-serif; }
                </style>
                <title id="title-chart">Statistik Rencana: Selesai ${finished}, Belum Selesai ${unfinished}</title>

                ${titleMarkup}
                
                <g transform="translate(${chartTranslationX}, ${chartTranslationY})">
                    ${chartMarkup}
                </g>

                ${legendMarkup}
            </svg>
        `;

        const svgBlob = new Blob([combinedSvgMarkup], {
            type: "image/svg+xml;charset=utf-8",
        });
        const svgUrl = URL.createObjectURL(svgBlob);

        const downloadLink = document.createElement("a");
        downloadLink.href = svgUrl;
        downloadLink.download = "todo_statistik_lengkap.svg";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(svgUrl);
    };

    return (
        <Card className="shadow-xl border-2 border-purple-100 dark:border-purple-900/50 bg-gradient-to-br from-white to-purple-50/30 dark:from-gray-800 dark:to-purple-900/10 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500"></div>
            <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent mb-2">
                            Statistik Rencana
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            Total: {total} rencana
                        </p>
                    </div>
                    <Button
                        onClick={handleDownload}
                        className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                        size="sm"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Download (.svg)
                    </Button>
                </div>

                <div className="flex flex-col lg:flex-row items-center justify-center gap-8">
                    <div className="w-full h-64 lg:w-1/2" ref={chartRef}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    fill="#8884d8"
                                    labelLine={false}
                                    label={renderCustomizedLabel}
                                    animationDuration={800}
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.color}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) =>
                                        `${value} (${(
                                            (value / total) *
                                            100
                                        ).toFixed(0)}%)`
                                    }
                                    contentStyle={{
                                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                                        border: "2px solid #e5e7eb",
                                        borderRadius: "8px",
                                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="space-y-3 lg:w-1/2 w-full">
                        {chartData.map((entry, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 rounded-xl hover:bg-white dark:hover:bg-gray-700/50 transition-all duration-200 border-2 border-transparent hover:border-purple-200 dark:hover:border-purple-900/50 group shadow-sm hover:shadow-md"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-5 h-5 rounded-full flex-shrink-0 shadow-md group-hover:scale-110 transition-transform duration-200"
                                        style={{ backgroundColor: entry.color }}
                                    ></div>
                                    <span className="text-sm sm:text-base font-semibold text-foreground">
                                        {entry.name}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm sm:text-base font-bold text-foreground">
                                        {entry.value}
                                    </span>
                                    <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">
                                        {((entry.value / total) * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default function HomePage() {
    const { auth, todos, filters, todo_stats } = usePage().props;

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState(null);
    const [deletingTodo, setDeletingTodo] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [search, setSearch] = useState(filters.search || "");
    const [filter, setFilter] = useState(filters.filter || "all");

    const handleFilterChange = (event) => {
        const newFilter = event.target.value;
        setFilter(newFilter);
        const url = typeof route === "function" ? route("home") : "/";
        router.get(
            url,
            { search: search, filter: newFilter },
            { preserveState: true, replace: true }
        );
    };

    const handleSearchChange = (event) => {
        const newSearch = event.target.value;
        setSearch(newSearch);

        const url = typeof route === "function" ? route("home") : "/";
        router.get(
            url,
            { search: newSearch, filter: filter },
            { preserveState: true, replace: true }
        );
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        title: "",
        description: "",
        is_finished: false,
        cover: null,
    });

    const handleCreateSubmit = (event) => {
        event.preventDefault();
        post("/todos", {
            onSuccess: () => {
                reset();
                setIsCreateOpen(false);
            },
            preserveScroll: true,
        });
    };

    const handleDelete = () => {
        if (!deletingTodo) return;

        setIsDeleting(true);

        router.delete(`/todos/${deletingTodo.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeletingTodo(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            },
        });
    };

    return (
        <AppLayout>
            <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
                    <div className="max-w-7xl mx-auto">
                        {/* Hero Section */}
                        <div className="text-center mb-8 sm:mb-12 relative">
                            {/* Decorative elements */}
                            <div className="absolute top-0 left-1/4 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full blur-3xl opacity-30 animate-pulse"></div>
                            <div className="absolute top-10 right-1/4 w-40 h-40 bg-fuchsia-200 dark:bg-fuchsia-800 rounded-full blur-3xl opacity-30 animate-pulse" style={{animationDelay: '1s'}}></div>
                            
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-3 mb-4">
                                    <span className="text-5xl sm:text-6xl animate-bounce">👋</span>
                                </div>
                                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-4 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                                    Hai, {auth.name}!
                                </h1>
                                <div className="h-1.5 w-32 mx-auto bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-full mb-6"></div>
                                <p className="text-lg sm:text-xl text-muted-foreground mb-8 font-medium">
                                    Apa yang ingin kamu lakukan hari ini?
                                </p>
                                <Dialog
                                    open={isCreateOpen}
                                    onOpenChange={setIsCreateOpen}
                                >
                                    <DialogTrigger asChild>
                                        <Button className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-700 hover:via-purple-700 hover:to-fuchsia-700 text-white px-8 py-6 sm:py-7 text-base sm:text-lg font-bold shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-105 rounded-xl">
                                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                            </svg>
                                            Buat Rencana Baru
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                                        <DialogHeader>
                                            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">Rencana Baru</DialogTitle>
                                            <DialogDescription className="text-base">
                                                Isi detail rencanamu di bawah ini.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div>
                                            <FieldGroup className="grid gap-4 py-4">
                                                <Field>
                                                    <FieldLabel htmlFor="title-create" className="font-semibold">
                                                        Judul
                                                    </FieldLabel>
                                                    <Input
                                                        id="title-create"
                                                        value={data.title}
                                                        onChange={(e) =>
                                                            setData(
                                                                "title",
                                                                e.target.value
                                                            )
                                                        }
                                                        autoFocus
                                                        placeholder="Masukkan judul rencana"
                                                        className="border-2 focus:border-purple-500"
                                                    />
                                                    {errors.title && (
                                                        <p className="text-sm text-red-600 font-medium">
                                                            {errors.title}
                                                        </p>
                                                    )}
                                                </Field>
                                                <Field>
                                                    <FieldLabel htmlFor="description-create" className="font-semibold">
                                                        Deskripsi (Opsional)
                                                    </FieldLabel>
                                                    <Textarea
                                                        id="description-create"
                                                        value={data.description}
                                                        onChange={(e) =>
                                                            setData(
                                                                "description",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Tulis deskripsi singkat..."
                                                        rows={4}
                                                        className="border-2 focus:border-purple-500"
                                                    />
                                                    {errors.description && (
                                                        <p className="text-sm text-red-600 font-medium">
                                                            {errors.description}
                                                        </p>
                                                    )}
                                                </Field>
                                                <Field>
                                                    <FieldLabel htmlFor="cover-create" className="font-semibold">
                                                        Gambar (Opsional)
                                                    </FieldLabel>
                                                    <Input
                                                        id="cover-create"
                                                        type="file"
                                                        onChange={(e) =>
                                                            setData(
                                                                "cover",
                                                                e.target.files[0]
                                                            )
                                                        }
                                                        className="border-2"
                                                    />
                                                    {errors.cover && (
                                                        <p className="text-sm text-red-600 font-medium">
                                                            {errors.cover}
                                                        </p>
                                                    )}
                                                </Field>
                                                <div className="flex items-center space-x-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-900/50">
                                                    <Checkbox
                                                        id="is_finished-create"
                                                        checked={data.is_finished}
                                                        onCheckedChange={(checked) =>
                                                            setData(
                                                                "is_finished",
                                                                checked
                                                            )
                                                        }
                                                    />
                                                    <Label
                                                        htmlFor="is_finished-create"
                                                        className="text-sm font-semibold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                                    >
                                                        Tandai sebagai selesai
                                                    </Label>
                                                </div>
                                            </FieldGroup>
                                            <DialogFooter className="flex-col sm:flex-row gap-2">
                                                <DialogClose asChild>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        className="w-full sm:w-auto border-2"
                                                    >
                                                        Batal
                                                    </Button>
                                                </DialogClose>
                                                <Button
                                                    onClick={handleCreateSubmit}
                                                    disabled={processing}
                                                    className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white"
                                                >
                                                    {processing
                                                        ? "Menyimpan..."
                                                        : "Simpan Rencana"}
                                                </Button>
                                            </DialogFooter>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>

                        {/* Chart Section */}
                        {todo_stats && (
                            <div className="mb-8 sm:mb-12">
                                <TodoStatsChart
                                    finished={todo_stats.finished}
                                    unfinished={todo_stats.unfinished}
                                />
                            </div>
                        )}

                        {/* Todo List Section */}
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent mb-2">
                                        Daftar Rencanamu
                                    </h2>
                                    <div className="h-1 w-20 bg-gradient-to-r from-violet-600 to-purple-600 rounded-full"></div>
                                </div>
                            </div>

                            {/* Search & Filter */}
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                                <div className="relative w-full sm:flex-1">
                                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <Input
                                        type="text"
                                        placeholder="Cari rencana..."
                                        value={search}
                                        onChange={handleSearchChange}
                                        className="pl-10 border-2 border-purple-200 dark:border-purple-900/50 focus:border-purple-500 h-11 shadow-sm"
                                    />
                                </div>
                                <select
                                    value={filter}
                                    onChange={handleFilterChange}
                                    className="w-full sm:w-56 h-11 border-2 border-purple-200 dark:border-purple-900/50 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium ring-offset-background rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 shadow-sm hover:border-purple-400 dark:hover:border-purple-700 transition-colors cursor-pointer"
                                >
                                    <option value="all">📋 Semua Status</option>
                                    <option value="unfinished">⏳ Belum Selesai</option>
                                    <option value="finished">✅ Selesai</option>
                                </select>
                            </div>

                            {/* Todo Cards */}
                            {todos.data.length === 0 ? (
                                <Card className="shadow-lg border-2 border-purple-100 dark:border-purple-900/50 bg-gradient-to-br from-white to-purple-50/30 dark:from-gray-800 dark:to-purple-900/10">
                                    <CardContent className="p-8 sm:p-12">
                                        <div className="text-center">
                                            <div className="relative inline-block mb-6">
                                                <div className="absolute inset-0 bg-purple-200 dark:bg-purple-800 rounded-full blur-3xl opacity-50"></div>
                                                <div className="relative text-7xl sm:text-8xl">📝</div>
                                            </div>
                                            <p className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent mb-3">
                                                {filters.search ||
                                                filters.filter !== "all"
                                                    ? "Tidak ada rencana yang cocok"
                                                    : "Belum ada rencana"}
                                            </p>
                                            <p className="text-base sm:text-lg text-muted-foreground">
                                                {filters.search ||
                                                filters.filter !== "all"
                                                    ? "Coba ubah kata kunci atau filter pencarian"
                                                    : "Mulai dengan membuat rencana pertamamu"}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                    {todos.data.map((todo) => (
                                        <Card
                                            key={todo.id}
                                            className="shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden border-2 border-purple-100 dark:border-purple-900/50 hover:border-purple-300 dark:hover:border-purple-700 bg-white dark:bg-gray-800 group hover:scale-105"
                                        >
                                            <div className="relative w-full h-48 sm:h-52 overflow-hidden">
                                                {todo.cover_url ? (
                                                    <>
                                                        <img
                                                            src={todo.cover_url}
                                                            alt={todo.title}
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                        />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                                    </>
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-violet-400 via-purple-400 to-fuchsia-400 dark:from-violet-600 dark:via-purple-600 dark:to-fuchsia-600 flex items-center justify-center relative overflow-hidden">
                                                        <div className="absolute top-5 left-5 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
                                                        <div className="absolute bottom-5 right-5 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                                                        <span className="relative text-5xl sm:text-6xl opacity-80 group-hover:scale-110 transition-transform duration-300">
                                                            📋
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {/* Floating Status Badge */}
                                                <div className="absolute top-3 right-3">
                                                    {todo.is_finished ? (
                                                        <span className="inline-flex items-center text-xs font-bold bg-green-500 text-white px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm">
                                                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                            </svg>
                                                            Selesai
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center text-xs font-bold bg-yellow-500 text-white px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm animate-pulse">
                                                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                                            </svg>
                                                            Progress
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <CardContent className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-gradient-to-br from-white to-purple-50/20 dark:from-gray-800 dark:to-purple-900/5">
                                                <div className="space-y-3 mb-4">
                                                    <h3 className="font-bold text-lg sm:text-xl text-foreground line-clamp-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                                        {todo.title}
                                                    </h3>
                                                    {todo.description && (
                                                        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                                                            {todo.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <Link
                                                        href={`/todos/${todo.id}`}
                                                        className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-bold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 h-10 px-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-700 hover:to-purple-700 shadow-md hover:shadow-lg hover:scale-105"
                                                    >
                                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                        Lihat Detail
                                                    </Link>

                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                setEditingTodo(todo)
                                                            }
                                                            className="flex-1 border-2 border-blue-200 dark:border-blue-900/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-400 dark:hover:border-blue-700 text-blue-700 dark:text-blue-400 font-semibold"
                                                        >
                                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                            Edit
                                                        </Button>

                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() =>
                                                                setDeletingTodo(todo)
                                                            }
                                                            className="flex-1 bg-red-500 hover:bg-red-600 font-semibold shadow-md hover:shadow-lg"
                                                        >
                                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                            Hapus
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}

                            {/* Pagination */}
                            <Pagination
                                links={todos.links}
                                currentPage={todos.current_page}
                                lastPage={todos.last_page}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <EditTodoModal
                todo={editingTodo}
                onClose={() => setEditingTodo(null)}
            />
            <Dialog
                open={!!deletingTodo}
                onOpenChange={() => setDeletingTodo(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Konfirmasi Hapus
                        </DialogTitle>
                        <DialogDescription className="text-base pt-2">
                            Apakah Anda yakin ingin menghapus rencana
                            <span className="font-bold text-foreground">
                                {" "}"{deletingTodo?.title}"{" "}
                            </span>
                            ? Aksi ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setDeletingTodo(null)}
                            disabled={isDeleting}
                            className="w-full sm:w-auto border-2"
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 font-semibold"
                        >
                            {isDeleting ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Menghapus...
                                </>
                            ) : (
                                "Ya, Hapus"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}