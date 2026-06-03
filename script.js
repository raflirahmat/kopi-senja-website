// Memastikan script berjalan setelah semua elemen HTML selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
    console.log("Script Kopi Senja berhasil dimuat dengan aman!");

    // ==========================================
    // 1. LOGIKA UTK HAMBURGER MENU (MOBILE)
    // ==========================================
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            mobileMenu.classList.toggle('hidden');
        });

        const navLinks = mobileMenu.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // ==========================================
    // 2. LOGIKA UTK POP-UP PENCARIAN (SEARCH)
    // ==========================================
    const searchBtnDesktop = document.getElementById('search-btn-desktop');
    const searchBtnMobile = document.getElementById('search-btn-mobile');
    const searchOverlay = document.getElementById('search-overlay');
    const closeSearch = document.getElementById('close-search');
    const searchInput = document.getElementById('search-input');
    const submitSearch = document.getElementById('submit-search');
    const productItems = document.querySelectorAll('.product-item');

    function openSearch(e) {
        if (e) e.preventDefault();
        if (searchOverlay && searchInput) {
            searchOverlay.style.display = 'flex';
            searchInput.focus();
        }
    }

    function toggleCloseSearch() {
        if (searchOverlay) searchOverlay.style.display = 'none';
    }

    if (searchBtnDesktop) searchBtnDesktop.addEventListener('click', openSearch);
    if (searchBtnMobile) searchBtnMobile.addEventListener('click', openSearch);
    if (closeSearch) closeSearch.addEventListener('click', toggleCloseSearch);

    if (searchOverlay) {
        searchOverlay.addEventListener('click', (e) => {
            if (e.target === searchOverlay) toggleCloseSearch();
        });
    }

    // Fungsi filter pencarian produk kopi
    function performSearch() {
        if (!searchInput) return;
        const query = searchInput.value.toLowerCase().trim();

        if (productItems.length > 0) {
            productItems.forEach(item => {
                const productName = item.getAttribute('data-name') || '';
                if (query === "" || productName.includes(query)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        toggleCloseSearch();
        const menuSection = document.getElementById('menu');
        if (menuSection) {
            menuSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    if (submitSearch) submitSearch.addEventListener('click', performSearch);
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }

    // ==========================================
    // 3. LOGIKA MODAL PEMESANAN & KERANJANG (OPSI 2)
    // ==========================================
    const orderModal = document.getElementById('order-modal');
    const closeOrder = document.getElementById('close-order');
    const btnBuyProduct = document.querySelectorAll('.btn-buy-product');

    const modalProdName = document.getElementById('modal-product-name');
    const modalProdPriceText = document.getElementById('modal-product-price-text');
    const modalTotalPrice = document.getElementById('modal-total-price');
    const orderQty = document.getElementById('order-qty');

    const btnMinus = document.getElementById('btn-minus');
    const btnPlus = document.getElementById('btn-plus');
    const paymentMethod = document.getElementById('payment-method');
    const addressField = document.getElementById('address-field');
    const customerAddress = document.getElementById('customer-address');
    const btnSubmitOrder = document.getElementById('btn-submit-order');

    let currentPrice = 0;
    let currentQty = 1;
    let selectedProductName = "";

    // Fungsi hitung total harga
    function updateTotalHarga() {
        if (orderQty && modalTotalPrice) {
            orderQty.innerText = currentQty;
            const total = currentPrice * currentQty;
            modalTotalPrice.innerText = "Rp " + total.toLocaleString('id-ID');
        }
    }

    // Pasang fungsi klik ke semua tombol Beli produk
    if (btnBuyProduct.length > 0) {
        btnBuyProduct.forEach(button => {
            button.addEventListener('click', function(e) {
                const productContainer = e.currentTarget.closest('.product-item');
                if (!productContainer) return;

                const nameEl = productContainer.querySelector('h3');
                const priceEl = productContainer.querySelector('span');

                if (nameEl && priceEl) {
                    selectedProductName = nameEl.innerText;
                    const priceText = priceEl.innerText;
                    currentPrice = parseInt(priceText.replace(/[^0-9]/g, '')) * 1000;
                    currentQty = 1;

                    if (modalProdName) modalProdName.innerText = selectedProductName;
                    if (modalProdPriceText) modalProdPriceText.innerText = "Harga: " + priceText;
                    updateTotalHarga();

                    // Reset tampilan awal modal ke Transfer saat dibuka
                    if (paymentMethod && addressField) {
                        paymentMethod.value = 'Transfer';
                        addressField.style.display = 'block';
                        customerAddress.setAttribute('required', 'true');
                    }

                    if (orderModal) orderModal.style.display = 'flex';
                }
            });
        });
    }

    // Tombol Kuantitas (+)
    if (btnPlus) {
        btnPlus.addEventListener('click', () => {
            currentQty++;
            updateTotalHarga();
        });
    }

    // Tombol Kuantitas (-)
    if (btnMinus) {
        btnMinus.addEventListener('click', () => {
            if (currentQty > 1) {
                currentQty--;
                updateTotalHarga();
            }
        });
    }

    // Kontrol Tampilan Kondisional Alamat (Anti-Hapus Teks jika pindah Transfer/COD)
    if (paymentMethod && addressField && customerAddress) {
        paymentMethod.addEventListener('change', function() {
            if (paymentMethod.value === 'Transfer' || paymentMethod.value === 'COD') {
                // Tampilkan kotak alamat untuk pengiriman rumah
                addressField.style.display = 'block';
                customerAddress.setAttribute('required', 'true');
            } else if (paymentMethod.value === 'Ambil di Kedai') {
                // Sembunyikan alamat HANYA jika memilih ambil sendiri di kedai
                addressField.style.display = 'none';
                customerAddress.removeAttribute('required');
                customerAddress.value = ""; // Teks baru dihapus bersih di sini
            }
        });
    }

    // Fungsi Tutup Modal
    if (closeOrder) closeOrder.addEventListener('click', () => { if (orderModal) orderModal.style.display = 'none'; });
    if (orderModal) {
        orderModal.addEventListener('click', (e) => {
            if (e.target === orderModal) orderModal.style.display = 'none';
        });
    }

    // Logika Pengiriman Format Teks ke WhatsApp Admin
    if (btnSubmitOrder) {
        btnSubmitOrder.addEventListener('click', () => {
            // Validasi: Alamat wajib diisi jika memilih Transfer atau COD
            if ((paymentMethod.value === 'Transfer' || paymentMethod.value === 'COD') && customerAddress.value.trim() === "") {
                alert("Mohon isi alamat lengkap Anda untuk pengiriman!");
                customerAddress.focus();
                return;
            }

            const nomorWhatsAppAdmin = "6281228842642"; // GANTI DENGAN NOMOR WA KAMU
            const totalBayar = currentPrice * currentQty;
            
            let pesanWA = `Halo Kopi Senja, saya ingin memesan:\n\n` +
                          `* Produk: ${selectedProductName}\n` +
                          `* Jumlah: ${currentQty}x\n` +
                          `* Metode: ${paymentMethod.value}\n` +
                          `* Total Harga: Rp ${totalBayar.toLocaleString('id-ID')}\n`;

            // Teks alamat hanya ditambahkan jika pelanggan memilih opsi kirim rumah
            if (paymentMethod.value !== 'Ambil di Kedai' && customerAddress.value.trim() !== "") {
                pesanWA += `* Alamat Pengiriman: ${customerAddress.value}\n`;
            }
            
            pesanWA += `\nMohon segera diproses ya, terima kasih!`;
            
            window.open(`https://wa.me/${nomorWhatsAppAdmin}?text=${encodeURIComponent(pesanWA)}`, '_blank');
            if (orderModal) orderModal.style.display = 'none';
        });
    }
});

// ==========================================================
// PERBAIKAN: KODE FITUR FILTER KATEGORI (PASTI BISA DIKLIK)
// ==========================================================
const categoryButtons = document.querySelectorAll('.btn-category');

if (categoryButtons.length > 0) {
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filterValue = button.getAttribute('data-filter');
            // Mengambil ulang data produk langsung di dalam fungsi agar terbaca sempurna
            const semuaProduk = document.querySelectorAll('.product-item');

            // 1. Ubah desain tombol aktif (Highlight)
            categoryButtons.forEach(btn => {
                btn.classList.remove('bg-amber-500', 'text-stone-900', 'font-bold', 'active');
                btn.classList.add('bg-stone-800', 'text-stone-300', 'font-semibold', 'border', 'border-stone-700');
            });
            
            button.classList.remove('bg-stone-800', 'text-stone-300', 'font-semibold', 'border', 'border-stone-700');
            button.classList.add('bg-amber-500', 'text-stone-900', 'font-bold', 'active');

            // 2. Logika Menyembunyikan / Menampilkan Produk
            if (semuaProduk.length > 0) {
                semuaProduk.forEach(item => {
                    const itemCategory = item.getAttribute('data-category') || '';

                    if (filterValue === 'all' || itemCategory === filterValue) {
                        item.style.setProperty('display', 'flex', 'important'); // Paksa tampil
                    } else {
                        item.style.setProperty('display', 'none', 'important'); // Paksa sembunyi
                    }
                });
            }
        });
    });
}

