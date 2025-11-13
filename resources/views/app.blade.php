<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    
    {{-- Favicon (diasumsikan berada di public/logo.png) --}}
    <link rel="icon" href="/logo.png" type="image/x-icon" />

    {{-- JUDUL TAB BROWSER TETAP --}}
    {{-- Hapus atribut 'inertia' agar judul tidak ditimpa oleh halaman React --}}
    <title>Todo Inersia Aisah</title>

    <!-- Scripts -->
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>

<body class="font-sans antialiased">
    @inertia
</body>

</html>