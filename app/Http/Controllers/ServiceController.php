<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ServiceController extends Controller
{
    public function index(): View
    {
        return view('services.index', [
            'services' => Service::query()->latest()->get(),
        ]);
    }

    public function create(): View
    {
        return view('services.create');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validatedData($request);
        $data['service_key'] = Str::slug($data['name']);
        $service = Service::create($data);

        if ($request->input('workspace_return') === 'services') {
            return redirect()->route('admin.orders.index', ['tab' => 'services'])
                ->with('status', 'Layanan berhasil ditambahkan.');
        }

        return redirect()->route('services.show', $service)
            ->with('status', 'Layanan berhasil ditambahkan.');
    }

    public function show(Service $service): View
    {
        return view('services.show', compact('service'));
    }

    public function edit(Service $service): View
    {
        return view('services.edit', compact('service'));
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        $service->update($this->validatedData($request));

        if ($request->input('workspace_return') === 'services') {
            return redirect()->route('admin.orders.index', ['tab' => 'services'])
                ->with('status', 'Layanan berhasil diperbarui.');
        }

        return redirect()->route('services.show', $service)
            ->with('status', 'Layanan berhasil diperbarui.');
    }

    public function destroy(Request $request, Service $service): RedirectResponse
    {
        $service->delete();

        if ($request->input('workspace_return') === 'services') {
            return redirect()->route('admin.orders.index', ['tab' => 'services'])
                ->with('status', 'Layanan berhasil dihapus.');
        }

        return redirect()->route('services.index')
            ->with('status', 'Layanan berhasil dihapus.');
    }

    /**
     * @return array{name: string, category: string, description: string, price: int, unit: string, quantity_type: string, estimate: string, calculatable: bool, is_active: bool}
     */
    private function validatedData(Request $request): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['required', 'string', 'max:1000'],
            'price' => ['required', 'integer', 'min:0'],
            'unit' => ['required', 'string', 'max:20'],
            'quantity_type' => ['required', 'string', 'max:20'],
            'estimate' => ['required', 'string', 'max:50'],
            'calculatable' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $validated['calculatable'] = $request->boolean('calculatable');
        $validated['is_active'] = $request->boolean('is_active');

        return $validated;
    }
}
