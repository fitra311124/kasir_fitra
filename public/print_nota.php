<?php
session_start();
include "db.php";

$total = $_POST['total'];
$uang = $_POST['uang'];
$kembali = $uang - $total;
?>
<!DOCTYPE html>
<html>
<head>
    <title>Nota Pembayaran</title>
    <style>
        body { font-family: Arial; }
        .nota { width: 300px; }
    </style>
</head>
<body onload="window.print()">

<div class="nota">
    <h3>TOKO KASIR APP</h3>
    <small>Tanggal: <?= date("d-m-Y H:i"); ?></small>
    <hr>

    <?php foreach ($_SESSION['cart'] as $c): ?>
        <div>
            <?= $c['nama']; ?> (x<?= $c['qty']; ?>)<br>
            Rp <?= number_format($c['harga']); ?> 
            = <strong>Rp <?= number_format($c['qty'] * $c['harga']); ?></strong>
        </div>
    <?php endforeach; ?>

    <hr>
    <p>Total: <strong>Rp <?= number_format($total); ?></strong></p>
    <p>Uang: Rp <?= number_format($uang); ?></p>
    <p>Kembali: <strong>Rp <?= number_format($kembali); ?></strong></p>

    <hr>
    <p>Terima kasih telah berbelanja!</p>
</div>
<?php unset($_SESSION['cart']); ?>

</body>
</html>
