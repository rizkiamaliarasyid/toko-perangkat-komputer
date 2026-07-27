Feature: Status Pesanan
  Sebagai pengguna terdaftar
  Saya ingin dapat memantau dan memperbarui status pesanan saya
  Agar proses pembelian dapat dikelola dengan baik

  Background:
    Given sistem memiliki aturan transisi status:
      | dari      | ke        | valid |
      | DRAFT     | CONFIRMED | true  |
      | DRAFT     | CANCELLED | true  |
      | CONFIRMED | COMPLETED | true  |
      | CONFIRMED | CANCELLED | true  |
      | COMPLETED | CANCELLED | false |
      | CANCELLED | CONFIRMED | false |

  # ===================== SKENARIO POSITIF =====================
  Scenario: BDD-STATUS-01 - Pesanan baru memiliki status DRAFT
    Given pesanan baru telah dibuat
    Then status pesanan harus "DRAFT"

  Scenario: BDD-STATUS-02 - DRAFT berhasil diubah menjadi CONFIRMED
    Given pesanan dengan status "DRAFT"
    When admin mengubah status pesanan menjadi "CONFIRMED"
    Then hasil perubahan status harus berhasil
    And status pesanan harus "CONFIRMED"

  Scenario: BDD-STATUS-03 - CONFIRMED berhasil diubah menjadi COMPLETED
    Given pesanan dengan status "CONFIRMED"
    When admin mengubah status pesanan menjadi "COMPLETED"
    Then hasil perubahan status harus berhasil
    And status pesanan harus "COMPLETED"

  Scenario: BDD-STATUS-04 - DRAFT berhasil dibatalkan menjadi CANCELLED
    Given pesanan dengan status "DRAFT"
    When admin mengubah status pesanan menjadi "CANCELLED"
    Then hasil perubahan status harus berhasil
    And status pesanan harus "CANCELLED"

  Scenario: BDD-STATUS-05 - CONFIRMED berhasil dibatalkan menjadi CANCELLED
    Given pesanan dengan status "CONFIRMED"
    When admin mengubah status pesanan menjadi "CANCELLED"
    Then hasil perubahan status harus berhasil
    And status pesanan harus "CANCELLED"

  # ===================== SKENARIO NEGATIF =====================
  Scenario: BDD-STATUS-06 - COMPLETED tidak dapat diubah menjadi CANCELLED
    Given pesanan dengan status "COMPLETED"
    When admin mengubah status pesanan menjadi "CANCELLED"
    Then hasil perubahan status harus gagal
    And pesan error harus mengandung "COMPLETED"

  Scenario: BDD-STATUS-07 - CANCELLED tidak dapat diaktifkan kembali
    Given pesanan dengan status "CANCELLED"
    When admin mengubah status pesanan menjadi "CONFIRMED"
    Then hasil perubahan status harus gagal
    And pesan error harus mengandung "CANCELLED"

  Scenario: BDD-STATUS-08 - DRAFT tidak dapat langsung menjadi COMPLETED
    Given pesanan dengan status "DRAFT"
    When admin mengubah status pesanan menjadi "COMPLETED"
    Then hasil perubahan status harus gagal
    And pesan error harus mengandung "DRAFT"

  # ===================== SKENARIO BATAS =====================
  Scenario: BDD-STATUS-09 - Status yang sama tidak dapat diubah ke status yang sama
    Given pesanan dengan status "DRAFT"
    When admin mengubah status pesanan menjadi "DRAFT"
    Then hasil perubahan status harus gagal

  # ===================== SCENARIO OUTLINE - TRANSISI STATUS =====================
  Scenario Outline: BDD-STATUS-10 - Validasi semua kombinasi transisi status
    Given pesanan dengan status "<status_awal>"
    When admin mengubah status pesanan menjadi "<status_baru>"
    Then hasil perubahan status harus <hasil>

    Examples:
      | status_awal | status_baru | hasil    |
      | DRAFT       | CONFIRMED   | berhasil |
      | DRAFT       | CANCELLED   | berhasil |
      | CONFIRMED   | COMPLETED   | berhasil |
      | CONFIRMED   | CANCELLED   | berhasil |
      | COMPLETED   | CANCELLED   | gagal    |
      | CANCELLED   | CONFIRMED   | gagal    |
      | DRAFT       | COMPLETED   | gagal    |
      | CONFIRMED   | DRAFT       | gagal    |
