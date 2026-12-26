<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ExpenseProofController extends Controller
{
    public function upload(Request $request, Expense $expense)
    {
        $request->validate([
            'proof_file' => 'required|file|mimes:jpg,jpeg,png,pdf|max:2048',
        ]);

        if ($request->user()->role !== 'Admin') {
            return response()->json([
                'message' => 'Hanya Admin yang dapat mengupload bukti pembayaran.',
            ], 403);
        }

        if ($request->hasFile('proof_file')) {
            if ($expense->proof_file) {
                Storage::disk('local')->delete($expense->proof_file);
            }

            $path = $request->file('proof_file')
                ->store('expense-proofs', 'local');

            $expense->proof_file = $path;
            $expense->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Bukti pembayaran berhasil diupload.',
            'proof_file' => $expense->proof_file,
        ], 200);
    }

    public function view(Request $request, Expense $expense)
    {
        if (!$expense->proof_file || !Storage::disk('local')->exists($expense->proof_file)) {
            return response()->json([
                'message' => 'Bukti pembayaran tidak ditemukan.',
            ], 404);
        }

        return response()->download(
            Storage::disk('local')->path($expense->proof_file)
        );
    }

    public function delete(Request $request, Expense $expense)
    {
        if ($request->user()->role !== 'Admin') {
            return response()->json([
                'message' => 'Hanya Admin yang dapat menghapus bukti pembayaran.',
            ], 403);
        }

        if ($expense->proof_file) {
            Storage::disk('local')->delete($expense->proof_file);

            $expense->proof_file = null;
            $expense->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Bukti pembayaran berhasil dihapus.',
        ]);
    }
}
