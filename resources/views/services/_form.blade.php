@csrf

<div class="program-form__field">
    <label for="name">Nama layanan</label>
    <input id="name" name="name" value="{{ old('name', $service->name ?? '') }}" required maxlength="120">
    @error('name') <span class="program-form__error">{{ $message }}</span> @enderror
</div>

<div class="program-form__field">
    <label for="category">Kategori layanan</label>
    <input id="category" name="category" value="{{ old('category', $service->category ?? '') }}" required maxlength="80">
    @error('category') <span class="program-form__error">{{ $message }}</span> @enderror
</div>

<div class="program-form__field">
    <label for="description">Deskripsi</label>
    <textarea id="description" name="description" required maxlength="1000">{{ old('description', $service->description ?? '') }}</textarea>
    @error('description') <span class="program-form__error">{{ $message }}</span> @enderror
</div>

<div class="program-form__row">
    <div class="program-form__field">
        <label for="price">Harga</label>
        <input id="price" name="price" type="number" min="0" value="{{ old('price', $service->price ?? '') }}" required>
        @error('price') <span class="program-form__error">{{ $message }}</span> @enderror
    </div>
    <div class="program-form__field">
        <label for="unit">Satuan</label>
        <input id="unit" name="unit" value="{{ old('unit', $service->unit ?? 'kg') }}" required maxlength="20">
        @error('unit') <span class="program-form__error">{{ $message }}</span> @enderror
    </div>
</div>

<div class="program-form__row">
    <div class="program-form__field">
        <label for="quantity_type">Jenis kuantitas</label>
        <input id="quantity_type" name="quantity_type" value="{{ old('quantity_type', $service->quantity_type ?? 'weight') }}" required maxlength="20">
    </div>
    <div class="program-form__field">
        <label for="estimate">Estimasi selesai</label>
        <input id="estimate" name="estimate" value="{{ old('estimate', $service->estimate ?? '') }}" required maxlength="50">
    </div>
</div>

<label class="program-form__checkbox">
    <input type="checkbox" name="calculatable" value="1" @checked(old('calculatable', $service->calculatable ?? true))>
    Tersedia di kalkulator
</label>

<label class="program-form__checkbox">
    <input type="checkbox" name="is_active" value="1" @checked(old('is_active', $service->is_active ?? true))>
    Tampilkan sebagai layanan aktif
</label>

<button class="program-admin__button" type="submit">{{ $submitLabel }}</button>
