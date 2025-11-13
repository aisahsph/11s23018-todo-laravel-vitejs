<?php

namespace App\Http\Controllers;

use App\Models\Todo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class TodoController extends Controller
{
    /**
     * Tampilkan semua todo milik user yang sedang login.
     */
    public function index(Request $request)
    {
        $todos = Todo::where('user_id', $request->user()->id)
            ->latest()
            ->paginate(20);

        // Tambahkan URL publik untuk cover image
        $todos->getCollection()->transform(function ($todo) {
            $todo->cover_url = $todo->cover
                ? Storage::url($todo->cover)   // hasil: /storage/todos/namafile.png
                : null;
            return $todo;
        });

        return Inertia::render('App/HomePage', [
            'todos' => $todos,
            'filters' => $request->only(['search', 'filter']),
            'todo_stats' => [
                'finished' => Todo::where('user_id', $request->user()->id)
                    ->where('is_finished', true)
                    ->count(),
                'unfinished' => Todo::where('user_id', $request->user()->id)
                    ->where('is_finished', false)
                    ->count(),
            ],
        ]);
    }

    /**
     * Simpan todo baru ke database.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_finished' => 'required|boolean',
            'cover' => 'nullable|image|mimes:jpg,jpeg,png',

        ]);

        $coverPath = null;
        if ($request->hasFile('cover')) {
            $coverPath = $request->file('cover')->store('todos', 'public');
        }

        $request->user()->todos()->create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'is_finished' => $validated['is_finished'],
            'cover' => $coverPath,
        ]);

        return Redirect::route('home')->with('success', 'Todo baru berhasil dibuat!');
    }

    /**
     * Tampilkan detail todo tertentu.
     */
    public function show(Request $request, Todo $todo)
    {
        if ($request->user()->id !== $todo->user_id) {
            abort(403, 'Akses tidak diizinkan');
        }

        // Tambahkan URL cover untuk tampilan detail
        $todo->cover_url = $todo->cover ? Storage::url($todo->cover) : null;

        return Inertia::render('App/Todos/Show', [
            'todo' => $todo,
        ]);
    }

    /**
     * Perbarui todo (judul, deskripsi, status).
     */
    public function update(Request $request, Todo $todo)
    {
        if ($request->user()->id !== $todo->user_id) {
            abort(403, 'Akses tidak diizinkan');
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_finished' => 'required|boolean',
        ]);

        $todo->update($validated);

        return Redirect::back()->with('success', 'Todo berhasil diperbarui!');
    }

    /**
     * Perbarui atau hapus cover image.
     */
    public function updateCover(Request $request, Todo $todo)
    {
        if ($request->user()->id !== $todo->user_id) {
            abort(403, 'Akses tidak diizinkan');
        }

        $validated = $request->validate([
            'cover' => 'nullable|image|mimes:jpg,jpeg,png',
            'remove_cover' => 'nullable|boolean',
        ]);

        $coverPath = $todo->cover;
        $message = 'Cover berhasil diperbarui!';

        if ($request->hasFile('cover')) {
            if ($todo->cover) {
                Storage::disk('public')->delete($todo->cover);
            }
            $coverPath = $request->file('cover')->store('todos', 'public');
        } elseif ($request->boolean('remove_cover')) {
            if ($todo->cover) {
                Storage::disk('public')->delete($todo->cover);
            }
            $coverPath = null;
            $message = 'Cover berhasil dihapus!';
        }

        $todo->update(['cover' => $coverPath]);

        return Redirect::route('todos.show', $todo->id)->with('success', $message);
    }

    /**
     * Hapus todo dan file cover-nya (jika ada).
     */
    public function destroy(Request $request, Todo $todo)
    {
        if ($request->user()->id !== $todo->user_id) {
            abort(403, 'Akses tidak diizinkan');
        }

        if ($todo->cover) {
            Storage::disk('public')->delete($todo->cover);
        }

        $todo->delete();

        return Redirect::route('home')->with('success', 'Todo berhasil dihapus!');
    }
}
