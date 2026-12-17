"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Box,
  Cable,
  Camera,
  Cpu,
  Grid3X3,
  Info,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Search,
  X,
} from "lucide-react";

type DeviceTab = "node" | "gateway";
type ViewPreset = "iso" | "top" | "front";
type RenderMode = "3d" | "studio";

const STUDIO_RENDERS: Record<DeviceTab, { label: string; src: string }[]> = {
  node: [
    { label: "Isometrik (3/4)", src: "/renders/preview_node_iso.png" },
    { label: "Close-up ESP32 & LoRa", src: "/renders/preview_node_closeup.png" },
    { label: "Tampak Atas (Full)", src: "/renders/preview_node_top.png" },
  ],
  gateway: [
    { label: "Isometrik (3/4)", src: "/renders/preview_gateway_iso.png" },
    { label: "Tampak Atas (Full)", src: "/renders/preview_gateway_top.png" },
  ],
};

interface PinRow {
  from: string;
  to: string;
  colorName: string;
  hex: string;
  type: "F-F" | "F-M";
  wireId?: string;
}

interface InspectInfo {
  id: string;
  kind: "component" | "wire";
  title: string;
  subtitle: string;
  accentHex: string;
  role: string;
  specs: { label: string; value: string }[];
  pins?: string[];
  note?: string;
  /** Prefixes matched against GLTF mesh names */
  prefixes: string[];
}

const NODE_PINS: PinRow[] = [
  { from: "LoRa NSS", to: "ESP32 D5", colorName: "Ungu", hex: "#7B2CBF", type: "F-F", wireId: "w_nss" },
  { from: "LoRa MOSI", to: "ESP32 D23", colorName: "Biru", hex: "#1D70B8", type: "F-F", wireId: "w_mosi" },
  { from: "LoRa MISO", to: "ESP32 D19", colorName: "Hijau", hex: "#2B9348", type: "F-F", wireId: "w_miso" },
  { from: "LoRa SCK", to: "ESP32 D18", colorName: "Kuning", hex: "#F4C430", type: "F-F", wireId: "w_sck" },
  { from: "LoRa RST", to: "ESP32 D14", colorName: "Putih", hex: "#E5E7EB", type: "F-F", wireId: "w_rst" },
  { from: "LoRa DIO0", to: "ESP32 D26", colorName: "Abu-abu", hex: "#7D8590", type: "F-F", wireId: "w_dio0" },
  { from: "LoRa 3.3V / GND", to: "Rail + / − MB-102", colorName: "Merah / Hitam", hex: "#D62828", type: "F-M", wireId: "w_lora_3v3" },
  { from: "ESP32 3V3 / GND", to: "Rail + / − MB-102", colorName: "Merah / Hitam", hex: "#1E1E1E", type: "F-M", wireId: "w_esp_3v3" },
  { from: "DHT22 OUT", to: "ESP32 D4 (36b)", colorName: "Oranye", hex: "#F77F00", type: "F-M", wireId: "w_dht_out" },
  { from: "DHT22 + / −", to: "Rail + / − (35/37)", colorName: "Merah / Hitam", hex: "#D62828", type: "F-M", wireId: "w_dht_vcc" },
  { from: "BH1750 SCL", to: "ESP32 D22", colorName: "Cokelat", hex: "#8D5524", type: "F-F", wireId: "w_bh_scl" },
  { from: "BH1750 SDA", to: "ESP32 D21", colorName: "Biru", hex: "#1D70B8", type: "F-F", wireId: "w_bh_sda" },
  { from: "BH1750 VCC / GND", to: "Rail + / − MB-102", colorName: "Merah / Hitam", hex: "#D62828", type: "F-M", wireId: "w_bh_vcc" },
  { from: "Soil FC-28 VCC", to: "ESP32 D27", colorName: "Merah", hex: "#D62828", type: "F-F", wireId: "w_soil_vcc" },
  { from: "Soil FC-28 AO", to: "ESP32 D34", colorName: "Abu-abu", hex: "#7D8590", type: "F-F", wireId: "w_soil_ao" },
  { from: "Soil FC-28 GND", to: "Rail − MB-102", colorName: "Hitam", hex: "#1E1E1E", type: "F-M", wireId: "w_soil_gnd" },
  { from: "Cap 100µF + / −", to: "Rail + / − (baris 3–4)", colorName: "Elko Biru", hex: "#1557B0", type: "F-M", wireId: "cap" },
];

const GATEWAY_PINS: PinRow[] = [
  { from: "LoRa 3.3V", to: "ESP32 3V3", colorName: "Merah", hex: "#D62828", type: "F-F", wireId: "gw_3v3" },
  { from: "LoRa GND", to: "ESP32 GND", colorName: "Hitam", hex: "#1E1E1E", type: "F-F", wireId: "gw_gnd" },
  { from: "LoRa NSS", to: "ESP32 D5", colorName: "Ungu", hex: "#7B2CBF", type: "F-F", wireId: "gw_nss" },
  { from: "LoRa MOSI", to: "ESP32 D23", colorName: "Biru", hex: "#1D70B8", type: "F-F", wireId: "gw_mosi" },
  { from: "LoRa MISO", to: "ESP32 D19", colorName: "Hijau", hex: "#2B9348", type: "F-F", wireId: "gw_miso" },
  { from: "LoRa SCK", to: "ESP32 D18", colorName: "Kuning", hex: "#F4C430", type: "F-F", wireId: "gw_sck" },
  { from: "LoRa RST", to: "ESP32 D14", colorName: "Putih", hex: "#E5E7EB", type: "F-F", wireId: "gw_rst" },
  { from: "LoRa DIO0", to: "ESP32 D26", colorName: "Abu-abu", hex: "#7D8590", type: "F-F", wireId: "gw_dio0" },
];

function getCatalog(tab: DeviceTab): InspectInfo[] {
  const isNode = tab === "node";
  const components: InspectInfo[] = [
    {
      id: "esp32",
      kind: "component",
      title: "ESP32 DevKit V1 (30-Pin)",
      subtitle: isNode ? "Mikrokontroler Utama Node Sensor" : "Mikrokontroler Utama Gateway",
      accentHex: "#0f172a",
      role: isNode
        ? "Otak pengendali di dalam greenhouse: membaca 3 sensor (DHT22, BH1750, FC-28), mengemas data menjadi payload CSV (ID, SEQ, suhu, RH, tanah, lux), lalu mengirimkannya via LoRa Ra-02 setiap 10 detik."
        : "Penerima (receiver) di titik yang memiliki akses internet: menerima paket LoRa dari Node Sensor, mencatat RSSI, SNR, serta melacak nomor urut paket (SEQ), lalu mengirim data JSON ke Supabase melalui Wi-Fi HTTPS.",
      specs: [
        { label: "Chip", value: "ESP-WROOM-32 Dual-Core 240 MHz" },
        { label: "Tegangan", value: "5V USB-C (logika 3.3V)" },
        { label: "ADC", value: "12-bit (0–4095)" },
        { label: "Firmware", value: isNode ? "node_sensor.ino" : "gateway.ino" },
      ],
      pins: isNode
        ? ["SPI LoRa: D5, D14, D18, D19, D23, D26", "I2C BH1750: D21 (SDA), D22 (SCL)", "DHT22: D4", "Soil FC-28: D27 (VCC), D34 (AO)"]
        : ["SPI LoRa: D5, D14, D18, D19, D23, D26", "Daya LoRa: 3V3 & GND", "Wi-Fi bawaan → Supabase REST API"],
      prefixes: ["ESP32_"],
    },
    {
      id: "lora",
      kind: "component",
      title: "LoRa Ra-02 (SX1278)",
      subtitle: "Transceiver RF 433 MHz + Antena Koil",
      accentHex: "#144FA8",
      role: "Menjadi jembatan komunikasi nirkabel jarak jauh (point-to-point) antara greenhouse di area blank spot (tanpa Wi-Fi/seluler) dan Gateway tanpa bergantung pada koneksi internet lokal.",
      specs: [
        { label: "Frekuensi", value: "433 MHz (ISM Band)" },
        { label: "Modulasi", value: "SF7 · BW 125 kHz · CR 4/5" },
        { label: "Sync Word / TX", value: "0xF3 · +17 dBm" },
        { label: "Tegangan", value: "3.3V (WAJIB, bukan 5V)" },
      ],
      note: "Antena koil tembaga 433 MHz wajib terpasang sebelum modul menyala agar penguat daya (PA) SX1278 tidak rusak.",
      prefixes: ["LoRa_"],
    },
    {
      id: "dht22",
      kind: "component",
      title: "Sensor DHT22 (AM2302)",
      subtitle: "Suhu & Kelembapan Udara (3-Pin)",
      accentHex: "#0284c7",
      role: "Mengukur suhu udara (°C) dan kelembapan relatif udara (%) di dalam Greenhouse PPBC secara berkala untuk memantau kondisi mikroklimat ideal tanaman cabai keriting.",
      specs: [
        { label: "Rentang Ideal", value: "24–30 °C · 60–80% RH" },
        { label: "Antarmuka", value: "Digital Single-Wire (GPIO4)" },
        { label: "Akurasi", value: "±0,5 °C · ±2% RH" },
        { label: "Posisi", value: "Breadboard baris 35–37" },
      ],
      prefixes: ["DHT22_"],
    },
    {
      id: "bh1750",
      kind: "component",
      title: "Sensor BH1750 (GY-302)",
      subtitle: "Intensitas Cahaya Digital (Lux)",
      accentHex: "#1d4ed8",
      role: "Mengukur intensitas cahaya (lux) yang masuk ke greenhouse untuk memastikan kecukupan pencahayaan bagi proses fotosintesis cabai keriting.",
      specs: [
        { label: "Rentang Ideal", value: "15.000–30.000 lux" },
        { label: "Protokol", value: "I2C (Alamat 0x23)" },
        { label: "Pin", value: "SDA → D21 · SCL → D22" },
        { label: "Resolusi", value: "1–65.535 lux" },
      ],
      prefixes: ["BH1750_"],
    },
    {
      id: "fc28",
      kind: "component",
      title: "Soil Moisture FC-28 + Probe",
      subtitle: "Sensor Kelembapan Tanah & LM393",
      accentHex: "#0f766e",
      role: "Mengukur kadar kelembapan tanah (%) pada media tanam cabai keriting. Daya VCC-nya dikendalikan lewat GPIO27 sehingga sensor hanya aktif 200 ms saat dibaca untuk mencegah korosi probe.",
      specs: [
        { label: "Rentang Ideal", value: "50–80%" },
        { label: "Kalibrasi ADC", value: "Kering 4095 · Basah 1889" },
        { label: "Pin", value: "VCC → D27 · AO → D34" },
        { label: "Catu Daya", value: "3.3V (Switched GPIO)" },
      ],
      prefixes: ["FC28_", "Probe_"],
    },
    {
      id: "cap",
      kind: "component",
      title: "Kapasitor Elektrolit 100µF 16V",
      subtitle: "Decoupling / Penstabil Daya 3.3V",
      accentHex: "#1557B0",
      role: "Menyimpan cadangan muatan listrik pada jalur 3.3V–GND agar tegangan ESP32 tidak drop (brownout) saat modul LoRa Ra-02 menarik arus puncak ketika memancarkan sinyal RF +17 dBm.",
      specs: [
        { label: "Kapasitansi", value: "100µF · 16V" },
        { label: "Posisi", value: "Rail + / − MB-102 (baris 3–4)" },
        { label: "Polaritas", value: "Strip silver = kutub negatif (−)" },
      ],
      prefixes: ["Cap_100uF_"],
    },
    {
      id: "mb102",
      kind: "component",
      title: "Breadboard MB-102 (830 Titik)",
      subtitle: "Papan Distribusi Daya & Uji Rangkaian",
      accentHex: "#64748b",
      role: "Berfungsi sebagai jalur distribusi tegangan 3.3V (rail merah +) dan GND (rail biru −) ke seluruh sensor, serta dudukan DHT22 dan kapasitor 100µF. Modul besar diletakkan di luar agar lubang tidak tertutup PCB.",
      specs: [
        { label: "Jumlah Lubang", value: "830 tie-points (pitch 2,54 mm)" },
        { label: "Dimensi", value: "55 × 165 × 9,5 mm" },
        { label: "Isi Terpasang", value: "Cap 100µF (3–4), DHT22 (35–37)" },
      ],
      prefixes: ["BB_"],
    },
  ];

  const wireDefs: InspectInfo[] = [
    { id: "w_nss", kind: "wire", title: "Kabel Ungu · LoRa NSS → D5", subtitle: "F-F · Sinyal SPI Chip Select", accentHex: "#7B2CBF", role: "Memilih (mengaktifkan) modul LoRa Ra-02 saat ESP32 berkomunikasi melalui bus SPI.", specs: [{ label: "Dari", value: "LoRa NSS" }, { label: "Ke", value: "ESP32 GPIO5 (D5)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_LoRa_NSS_D5"] },
    { id: "w_mosi", kind: "wire", title: "Kabel Biru · LoRa MOSI → D23", subtitle: "F-F · SPI Master Out Slave In", accentHex: "#1D70B8", role: "Mengirim data dan perintah konfigurasi dari ESP32 menuju modul LoRa Ra-02.", specs: [{ label: "Dari", value: "LoRa MOSI" }, { label: "Ke", value: "ESP32 GPIO23 (D23)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_LoRa_MOSI_D23"] },
    { id: "w_miso", kind: "wire", title: "Kabel Hijau · LoRa MISO → D19", subtitle: "F-F · SPI Master In Slave Out", accentHex: "#2B9348", role: "Mengirim data status/balasan dari modul LoRa Ra-02 kembali ke ESP32.", specs: [{ label: "Dari", value: "LoRa MISO" }, { label: "Ke", value: "ESP32 GPIO19 (D19)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_LoRa_MISO_D19"] },
    { id: "w_sck", kind: "wire", title: "Kabel Kuning · LoRa SCK → D18", subtitle: "F-F · SPI Serial Clock", accentHex: "#F4C430", role: "Menyediakan sinyal detak (clock) sinkronisasi transfer data SPI antara ESP32 dan LoRa.", specs: [{ label: "Dari", value: "LoRa SCK" }, { label: "Ke", value: "ESP32 GPIO18 (D18)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_LoRa_SCK_D18"] },
    { id: "w_rst", kind: "wire", title: "Kabel Putih · LoRa RST → D14", subtitle: "F-F · Reset Hardware LoRa", accentHex: "#CBD5E1", role: "Mereset chip SX1278 saat inisialisasi awal agar modul selalu mulai dalam kondisi bersih.", specs: [{ label: "Dari", value: "LoRa RST" }, { label: "Ke", value: "ESP32 GPIO14 (D14)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_LoRa_RST_D14"] },
    { id: "w_dio0", kind: "wire", title: "Kabel Abu-abu · LoRa DIO0 → D26", subtitle: "F-F · Interrupt TX/RX Done", accentHex: "#7D8590", role: "Memberi sinyal interupsi ke ESP32 segera setelah paket LoRa selesai dikirim atau diterima.", specs: [{ label: "Dari", value: "LoRa DIO0" }, { label: "Ke", value: "ESP32 GPIO26 (D26)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_LoRa_DIO0_D26"] },
    { id: "w_dht_out", kind: "wire", title: "Kabel Oranye · DHT22 OUT → D4", subtitle: "F-M · Data Digital Suhu & RH", accentHex: "#F77F00", role: "Mengirim pembacaan digital suhu dan kelembapan udara dari DHT22 (lubang 36b) ke ESP32.", specs: [{ label: "Dari", value: "DHT22 OUT (36b)" }, { label: "Ke", value: "ESP32 GPIO4 (D4)" }, { label: "Jenis", value: "Female–Male" }], prefixes: ["W_ESP_D4_DHT", "W_DHT_OUT"] },
    { id: "w_bh_scl", kind: "wire", title: "Kabel Cokelat · BH1750 SCL → D22", subtitle: "F-F · I2C Clock", accentHex: "#8D5524", role: "Jalur sinyal clock I2C untuk komunikasi sensor cahaya BH1750.", specs: [{ label: "Dari", value: "BH1750 SCL" }, { label: "Ke", value: "ESP32 GPIO22 (D22)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_BH_SCL_D22"] },
    { id: "w_bh_sda", kind: "wire", title: "Kabel Biru · BH1750 SDA → D21", subtitle: "F-F · I2C Data", accentHex: "#1D70B8", role: "Jalur data dua arah I2C untuk membaca nilai intensitas cahaya (lux) dari BH1750.", specs: [{ label: "Dari", value: "BH1750 SDA" }, { label: "Ke", value: "ESP32 GPIO21 (D21)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_BH_SDA_D21"] },
    { id: "w_soil_vcc", kind: "wire", title: "Kabel Merah · FC-28 VCC → D27", subtitle: "F-F · Daya Switched Anti-Korosi", accentHex: "#D62828", role: "Menyuplai daya 3.3V ke sensor tanah hanya selama pembacaan (~200 ms) lalu dimatikan untuk menghemat daya dan memperlambat korosi elektroda.", specs: [{ label: "Dari", value: "FC-28 VCC" }, { label: "Ke", value: "ESP32 GPIO27 (D27)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_Soil_VCC_D27"] },
    { id: "w_soil_ao", kind: "wire", title: "Kabel Abu-abu · FC-28 AO → D34", subtitle: "F-F · Sinyal Analog ADC1", accentHex: "#7D8590", role: "Mengirim tegangan analog kelembapan tanah ke pin ADC1 (GPIO34, input-only) yang bebas konflik dengan Wi-Fi ESP32.", specs: [{ label: "Dari", value: "FC-28 AO" }, { label: "Ke", value: "ESP32 GPIO34 (D34)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["W_Soil_AO_D34"] },
    { id: "w_soil_gnd", kind: "wire", title: "Kabel Hitam · FC-28 GND → Rail −", subtitle: "F-M · Ground", accentHex: "#1E1E1E", role: "Menghubungkan referensi ground modul Soil Moisture FC-28 ke rail biru (−) breadboard.", specs: [{ label: "Dari", value: "FC-28 GND" }, { label: "Ke", value: "Rail − MB-102" }, { label: "Jenis", value: "Female–Male" }], prefixes: ["W_Soil_GND"] },
    { id: "w_lora_3v3", kind: "wire", title: "Kabel Merah · LoRa 3.3V → Rail +", subtitle: "F-M · Daya 3.3V", accentHex: "#D62828", role: "Menyuplai tegangan 3.3V teregulasi dari rail merah (+) breadboard ke modul LoRa Ra-02.", specs: [{ label: "Dari", value: "LoRa 3.3V" }, { label: "Ke", value: "Rail + MB-102" }, { label: "Jenis", value: "Female–Male" }], prefixes: ["W_LoRa_3V3"] },
    { id: "w_esp_3v3", kind: "wire", title: "Kabel Daya · ESP32 3V3/GND → Rail", subtitle: "F-M · Sumber Daya Rail MB-102", accentHex: "#D62828", role: "Menyuplai 3.3V dan GND dari regulator internal ESP32 (AMS1117-3.3) ke rail breadboard untuk seluruh sensor.", specs: [{ label: "Dari", value: "ESP32 3V3 / GND" }, { label: "Ke", value: "Rail + / − MB-102" }, { label: "Jenis", value: "Female–Male" }], prefixes: ["W_ESP_3V3", "W_ESP_GND", "W_LoRa_GND", "W_Rail_Top_"] },
    { id: "w_dht_vcc", kind: "wire", title: "Kabel Daya · DHT22 → Rail + / −", subtitle: "Jumper Breadboard", accentHex: "#D62828", role: "Menyuplai 3.3V (+) dan GND (−) dari rail breadboard langsung ke pin DHT22 baris 35 & 37.", specs: [{ label: "Dari", value: "DHT22 + / −" }, { label: "Ke", value: "Rail + / − (35/37)" }, { label: "Jenis", value: "Jumper" }], prefixes: ["W_DHT_VCC", "W_DHT_GND"] },
    { id: "w_bh_vcc", kind: "wire", title: "Kabel Daya · BH1750 → Rail + / −", subtitle: "F-M · Daya 3.3V & GND", accentHex: "#D62828", role: "Menyuplai tegangan kerja 3.3V dan ground ke modul sensor cahaya BH1750.", specs: [{ label: "Dari", value: "BH1750 VCC / GND" }, { label: "Ke", value: "Rail + / − MB-102" }, { label: "Jenis", value: "Female–Male" }], prefixes: ["W_BH_VCC", "W_BH_GND"] },
    // Gateway wires
    { id: "gw_3v3", kind: "wire", title: "Kabel Merah · LoRa 3.3V → 3V3", subtitle: "F-F · Daya 3.3V Gateway", accentHex: "#D62828", role: "Menyuplai tegangan 3.3V langsung dari ESP32 ke modul LoRa Ra-02 pada Gateway.", specs: [{ label: "Dari", value: "LoRa 3.3V" }, { label: "Ke", value: "ESP32 3V3" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_3V3"] },
    { id: "gw_gnd", kind: "wire", title: "Kabel Hitam · LoRa GND → GND", subtitle: "F-F · Ground Gateway", accentHex: "#1E1E1E", role: "Menghubungkan referensi ground bersama antara ESP32 dan LoRa Ra-02.", specs: [{ label: "Dari", value: "LoRa GND" }, { label: "Ke", value: "ESP32 GND" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_GND"] },
    { id: "gw_nss", kind: "wire", title: "Kabel Ungu · LoRa NSS → D5", subtitle: "F-F · SPI Chip Select", accentHex: "#7B2CBF", role: "Memilih modul LoRa Ra-02 pada bus SPI Gateway.", specs: [{ label: "Dari", value: "LoRa NSS" }, { label: "Ke", value: "ESP32 GPIO5 (D5)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_NSS_D5"] },
    { id: "gw_mosi", kind: "wire", title: "Kabel Biru · LoRa MOSI → D23", subtitle: "F-F · SPI MOSI", accentHex: "#1D70B8", role: "Mengirim perintah konfigurasi SPI dari ESP32 ke LoRa.", specs: [{ label: "Dari", value: "LoRa MOSI" }, { label: "Ke", value: "ESP32 GPIO23 (D23)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_MOSI_D23"] },
    { id: "gw_miso", kind: "wire", title: "Kabel Hijau · LoRa MISO → D19", subtitle: "F-F · SPI MISO", accentHex: "#2B9348", role: "Membaca paket data sensor yang masuk dari LoRa ke ESP32 Gateway.", specs: [{ label: "Dari", value: "LoRa MISO" }, { label: "Ke", value: "ESP32 GPIO19 (D19)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_MISO_D19"] },
    { id: "gw_sck", kind: "wire", title: "Kabel Kuning · LoRa SCK → D18", subtitle: "F-F · SPI Clock", accentHex: "#F4C430", role: "Sinyal clock sinkronisasi komunikasi SPI.", specs: [{ label: "Dari", value: "LoRa SCK" }, { label: "Ke", value: "ESP32 GPIO18 (D18)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_SCK_D18"] },
    { id: "gw_rst", kind: "wire", title: "Kabel Putih · LoRa RST → D14", subtitle: "F-F · Reset LoRa", accentHex: "#CBD5E1", role: "Reset hardware chip SX1278 saat Gateway dinyalakan.", specs: [{ label: "Dari", value: "LoRa RST" }, { label: "Ke", value: "ESP32 GPIO14 (D14)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_RST_D14"] },
    { id: "gw_dio0", kind: "wire", title: "Kabel Abu-abu · LoRa DIO0 → D26", subtitle: "F-F · Interrupt RX Done", accentHex: "#7D8590", role: "Memicu pembacaan paket segera setelah sinyal LoRa dari Node Sensor diterima Gateway.", specs: [{ label: "Dari", value: "LoRa DIO0" }, { label: "Ke", value: "ESP32 GPIO26 (D26)" }, { label: "Jenis", value: "Female–Female" }], prefixes: ["GW_DIO0_D26"] },
  ];

  return [...wireDefs, ...components];
}

function matchMeshToInfo(meshName: string, catalog: InspectInfo[]): InspectInfo | null {
  for (const item of catalog) {
    if (item.prefixes.some((p) => meshName.startsWith(p))) {
      return item;
    }
  }
  return null;
}

interface HoverState {
  title: string;
  subtitle: string;
  accentHex: string;
  x: number;
  y: number;
}

interface PieMenuState {
  item: InspectInfo;
  x: number;
  y: number;
  key: number;
}

export function HardwarePreview3D({ onClose }: { onClose?: () => void } = {}) {
  const [activeTab, setActiveTab] = useState<DeviceTab>("node");
  const [renderMode, setRenderMode] = useState<RenderMode>("3d");
  const [studioIdx, setStudioIdx] = useState(0);
  const [studioZoom, setStudioZoom] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hover, setHover] = useState<HoverState | null>(null);
  const [selected, setSelected] = useState<InspectInfo | null>(null);
  const [pieMenu, setPieMenu] = useState<PieMenuState | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<{ autoRotate: boolean } | null>(null);
  const setPresetRef = useRef<((preset: ViewPreset) => void) | null>(null);
  const focusItemRef = useRef<((itemId: string) => void) | null>(null);
  const setWireframeRef = useRef<((enabled: boolean) => void) | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    setWireframeRef.current?.(wireframe);
  }, [wireframe]);

  useEffect(() => {
    selectedIdRef.current = selected?.id ?? null;
  }, [selected]);

  // Esc closes pie menu & selection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPieMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    setLoading(true);
    setError(null);
    setHover(null);
    setSelected(null);
    setPieMenu(null);
    setWireframe(false);
    setStudioIdx(0);
    setStudioZoom(false);

    if (renderMode !== "3d") {
      setLoading(false);
      return;
    }

    const catalog = getCatalog(activeTab);

    async function initViewer() {
      try {
        const THREE = await import("three");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");

        if (disposed || !container) return;

        const width = container.clientWidth || 640;
        const height = container.clientHeight || 420;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color("#dde3ec");

        const camera = new THREE.PerspectiveCamera(36, width / height, 2.0, 2500);

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        scene.environmentIntensity = 1.1;

        const hemi = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.75);
        scene.add(hemi);
        const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.85);
        keyLight.position.set(-160, 260, 190);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(2048, 2048);
        keyLight.shadow.camera.near = 20;
        keyLight.shadow.camera.far = 900;
        const d = 160;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0004;
        keyLight.shadow.normalBias = 0.25;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
        fillLight.position.set(190, 150, 120);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 0.85);
        rimLight.position.set(40, 200, -220);
        scene.add(rimLight);

        // Matte studio shadow-catcher floor + subtle grid
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(800, 800),
          new THREE.ShadowMaterial({ opacity: 0.24 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.05;
        floor.receiveShadow = true;
        scene.add(floor);

        const grid = new THREE.GridHelper(320, 32, 0xc3cddb, 0xd0d8e4);
        grid.position.y = -0.15;
        scene.add(grid);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.autoRotate = autoRotate;
        controls.autoRotateSpeed = 1.1;
        controls.maxPolarAngle = Math.PI / 2 - 0.02;
        controlsRef.current = controls;

        let modelRoot: InstanceType<typeof THREE.Object3D> | null = null;
        let modelCenter = new THREE.Vector3(0, 8, 0);
        let modelRadius = 110;

        // Smooth camera fly-to animation target
        let flyPos: InstanceType<typeof THREE.Vector3> | null = null;
        let flyLook: InstanceType<typeof THREE.Vector3> | null = null;
        controls.addEventListener("start", () => {
          flyPos = null;
          flyLook = null;
        });

        const applyPreset = (preset: ViewPreset, instant = false) => {
          const dist = modelRadius * 2.4;
          const targetLook = modelCenter.clone();
          let targetPos: InstanceType<typeof THREE.Vector3>;
          if (preset === "iso") {
            targetPos = new THREE.Vector3(
              modelCenter.x + dist * 0.25,
              modelCenter.y + dist * 0.68,
              modelCenter.z + dist * 0.85
            );
          } else if (preset === "top") {
            targetPos = new THREE.Vector3(modelCenter.x, modelCenter.y + dist * 1.18, modelCenter.z + 10);
          } else {
            targetPos = new THREE.Vector3(modelCenter.x, modelCenter.y + dist * 0.22, modelCenter.z + dist * 1.05);
          }
          if (instant) {
            camera.position.copy(targetPos);
            controls.target.copy(targetLook);
            controls.update();
          } else {
            flyPos = targetPos;
            flyLook = targetLook;
          }
        };
        setPresetRef.current = (p) => applyPreset(p, false);

        // Clone materials per mesh so we can highlight individual components/wires cleanly
        const meshInfos = new Map<string, { mesh: InstanceType<typeof THREE.Mesh>; info: InspectInfo; baseEmissive: InstanceType<typeof THREE.Color>; baseEmissiveInt: number }>();
        const allMeshes: InstanceType<typeof THREE.Mesh>[] = [];

        const focusItem = (itemId: string) => {
          if (!modelRoot) return;
          const box = new THREE.Box3();
          let count = 0;
          meshInfos.forEach(({ mesh, info }) => {
            if (info.id === itemId) {
              box.expandByObject(mesh);
              count++;
            }
          });
          if (count === 0) return;
          const sphere = new THREE.Sphere();
          box.getBoundingSphere(sphere);
          const r = Math.max(sphere.radius, 18);
          const dist = Math.min(r * 3.1, modelRadius * 1.9);
          flyLook = sphere.center.clone();
          flyPos = new THREE.Vector3(
            sphere.center.x + dist * 0.25,
            sphere.center.y + dist * 0.72,
            sphere.center.z + dist * 0.78
          );
          setAutoRotate(false);
        };
        focusItemRef.current = focusItem;

        setWireframeRef.current = (enabled: boolean) => {
          for (const mesh of allMeshes) {
            const mat = mesh.material as InstanceType<typeof THREE.MeshStandardMaterial>;
            if (mat && "wireframe" in mat) {
              mat.wireframe = enabled;
            }
          }
        };

        const loader = new GLTFLoader();
        const modelUrl = activeTab === "node" ? "/models/node-sensor.glb" : "/models/gateway.glb";
        loader.load(
          modelUrl,
          (gltf) => {
            if (disposed) return;
            const root = gltf.scene;
            const box = new THREE.Box3().setFromObject(root);
            const center = box.getCenter(new THREE.Vector3());
            root.position.set(-center.x, -box.min.y, -center.z);
            scene.add(root);
            modelRoot = root;

            const maxAniso = renderer.capabilities.getMaxAnisotropy();
            root.traverse((obj) => {
              if ((obj as InstanceType<typeof THREE.Mesh>).isMesh) {
                const mesh = obj as InstanceType<typeof THREE.Mesh>;
                const isDecal = /Silk|Shield_Top|TopSilk/i.test(mesh.name);
                mesh.castShadow = !isDecal;
                mesh.receiveShadow = true;
                allMeshes.push(mesh);
                const origMat = mesh.material as InstanceType<typeof THREE.MeshStandardMaterial>;
                if (origMat && origMat.clone) {
                  const cloned = origMat.clone();
                  if (cloned.map) {
                    cloned.map.anisotropy = maxAniso;
                    cloned.map.needsUpdate = true;
                  }
                  if (isDecal) {
                    cloned.polygonOffset = true;
                    cloned.polygonOffsetFactor = -2;
                    cloned.polygonOffsetUnits = -2;
                  }
                  mesh.material = cloned;
                  const info = matchMeshToInfo(mesh.name, catalog);
                  if (info) {
                    meshInfos.set(mesh.uuid, {
                      mesh,
                      info,
                      baseEmissive: cloned.emissive ? cloned.emissive.clone() : new THREE.Color(0x000000),
                      baseEmissiveInt: cloned.emissiveIntensity ?? 0,
                    });
                  }
                }
              }
            });

            const sphere = new THREE.Sphere();
            new THREE.Box3().setFromObject(root).getBoundingSphere(sphere);
            modelCenter = sphere.center.clone();
            modelRadius = Math.max(sphere.radius, 35);
            controls.minDistance = modelRadius * 0.3;
            controls.maxDistance = modelRadius * 6.0;
            applyPreset("iso", true);
            setLoading(false);
          },
          undefined,
          () => {
            if (disposed) return;
            setError("Gagal memuat model 3D. Pastikan file GLB tersedia.");
            setLoading(false);
          }
        );

        // Raycaster for hover tooltip & click Blender Z-pie menu
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let downX = 0;
        let downY = 0;

        const pickAt = (clientX: number, clientY: number) => {
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(allMeshes, false);
          for (const h of hits) {
            const entry = meshInfos.get(h.object.uuid);
            if (entry) {
              return { info: entry.info, localX: clientX - rect.left, localY: clientY - rect.top, rect };
            }
          }
          return null;
        };

        const onPointerMove = (e: PointerEvent) => {
          if (e.buttons !== 0) {
            setHover(null);
            return;
          }
          const hit = pickAt(e.clientX, e.clientY);
          if (hit) {
            renderer.domElement.style.cursor = "pointer";
            hoveredIdRef.current = hit.info.id;
            setHover({
              title: hit.info.title,
              subtitle: hit.info.subtitle,
              accentHex: hit.info.accentHex,
              x: hit.localX,
              y: hit.localY,
            });
          } else {
            renderer.domElement.style.cursor = "grab";
            hoveredIdRef.current = null;
            setHover(null);
          }
        };

        const onPointerLeave = () => {
          hoveredIdRef.current = null;
          setHover(null);
        };

        const onPointerDown = (e: PointerEvent) => {
          downX = e.clientX;
          downY = e.clientY;
        };

        const onPointerUp = (e: PointerEvent) => {
          if (e.button !== 0) return;
          const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
          if (dist > 6) return; // was dragging to orbit, not a click

          const hit = pickAt(e.clientX, e.clientY);
          if (hit) {
            // Clamp pie menu inside canvas bounds
            const px = Math.max(108, Math.min(hit.rect.width - 108, hit.localX));
            const py = Math.max(82, Math.min(hit.rect.height - 82, hit.localY));
            setSelected(hit.info);
            setPieMenu({ item: hit.info, x: px, y: py, key: Date.now() });
            setHover(null);
          } else {
            setPieMenu(null);
          }
        };

        const dom = renderer.domElement;
        dom.style.cursor = "grab";
        dom.addEventListener("pointermove", onPointerMove);
        dom.addEventListener("pointerleave", onPointerLeave);
        dom.addEventListener("pointerdown", onPointerDown);
        dom.addEventListener("pointerup", onPointerUp);

        const ro = new ResizeObserver(() => {
          if (!container || disposed) return;
          const w = container.clientWidth;
          const h = container.clientHeight;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        });
        ro.observe(container);

        const highlightCol = new THREE.Color("#10b981");
        const hoverCol = new THREE.Color("#38bdf8");

        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);

          // Smooth camera fly-to
          if (flyPos && flyLook) {
            camera.position.lerp(flyPos, 0.1);
            controls.target.lerp(flyLook, 0.1);
            if (camera.position.distanceTo(flyPos) < 0.8) {
              camera.position.copy(flyPos);
              controls.target.copy(flyLook);
              flyPos = null;
              flyLook = null;
            }
          }

          // Update subtle emissive highlight for selected / hovered parts
          const selId = selectedIdRef.current;
          const hovId = hoveredIdRef.current;
          meshInfos.forEach(({ mesh, info, baseEmissive, baseEmissiveInt }) => {
            const mat = mesh.material as InstanceType<typeof THREE.MeshStandardMaterial>;
            if (!mat || !mat.emissive) return;
            if (selId && info.id === selId) {
              mat.emissive.copy(highlightCol);
              mat.emissiveIntensity = 0.28;
            } else if (hovId && info.id === hovId) {
              mat.emissive.copy(hoverCol);
              mat.emissiveIntensity = 0.2;
            } else {
              mat.emissive.copy(baseEmissive);
              mat.emissiveIntensity = baseEmissiveInt;
            }
          });

          controls.update();
          renderer.render(scene, camera);
        };
        animate();

        cleanupFn = () => {
          dom.removeEventListener("pointermove", onPointerMove);
          dom.removeEventListener("pointerleave", onPointerLeave);
          dom.removeEventListener("pointerdown", onPointerDown);
          dom.removeEventListener("pointerup", onPointerUp);
          ro.disconnect();
          cancelAnimationFrame(rafId);
          controls.dispose();
          pmrem.dispose();
          envTex.dispose();
          renderer.dispose();
          controlsRef.current = null;
          setPresetRef.current = null;
          focusItemRef.current = null;
          setWireframeRef.current = null;
        };
      } catch {
        if (!disposed) {
          setError("Browser tidak mendukung WebGL 3D preview.");
          setLoading(false);
        }
      }
    }

    initViewer();
    return () => {
      disposed = true;
      if (cleanupFn) cleanupFn();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, renderMode]);

  const pins = activeTab === "node" ? NODE_PINS : GATEWAY_PINS;
  const catalog = getCatalog(activeTab);

  const handleSelectFromList = (wireId?: string) => {
    if (!wireId) return;
    const found = catalog.find((c) => c.id === wireId);
    if (found) {
      setSelected(found);
      setPieMenu(null);
      focusItemRef.current?.(found.id);
    }
  };

  return (
    <section
      id="preview-3d-alat"
      className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Box className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              Preview 3D Rangkaian Alat (Interaktif)
            </h2>
            <p className="text-xs text-slate-500">
              Arahkan kursor untuk lihat nama alat/kabel · <strong>Klik</strong> untuk menu radial &amp; detail fungsi · Scroll untuk zoom
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("node")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "node"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            Node Sensor (MB-102)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("gateway")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "gateway"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            Gateway (LoRa → Wi-Fi)
          </button>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Preview Alat 3D"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 3D Canvas OR Blender Cycles Studio Render */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:col-span-7 xl:col-span-8">
          {renderMode === "studio" ? (
            <div className="flex h-[360px] flex-col bg-[#c8d0dc] sm:h-[440px]">
              <div
                className={`relative flex-1 overflow-auto ${studioZoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                onClick={() => setStudioZoom((z) => !z)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={STUDIO_RENDERS[activeTab][studioIdx]?.src ?? STUDIO_RENDERS[activeTab][0].src}
                  alt={STUDIO_RENDERS[activeTab][studioIdx]?.label ?? "Render Studio"}
                  className={`transition-transform duration-300 ${
                    studioZoom ? "w-[185%] max-w-none" : "h-full w-full object-contain"
                  }`}
                />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-300/70 bg-white/95 px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {STUDIO_RENDERS[activeTab].map((r, idx) => (
                    <button
                      key={r.src}
                      type="button"
                      onClick={() => {
                        setStudioIdx(idx);
                        setStudioZoom(false);
                      }}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        studioIdx === idx
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <span className="hidden text-[10px] text-slate-500 sm:inline">
                  Klik gambar untuk {studioZoom ? "perkecil" : "perbesar"} · Render Cycles HD
                </span>
              </div>
            </div>
          ) : (
            <div ref={containerRef} className="h-[360px] w-full sm:h-[440px]" />
          )}

          {/* Top-left Mode Toggle: 3D Interaktif vs Render Studio HD */}
          <div className="absolute left-2.5 top-2.5 z-10 inline-flex rounded-lg border border-slate-200/80 bg-white/92 p-0.5 shadow-xs backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setRenderMode("3d")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                renderMode === "3d"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Box className="h-3 w-3" />
              3D Interaktif
            </button>
            <button
              type="button"
              onClick={() => {
                setPieMenu(null);
                setHover(null);
                setRenderMode("studio");
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                renderMode === "studio"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Camera className="h-3 w-3" />
              Render HD
            </button>
          </div>

          {/* Floating camera controls (only in 3D mode) */}
          {renderMode === "3d" && (
          <div className="absolute right-2.5 top-2.5 z-10 flex flex-wrap items-center gap-1 rounded-lg border border-slate-200/80 bg-white/90 p-1 shadow-xs backdrop-blur-xs">
            {(["iso", "top", "front"] as ViewPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setPresetRef.current?.(preset)}
                className="rounded-md px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                {preset === "iso" ? "Iso" : preset === "top" ? "Atas" : "Depan"}
              </button>
            ))}
            <span className="mx-0.5 h-3.5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={() => setWireframe((v) => !v)}
              title="Toggle Wireframe"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                wireframe
                  ? "bg-slate-800 text-white"
                  : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              <Grid3X3 className="h-3 w-3" />
              Wire
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              title="Putar otomatis"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                autoRotate
                  ? "bg-emerald-600 text-white"
                  : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              Putar
            </button>
            <button
              type="button"
              onClick={() => {
                setPieMenu(null);
                setSelected(null);
                setWireframe(false);
                setPresetRef.current?.("iso");
              }}
              title="Reset kamera"
              className="rounded-md p-1 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
          )}

          {/* Hover Tooltip */}
          {hover && !pieMenu && (
            <div
              className="pointer-events-none absolute z-20 flex items-center gap-2 rounded-lg border border-white/15 bg-slate-900/90 px-2.5 py-1.5 text-white shadow-lg backdrop-blur-sm"
              style={{
                left: Math.min(hover.x + 14, (containerRef.current?.clientWidth ?? 500) - 210),
                top: Math.max(hover.y - 44, 10),
              }}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                style={{ backgroundColor: hover.accentHex }}
              />
              <div className="leading-tight">
                <div className="text-[11px] font-semibold whitespace-nowrap">{hover.title}</div>
                <div className="text-[10px] text-slate-300 whitespace-nowrap">Klik untuk detail &amp; zoom</div>
              </div>
            </div>
          )}

          {/* Blender-style Z Radial Pie Menu */}
          {pieMenu && (
            <div
              key={pieMenu.key}
              className="pointer-events-none absolute inset-0 z-20"
            >
              {/* Expanding emerald ripple */}
              <div
                className="blender-pie-ripple absolute h-12 w-12 rounded-full border-2 border-emerald-400/80"
                style={{ left: pieMenu.x, top: pieMenu.y }}
              />
              {/* Center Blender reticle */}
              <div
                className="blender-pie-center absolute flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-slate-900/85 shadow-lg backdrop-blur-md"
                style={{ left: pieMenu.x, top: pieMenu.y }}
              >
                <span
                  className="h-3 w-3 rounded-full ring-2 ring-white/40"
                  style={{ backgroundColor: pieMenu.item.accentHex }}
                />
              </div>

              {/* TOP: Detail Info */}
              <button
                type="button"
                onClick={() => {
                  setSelected(pieMenu.item);
                  setPieMenu(null);
                }}
                style={{ left: pieMenu.x, top: pieMenu.y, ["--tx" as string]: "0px", ["--ty" as string]: "-52px", animationDelay: "0ms" }}
                className="blender-pie-item pointer-events-auto absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-400/50 bg-slate-900/92 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md transition-colors hover:bg-emerald-600"
              >
                <Info className="h-3.5 w-3.5 text-emerald-300" />
                Detail Info
              </button>

              {/* RIGHT: Zoom Fokus */}
              <button
                type="button"
                onClick={() => {
                  focusItemRef.current?.(pieMenu.item.id);
                  setPieMenu(null);
                }}
                style={{ left: pieMenu.x, top: pieMenu.y, ["--tx" as string]: "86px", ["--ty" as string]: "0px", animationDelay: "25ms" }}
                className="blender-pie-item pointer-events-auto absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-slate-900/92 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md transition-colors hover:bg-sky-600"
              >
                <Search className="h-3.5 w-3.5 text-sky-300" />
                Zoom Fokus
              </button>

              {/* BOTTOM: Wireframe / Solid */}
              <button
                type="button"
                onClick={() => {
                  setWireframe((v) => !v);
                  setPieMenu(null);
                }}
                style={{ left: pieMenu.x, top: pieMenu.y, ["--tx" as string]: "0px", ["--ty" as string]: "52px", animationDelay: "50ms" }}
                className="blender-pie-item pointer-events-auto absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-slate-900/92 px-3 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md transition-colors hover:bg-slate-700"
              >
                <Grid3X3 className="h-3.5 w-3.5 text-amber-300" />
                {wireframe ? "Mode Solid" : "Wireframe"}
              </button>

              {/* LEFT: Tutup */}
              <button
                type="button"
                onClick={() => setPieMenu(null)}
                style={{ left: pieMenu.x, top: pieMenu.y, ["--tx" as string]: "-74px", ["--ty" as string]: "0px", animationDelay: "75ms" }}
                className="blender-pie-item pointer-events-auto absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-slate-900/92 px-3 py-1.5 text-[11px] font-semibold text-slate-200 shadow-xl backdrop-blur-md transition-colors hover:bg-rose-600 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                Tutup
              </button>
            </div>
          )}

          <div className="pointer-events-none absolute bottom-2 left-2.5 rounded-md bg-white/85 px-2 py-0.5 text-[10px] font-medium text-slate-600 backdrop-blur-xs">
            {selected
              ? `Dipilih: ${selected.title}`
              : activeTab === "node"
                ? "ESP32 + LoRa Ra-02 + DHT22 + BH1750 + FC-28 + Cap 100µF + MB-102"
                : "ESP32 DevKit + LoRa Ra-02 (433 MHz) · Koneksi langsung F-F"}
          </div>

          {loading && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-100/80 text-xs font-medium text-slate-600">
              Memuat model 3D...
            </div>
          )}
          {error && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-100 p-4 text-center text-xs text-rose-600">
              {error}
            </div>
          )}
        </div>

        {/* Right Panel: Selected Detail Info Card OR Full Pin Mapping List */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/60 lg:col-span-5 xl:col-span-4">
          {selected ? (
            <div key={selected.id} className="detail-card-in flex h-full flex-col">
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-3 rounded-t-xl">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white shadow-xs"
                    style={{ backgroundColor: selected.accentHex }}
                  >
                    {selected.kind === "wire" ? <Cable className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                      {selected.kind === "wire" ? "Jalur Kabel" : "Komponen"}
                    </span>
                    <h3 className="mt-0.5 text-xs font-bold text-slate-900 sm:text-sm leading-snug">
                      {selected.title}
                    </h3>
                    <p className="text-[11px] text-slate-500">{selected.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setPieMenu(null);
                  }}
                  title="Kembali ke daftar pin"
                  className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs">
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Fungsi di Proyek Ini
                  </h4>
                  <p className="mt-1 leading-relaxed text-slate-700">{selected.role}</p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                  {selected.specs.map((sp) => (
                    <div key={sp.label} className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px]">
                      <span className="text-slate-500">{sp.label}</span>
                      <span className="font-semibold text-slate-800 text-right">{sp.value}</span>
                    </div>
                  ))}
                </div>

                {selected.pins && (
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Pin Terpakai
                    </h4>
                    <ul className="mt-1 space-y-1">
                      {selected.pins.map((p) => (
                        <li key={p} className="rounded bg-white px-2 py-1 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200/80">
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selected.note && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-900">
                    <strong>Catatan:</strong> {selected.note}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 rounded-b-xl">
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setPieMenu(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Semua Pin
                </button>
                <button
                  type="button"
                  onClick={() => focusItemRef.current?.(selected.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Search className="h-3 w-3" />
                  Zoom ke Alat
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 px-3 py-2.5">
                <h3 className="text-xs font-bold text-slate-800">
                  Daftar Koneksi Pin &amp; Warna Kabel ({pins.length} jalur)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Klik alat di 3D atau baris di bawah untuk melihat detail
                </p>
              </div>
              <div className="max-h-[365px] overflow-y-auto divide-y divide-slate-200/70 px-3">
                {pins.map((row) => (
                  <button
                    key={`${row.from}-${row.to}`}
                    type="button"
                    onClick={() => handleSelectFromList(row.wireId)}
                    className="flex w-full items-center justify-between gap-2 py-2 text-left text-[11px] transition hover:bg-emerald-50/60 rounded px-1 -mx-1"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-slate-400/60"
                        style={{ backgroundColor: row.hex }}
                        title={row.colorName}
                      />
                      <div className="min-w-0 truncate">
                        <span className="font-semibold text-slate-800">{row.from}</span>
                        <span className="mx-1 text-slate-400">→</span>
                        <span className="font-medium text-slate-700">{row.to}</span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200">
                      {row.colorName}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
