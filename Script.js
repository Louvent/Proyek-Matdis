/* LIHZA - LIBRARY MANAGEMENT SYSTEM */


/*1. DATA DAN LOCAL STORAGE*/

const DEFAULT_BOOKS = [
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
    },
    {
        id: 6,
        title: "Logika Informatika",
        category: "Pendidikan",
        totalStock: 1,
        stock: 1
    }
];

let books = JSON.parse(
    localStorage.getItem("lihzaBooks")
) || structuredClone(DEFAULT_BOOKS);

let transactions = JSON.parse(
    localStorage.getItem("lihzaTransactions")
) || [];


/*2. MENGAMBIL ELEMEN HTML*/

const navLinks = document.querySelectorAll(".sidebar nav a");
const resetBtn = document.getElementById("resetBtn");

const totalBooks = document.getElementById("totalBooks");
const availableBooks = document.getElementById("availableBooks");
const borrowedBooks = document.getElementById("borrowedBooks");
const totalTransactions = document.getElementById("totalTransactions");

const bookTable = document.getElementById("bookTable");
const transactionTable = document.getElementById("transactionTable");

const borrowForm = document.getElementById("borrowForm");
const memberName = document.getElementById("memberName");
const bookSelect = document.getElementById("bookSelect");

const active = document.getElementById("active");
const noOverdue = document.getElementById("noOverdue");
const librarianPermit = document.getElementById("librarianPermit");

const nameAvailability = document.getElementById("nameAvailability");
const bookAvailability = document.getElementById("bookAvailability");
const resultMessage = document.getElementById("resultMessage");


/*3. MENYIMPAN & MERESET DATA*/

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

resetBtn.addEventListener("click", function() {
    if (!confirm("Reset semua stok buku dan riwayat transaksi ke kondisi awal?")) {
        return;
    }

    localStorage.removeItem("lihzaBooks");
    localStorage.removeItem("lihzaTransactions");

    books = structuredClone(DEFAULT_BOOKS);
    transactions = [];

    borrowForm.reset();
    resultMessage.className = "";
    resultMessage.innerHTML = "";

    updateDisplay();
    updateNameAvailability();
});


/*4. NAVIGASI SIDEBAR*/

navLinks.forEach(link => {
    link.addEventListener("click", function() {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});


/*5. DASHBOARD STATISTIK*/

function renderDashboard() {
    const total = books.reduce(
        (sum, book) => sum + book.totalStock,
        0
    );

    const available = books.reduce(
        (sum, book) => sum + book.stock,
        0
    );

    const borrowed = total - available;

    totalBooks.textContent = total;
    availableBooks.textContent = available;
    borrowedBooks.textContent = borrowed;
    totalTransactions.textContent = transactions.length;
}


/*6. MENAMPILKAN DATA BUKU*/

function renderBooks() {
    bookTable.replaceChildren();

    books.forEach((book, index) => {
        const row = document.createElement("tr");

        const status = book.stock > 0 ? "Tersedia" : "Habis";
        const statusClass = book.stock > 0 ? "status-available" : "status-empty";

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

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status-badge ${statusClass}`;
        badge.textContent = status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        bookTable.appendChild(row);
    });
}


/*7. PILIHAN BUKU PEMINJAMAN*/

function renderBookOptions() {
    const previousValue = bookSelect.value;
    bookSelect.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "-- Pilih Buku --";
    bookSelect.appendChild(defaultOption);

    books.forEach(book => {
        const option = document.createElement("option");
        option.value = book.id;
        option.textContent = `${book.title} (Stok: ${book.stock})`;
        bookSelect.appendChild(option);
    });

    if (books.some(book => book.id === Number(previousValue))) {
        bookSelect.value = previousValue;
    }

    updateBookAvailability();
}


/*8. VALIDASI OTOMATIS P (NAMA) & R (BUKU)*/

function updateNameAvailability() {
    const P = memberName.value.trim().length > 0;

    if (P) {
        nameAvailability.textContent = "Nama peminjam (P): True (1)";
        nameAvailability.className = "ready";
    } else {
        nameAvailability.textContent = "Nama peminjam (P): False (0)";
        nameAvailability.className = "unavailable";
    }
}

function updateBookAvailability() {
    const selectedBook = books.find(
        book => book.id === Number(bookSelect.value)
    );

    if (!selectedBook) {
        bookAvailability.textContent = "Buku tersedia (R): Pilih buku";
        bookAvailability.className = "";
        return;
    }

    const R = selectedBook.stock > 0;

    if (R) {
        bookAvailability.textContent = "Buku tersedia (R): True (1)";
        bookAvailability.className = "ready";
    } else {
        bookAvailability.textContent = "Buku tersedia (R): False (0)";
        bookAvailability.className = "unavailable";
    }
}

memberName.addEventListener("input", updateNameAvailability);
bookSelect.addEventListener("change", updateBookAvailability);


/* 9. IMPLEMENTASI LOGIKA BOOLEAN
      K = P ∧ R ∧ ((Q ∧ S) ∨ I)*/

function validasiPeminjaman(data) {
    const P = data.namaPeminjam;
    const Q = data.anggotaAktif;
    const R = data.bukuTersedia;
    const S = data.tidakTerlambat;
    const I = data.izinPustakawan;

    // Menggunakan operator AND (&&) dan OR (||)
    const K = P && R && ((Q && S) || I);

    const alasan = [];

    if (!P) {
        alasan.push("Nama peminjam belum diisi (P = 0).");
    }

    if (!R) {
        alasan.push("Stok buku tidak tersedia (R = 0).");
    }

    if (!((Q && S) || I)) {
        if (!Q) {
            alasan.push("Anggota tidak aktif (Q = 0) dan tanpa izin pustakawan (I = 0).");
        }
        if (!S) {
            alasan.push("Memiliki keterlambatan (S = 0) dan tanpa izin pustakawan (I = 0).");
        }
    }

    return {
        berhasil: K,
        proposisi: { P, Q, R, S, I },
        alasan: alasan
    };
}


/*10. MENAMPILKAN HASIL BOOLEAN*/

function showResult(result) {
    const { P, Q, R, S, I } = result.proposisi;

    const nilai = value => (value ? "1 (True)" : "0 (False)");

    const detail = `
        <strong>Hasil Pemeriksaan Boolean</strong><br><br>

        P = Nama peminjam diisi: ${nilai(P)}<br>
        Q = Anggota aktif: ${nilai(Q)}<br>
        R = Buku tersedia: ${nilai(R)}<br>
        S = Tidak memiliki keterlambatan: ${nilai(S)}<br>
        I = Izin pustakawan: ${nilai(I)}<br><br>

        <strong>K = P ∧ R ∧ ((Q ∧ S) ∨ I)</strong><br>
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


/*11. PROSES PEMINJAMAN*/

borrowForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = memberName.value.trim();

    const selectedBook = books.find(
        book => book.id === Number(bookSelect.value)
    );

    if (!name || !selectedBook) {
        memberName.focus();
        return;
    }

    // Mencegah peminjaman ganda buku yang sama jika masih dipinjam
    const sedangDipinjam = transactions.some(
        item =>
            item.memberName.toLowerCase() === name.toLowerCase() &&
            item.bookId === selectedBook.id &&
            item.status === "Dipinjam"
    );

    if (sedangDipinjam) {
        resultMessage.className = "result-error";
        resultMessage.innerHTML = `
            <strong>Peminjaman Ditolak</strong><br>
            Peminjam <strong>${name}</strong> masih meminjam buku <strong>"${selectedBook.title}"</strong> dan belum mengembalikannya.
        `;
        return;
    }

    // Menjalankan validasi Boolean
    const result = validasiPeminjaman({
        namaPeminjam: name.length > 0,
        anggotaAktif: active.checked,
        bukuTersedia: selectedBook.stock > 0,
        tidakTerlambat: noOverdue.checked,
        izinPustakawan: librarianPermit.checked
    });

    showResult(result);

    if (!result.berhasil) {
        return;
    }

    // Mengurangi stok buku
    selectedBook.stock--;

    // Membuat data transaksi dengan ID unik
    const transaction = {
        id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        memberName: name,
        bookId: selectedBook.id,
        bookTitle: selectedBook.title,
        date: new Date().toLocaleDateString("id-ID"),
        status: "Dipinjam"
    };

    transactions.push(transaction);

    saveData();
    updateDisplay();

    borrowForm.reset();
    updateNameAvailability();
    updateBookAvailability();
});


/*12. MENAMPILKAN RIWAYAT TRANSAKSI*/

function renderTransactions() {
    transactionTable.replaceChildren();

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

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className =
            transaction.status === "Dipinjam"
                ? "status-badge status-borrowed"
                : "status-badge status-available";

        badge.textContent = transaction.status;
        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        if (transaction.status === "Dipinjam") {
            const returnButton = document.createElement("button");
            returnButton.textContent = "Kembalikan";
            returnButton.className = "btn-return";
            returnButton.dataset.id = transaction.id;
            actionCell.appendChild(returnButton);
        } else {
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Hapus";
            deleteButton.className = "btn-delete";
            deleteButton.dataset.id = transaction.id;
            actionCell.appendChild(deleteButton);
        }

        row.appendChild(actionCell);
        transactionTable.appendChild(row);
    });
}


/*13. PROSES PENGEMBALIAN & HAPUS RIWAYAT*/

transactionTable.addEventListener("click", function(event) {
    // Aksi 1: Kembalikan Buku
    const returnButton = event.target.closest(".btn-return");
    if (returnButton) {
        const transactionId = returnButton.dataset.id;
        const transaction = transactions.find(item => item.id === transactionId);

        if (!transaction || transaction.status !== "Dipinjam") {
            return;
        }

        const selectedBook = books.find(book => book.id === transaction.bookId);
        if (selectedBook) {
            selectedBook.stock++;
        }

        transaction.status = "Dikembalikan";

        saveData();
        updateDisplay();
        return;
    }

    // Aksi 2: Hapus dari tampilan riwayat setelah dikembalikan
    const deleteButton = event.target.closest(".btn-delete");
    if (deleteButton) {
        const transactionId = deleteButton.dataset.id;
        transactions = transactions.filter(item => item.id !== transactionId);

        saveData();
        updateDisplay();
    }
});


/*14. MENJALANKAN APLIKASI*/

updateDisplay();
updateNameAvailability();

function updateDisplay() {
    renderDashboard();
    renderBooks();
    renderBookOptions();
    renderTransactions();
}