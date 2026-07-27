Feature: Keranjang Belanja
  Sebagai pengguna terdaftar
  Saya ingin dapat mengelola keranjang belanja
  Agar saya dapat memilih dan membeli produk perangkat komputer yang diinginkan

  Background:
    Given produk "Laptop ASUS ROG Strix G16" tersedia dengan harga 18500000 dan stok 10
    And produk "Mouse Gaming Logitech G502" tersedia dengan harga 950000 dan stok 5

  # ===================== SKENARIO POSITIF =====================
  Scenario: BDD-CART-01 - Berhasil menambahkan produk ke keranjang
    Given keranjang belanja kosong
    When pengguna menambahkan produk "Laptop ASUS ROG Strix G16" dengan jumlah 1
    Then keranjang harus berisi 1 item
    And total harga keranjang harus menjadi 18500000

  Scenario: BDD-CART-02 - Berhasil menambahkan beberapa produk ke keranjang
    Given keranjang belanja kosong
    When pengguna menambahkan produk "Laptop ASUS ROG Strix G16" dengan jumlah 1
    And pengguna menambahkan produk "Mouse Gaming Logitech G502" dengan jumlah 2
    Then keranjang harus berisi 2 item
    And total harga keranjang harus menjadi 20400000

  Scenario: BDD-CART-03 - Berhasil mengubah jumlah produk di keranjang
    Given keranjang berisi produk "Laptop ASUS ROG Strix G16" dengan jumlah 1
    When pengguna mengubah jumlah produk "Laptop ASUS ROG Strix G16" menjadi 3
    Then jumlah produk "Laptop ASUS ROG Strix G16" di keranjang harus menjadi 3
    And total harga keranjang harus menjadi 55500000

  # ===================== SKENARIO NEGATIF =====================
  Scenario: BDD-CART-04 - Gagal menambahkan produk melebihi batas maksimal 10 unit
    Given keranjang belanja kosong
    When pengguna mencoba menambahkan produk "Mouse Gaming Logitech G502" dengan jumlah 11
    Then operasi harus gagal
    And pesan kesalahan harus berisi "maksimal"

  Scenario: BDD-CART-05 - Gagal menambahkan produk dengan jumlah melebihi stok
    Given keranjang belanja kosong
    When pengguna mencoba menambahkan produk "Mouse Gaming Logitech G502" dengan jumlah 8
    Then operasi harus gagal
    And pesan kesalahan harus berisi "stok"

  Scenario: BDD-CART-06 - Gagal menambahkan produk dengan jumlah 0
    Given keranjang belanja kosong
    When pengguna mencoba menambahkan produk "Laptop ASUS ROG Strix G16" dengan jumlah 0
    Then operasi harus gagal
    And pesan kesalahan harus berisi "minimal"

  Scenario: BDD-CART-07 - Gagal menambahkan produk dengan jumlah negatif
    Given keranjang belanja kosong
    When pengguna mencoba menambahkan produk "Laptop ASUS ROG Strix G16" dengan jumlah -1
    Then operasi harus gagal

  # ===================== SKENARIO BATAS =====================
  Scenario: BDD-CART-08 - Batas maksimal 10 unit berhasil ditambahkan
    Given keranjang belanja kosong
    When pengguna menambahkan produk "Laptop ASUS ROG Strix G16" dengan jumlah 10
    Then keranjang harus berisi 1 item
    And total harga keranjang harus menjadi 185000000

  Scenario: BDD-CART-09 - Batas minimal 1 unit berhasil ditambahkan
    Given keranjang belanja kosong
    When pengguna menambahkan produk "Mouse Gaming Logitech G502" dengan jumlah 1
    Then keranjang harus berisi 1 item
    And total harga keranjang harus menjadi 950000

  # ===================== SCENARIO OUTLINE =====================
  Scenario Outline: BDD-CART-10 - Validasi berbagai jumlah pembelian
    Given keranjang belanja kosong
    When pengguna mencoba menambahkan produk "Laptop ASUS ROG Strix G16" dengan jumlah <jumlah>
    Then hasil validasi harus <hasil>

    Examples:
      | jumlah | hasil  |
      | 0      | gagal  |
      | -1     | gagal  |
      | 1      | sukses |
      | 5      | sukses |
      | 10     | sukses |
      | 11     | gagal  |
      | 20     | gagal  |
