
/* =========================================
   LIHZA - LIBRARY MANAGEMENT SYSTEM
========================================= */


/* =========================================
   1. DATA DAN LOCAL STORAGE
========================================= */

// Mengambil data buku dari LocalStorage
let books = JSON.parse(
    localStorage.getItem("lihzaBooks")
) || [
    {
        id: 1,
        title: "Dasar-Dasar Pemrograman",
        category: "Teknologi",
        totalStock: 5,
        stock: 5
    },
    {
        id: 2,
        title: "Matematika Diskrit",
        category: "Pendidikan",
        totalStock: 4,
        stock: 4
    },
    {
        id: 3,
        title: "Algoritma dan Struktur Data",
        category: "Teknologi",
        totalStock: 3,
        stock: 3
    },
    {
        id: 4,
        title: "Pengantar Ilmu Komputer",
        category: "Pendidikan",
        totalStock: 6,
        stock: 6
    },
    {
        id: 5,
        title: "Basis Data",
        category: "Teknologi",
        totalStock: 2,
        stock: 2
    }
];

// Mengambil riwayat transaksi
let transactions = JSON.parse(
    localStorage.getItem("lihzaTransactions")
) || [];


/* =========================================
   2. MENGAMBIL ELEMEN HTML
========================================= */

const totalBooks = document.getElementById("totalBooks");
const availableBooks = document.getElementById("availableBooks");
const borrowedBooks = document.getElementById("borrowedBooks");
const totalTransactions = document.getElementById("totalTransactions");

const bookTable = document.getElementById("bookTable");
const transactionTable = document.getElementById("transactionTable");

const borrowForm = document.getElementById("borrowForm");
const memberName = document.getElementById("memberName");
const bookSelect = document.getElementById("bookSelect");

const registered = document.getElementById("registered");
const active = document.getElementById("active");
const noOverdue = document.getElementById("noOverdue");

const bookAvailability = document.getElementById("bookAvailability");
const resultMessage = document.getElementById("resultMessage");


/* =========================================
   3. MENYIMPAN DATA
========================================= */

function saveData() {

    localStorage.setItem(
        "lihzaBooks",
        JSON.stringify(books)
    );

    localStorage.setItem(
        "lihzaTransactions",
        JSON.stringify(transactions)
    );
}


/* =========================================
   4. DASHBOARD STATISTIK
========================================= */

function renderDashboard() {

    // Menghitung total koleksi buku
    const total = books.reduce(
        (sum, book) => sum + book.totalStock,
        0
    );

    // Menghitung stok yang tersedia
    const available = books.reduce(
        (sum, book) => sum + book.stock,
        0
    );

    // Menghitung buku yang sedang dipinjam
    const borrowed = total - available;

    // Menampilkan statistik
    totalBooks.textContent = total;
    availableBooks.textContent = available;
    borrowedBooks.textContent = borrowed;
    totalTransactions.textContent = transactions.length;
}


/* =========================================
   5. MENAMPILKAN DATA BUKU
========================================= */

function renderBooks() {

    bookTable.replaceChildren();

    books.forEach((book, index) => {

        const row = document.createElement("tr");

        // Menentukan status buku
        const status = book.stock > 0
            ? "Tersedia"
            : "Habis";

        const statusClass = book.stock > 0
            ? "status-available"
            : "status-empty";

        // Membuat kolom data buku
        const values = [
            index + 1,
            book.title,
            book.category,
            `${book.stock} / ${book.totalStock}`
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        // Membuat kolom status
        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status-badge ${statusClass}`;
        badge.textContent = status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        bookTable.appendChild(row);
    });
}


/* =========================================
   6. PILIHAN BUKU PEMINJAMAN
========================================= */

function renderBookOptions() {

    const previousValue = bookSelect.value;

    bookSelect.replaceChildren();

    // Membuat pilihan default
    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "-- Pilih Buku --";

    bookSelect.appendChild(defaultOption);

    // Memasukkan seluruh data buku
    books.forEach(book => {

        const option = document.createElement("option");

        option.value = book.id;

        option.textContent =
            `${book.title} (Stok: ${book.stock})`;

        bookSelect.appendChild(option);
    });

    // Mempertahankan pilihan sebelumnya
    if (
        books.some(book => book.id === Number(previousValue))
    ) {
        bookSelect.value = previousValue;
    }

    updateBookAvailability();
}


/* =========================================
   7. VALIDASI KETERSEDIAAN BUKU (R)
========================================= */

function updateBookAvailability() {

    const selectedBook = books.find(
        book => book.id === Number(bookSelect.value)
    );

    // Jika belum memilih buku
    if (!selectedBook) {

        bookAvailability.textContent =
            "Buku tersedia (R): Pilih buku";

        bookAvailability.className = "";

        return;
    }

    // Menentukan nilai Boolean R
    const R = selectedBook.stock > 0;

    if (R) {

        bookAvailability.textContent =
            "Buku tersedia (R): True (1)";

        bookAvailability.className = "ready";

    } else {

        bookAvailability.textContent =
            "Buku tersedia (R): False (0)";

        bookAvailability.className = "unavailable";
    }
}

// Memperbarui kondisi R ketika buku dipilih
bookSelect.addEventListener(
    "change",
    updateBookAvailability
);


/* =========================================
   8. IMPLEMENTASI LOGIKA BOOLEAN
========================================= */

function validasiPeminjaman(data) {

    // Mendefinisikan empat proposisi Boolean
    const P = data.anggotaTerdaftar;
    const Q = data.anggotaAktif;
    const R = data.bukuTersedia;
    const S = data.tidakTerlambat;

    // Menggunakan operator AND
    const K = P && Q && R && S;

    // Menampung alasan penolakan
    const alasan = [];

    if (!P) {
        alasan.push("Anggota belum terdaftar.");
    }

    if (!Q) {
        alasan.push("Anggota tidak aktif.");
    }

    if (!R) {
        alasan.push("Stok buku tidak tersedia.");
    }

    if (!S) {
        alasan.push("Anggota memiliki keterlambatan.");
    }

    // Mengembalikan hasil validasi
    return {
        berhasil: K,

        proposisi: {
            P: P,
            Q: Q,
            R: R,
            S: S
        },

        alasan: alasan
    };
}


/* =========================================
   9. MENAMPILKAN HASIL BOOLEAN
========================================= */

function showResult(result) {

    const { P, Q, R, S } = result.proposisi;

    // Mengubah Boolean menjadi 1 dan 0
    const nilai = value => value
        ? "1 (True)"
        : "0 (False)";

    const detail = `
        <strong>Hasil Pemeriksaan Boolean</strong><br><br>

        P = Anggota terdaftar: ${nilai(P)}<br>
        Q = Anggota aktif: ${nilai(Q)}<br>
        R = Buku tersedia: ${nilai(R)}<br>
        S = Tidak memiliki keterlambatan: ${nilai(S)}<br><br>

        <strong>K = P ∧ Q ∧ R ∧ S</strong><br>
    `;

    if (result.berhasil) {

        resultMessage.className = "result-success";

        resultMessage.innerHTML =
            detail +
            "<br><strong>Hasil: 1 (True)</strong>" +
            "<br>Peminjaman berhasil disetujui.";

    } else {

        resultMessage.className = "result-error";

        resultMessage.innerHTML =
            detail +
            "<br><strong>Hasil: 0 (False)</strong>" +
            "<br>Peminjaman ditolak." +
            "<br><br><strong>Alasan:</strong><br>" +
            result.alasan.join("<br>");
    }
}


/* =========================================
   10. PROSES PEMINJAMAN
========================================= */

borrowForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = memberName.value.trim();

    // Mencari buku yang dipilih
    const selectedBook = books.find(
        book => book.id === Number(bookSelect.value)
    );

    // Memeriksa kelengkapan data
    if (!name || !selectedBook) {

        alert(
            "Silakan isi nama dan pilih buku terlebih dahulu."
        );

        return;
    }

    // Menjalankan validasi Boolean
    const result = validasiPeminjaman({

        anggotaTerdaftar: registered.checked,

        anggotaAktif: active.checked,

        bukuTersedia: selectedBook.stock > 0,

        tidakTerlambat: noOverdue.checked

    });

    // Menampilkan hasil pemeriksaan
    showResult(result);

    // Menghentikan proses jika Boolean False
    if (!result.berhasil) {
        return;
    }

    // Mengurangi stok buku
    selectedBook.stock--;

    // Membuat data transaksi
    const transaction = {

        id: Date.now(),

        memberName: name,

        bookId: selectedBook.id,

        bookTitle: selectedBook.title,

        date: new Date().toLocaleDateString("id-ID"),

        status: "Dipinjam"

    };

    // Menambahkan transaksi
    transactions.push(transaction);

    // Menyimpan perubahan
    saveData();

    // Memperbarui tampilan
    updateDisplay();

    // Mengosongkan formulir
    borrowForm.reset();

    // Memperbarui indikator stok
    updateBookAvailability();

    alert("Peminjaman berhasil dilakukan!");
});


/* =========================================
   11. MENAMPILKAN RIWAYAT TRANSAKSI
========================================= */

function renderTransactions() {

    transactionTable.replaceChildren();

    // Jika belum ada transaksi
    if (transactions.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "Belum ada transaksi.";
        cell.style.textAlign = "center";

        row.appendChild(cell);
        transactionTable.appendChild(row);

        return;
    }

    // Menampilkan seluruh transaksi
    transactions.forEach((transaction, index) => {

        const row = document.createElement("tr");

        const values = [
            index + 1,
            transaction.memberName,
            transaction.bookTitle,
            transaction.date
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        // Kolom status
        const statusCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.className =
            transaction.status === "Dipinjam"
                ? "status-badge status-borrowed"
                : "status-badge status-available";

        badge.textContent = transaction.status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        // Kolom aksi
        const actionCell = document.createElement("td");

        if (transaction.status === "Dipinjam") {

            const returnButton =
                document.createElement("button");

            returnButton.textContent = "Kembalikan";

            returnButton.className = "btn-return";

            returnButton.dataset.id = transaction.id;

            actionCell.appendChild(returnButton);

        } else {

            actionCell.textContent = "-";
        }

        row.appendChild(actionCell);

        transactionTable.appendChild(row);
    });
}


/* =========================================
   12. PROSES PENGEMBALIAN BUKU
========================================= */

transactionTable.addEventListener("click", function(event) {

    const button = event.target.closest(".btn-return");

    if (!button) {
        return;
    }

    // Mengambil ID transaksi
    const transactionId = Number(button.dataset.id);

    // Mencari transaksi
    const transaction = transactions.find(
        item => item.id === transactionId
    );

    if (
        !transaction ||
        transaction.status !== "Dipinjam"
    ) {
        return;
    }

    // Mencari data buku
    const selectedBook = books.find(
        book => book.id === transaction.bookId
    );

    if (!selectedBook) {

        alert("Data buku tidak ditemukan.");

        return;
    }

    // Mengubah status transaksi
    transaction.status = "Dikembalikan";

    // Mengembalikan stok buku
    selectedBook.stock++;

    // Menyimpan perubahan
    saveData();

    // Memperbarui tampilan
    updateDisplay();

    alert("Buku berhasil dikembalikan!");
});


/* =========================================
   13. MEMPERBARUI SELURUH TAMPILAN
========================================= */

function updateDisplay() {

    renderDashboard();

    renderBooks();

    renderBookOptions();

    renderTransactions();
}


/* =========================================
   14. MENJALANKAN APLIKASI
========================================= */

// Menyimpan data awal
saveData();

// Menampilkan aplikasi
updateDisplay();
