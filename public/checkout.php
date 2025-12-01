<?php
session_start();
include "db.php";

if (!isset($_SESSION['cart']) || empty($_SESSION['cart'])) {
    header("Location: index.php");
    exit;
}

$total = 0;
foreach ($_SESSION['cart'] as $item) {
    $total += $item['harga'] * $item['qty'];
}
?>
<!DOCTYPE html>
<html>
<head>
    <title>Pembayaran</title>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>

<h2>Halaman Pembayaran</h2>

<table border="1" width="60%">
    <tr>
        <th>Produk</th>
        <th>Qty</th>
        <th>Harga</th>
        <th>Subtotal</th>
    </tr>

    <?php foreach ($_SESSION['cart'] as $c): ?>
    <tr>
        <td><?= $c['nama']; ?></td>
        <td><?= $c['qty']; ?></td>
        <td>Rp <?= number_format($c['harga']); ?></td>
        <td>Rp <?= number_format($c['qty'] * $c['harga']); ?></td>
    </tr>
    <?php endforeach; ?>

</table>

<h3>Total: Rp <?= number_format($total); ?></h3>

<form action="print_nota.php" method="POST" target="_blank">
    <label>Uang Pembeli:</label>
    <input type="number" name="uang" required>

    <input type="hidden" name="total" value="<?= $total ?>">

    <br><br>
    <button type="submit">Cetak Nota</button>
</form>

</body>
</html>
