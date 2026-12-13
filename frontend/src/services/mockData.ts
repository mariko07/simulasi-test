import { 
  Category, 
  ExamPackage, 
  Question, 
  TopUpPlan, 
  UserProfile, 
  Article, 
  Order, 
  PointLedger, 
  LeadPartner, 
  SupportTicket 
} from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'asn',
    name: 'ASN dan Pemerintahan',
    slug: 'asn-dan-pemerintahan',
    tagline: 'CPNS SKD, PPPK Guru & Teknis, dan Sekolah Kedinasan',
    description: 'Simulasi berbasis Computer Assisted Test (CAT) standar BKN dengan sistem penilaian resmi TWK, TIU, dan TKP.',
    pastelBg: '#E5F5ED', // Mint pastel
    accentColor: '#0F9E9A',
    iconName: 'Building2',
    subcategories: ['CPNS SKD 2026', 'PPPK Guru', 'PPPK Teknis & Nakes', 'Sekolah Kedinasan (IPDN, STIS, STAN)'],
    activePackageCount: 4,
    available: true,
    imageFallbackKeyword: 'asn',
    imageUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'kampus',
    name: 'Masuk Kampus',
    slug: 'masuk-kampus',
    tagline: 'UTBK-SNBT, UM UGM, SIMAK UI, dan Ujian Mandiri PTN',
    description: 'Drill soal Tes Skolastik, Literasi Bahasa Indonesia & Inggris, serta Penalaran Matematika dengan IRT & standard score.',
    pastelBg: '#E1EFFB', // Biru pastel
    accentColor: '#2B6CB0',
    iconName: 'GraduationCap',
    subcategories: ['UTBK-SNBT 2026', 'UM UGM CBT', 'SIMAK UI', 'SMUP Unpad & Mandiri Lainnya'],
    activePackageCount: 3,
    available: true,
    imageFallbackKeyword: 'kampus',
    imageUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'beasiswa',
    name: 'Beasiswa',
    slug: 'beasiswa',
    tagline: 'LPDP, Beasiswa Pendidikan Indonesia, dan AAS',
    description: 'Latihan Tes Bakat Skolastik (TBS) LPDP untuk persiapan seleksi substantif beasiswa magister dan doktoral.',
    pastelBg: '#EEE5FA', // Lavender pastel
    accentColor: '#6B46C1',
    iconName: 'Award',
    subcategories: ['LPDP Tes Bakat Skolastik', 'BPI Kemendikbud', 'GKS & AAS Prep'],
    activePackageCount: 1,
    available: true,
    imageFallbackKeyword: 'beasiswa',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'kerja',
    name: 'Kerja dan Psikotes',
    slug: 'kerja-dan-psikotes',
    tagline: 'Rekrutmen Bersama BUMN, Perbankan, dan Swasta',
    description: 'Simulasi Tes Kemampuan Dasar (TKD), Tes Core Values AKHLAK, Pauli/Kraepelin, dan tes penalaran kerja modern.',
    pastelBg: '#FFE5D6', // Peach pastel
    accentColor: '#DD6B20',
    iconName: 'Briefcase',
    subcategories: ['RBB BUMN TKD & AKHLAK', 'Psikotes Bank BCA/Mandiri', 'Tes Penalaran Logika & Numerik'],
    activePackageCount: 2,
    available: true,
    imageFallbackKeyword: 'kerja',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'bahasa',
    name: 'Bahasa',
    slug: 'bahasa',
    tagline: 'TOEFL ITP, IELTS Academic, dan EPS-TOPIK',
    description: 'Simulasi Listening, Structure, dan Reading Comprehension untuk sertifikasi bahasa internasional.',
    pastelBg: '#FFF1C9', // Kuning pastel
    accentColor: '#B7791F',
    iconName: 'Languages',
    subcategories: ['TOEFL ITP Diagnostic', 'IELTS Reading & Listening', 'EPS-TOPIK Korea'],
    activePackageCount: 0,
    available: false, // Segera Hadir
    imageFallbackKeyword: 'bahasa',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'profesi',
    name: 'Profesi dan Sertifikasi',
    slug: 'profesi-dan-sertifikasi',
    tagline: 'PPG Guru, UKOM Keperawatan & Kebidanan, Akuntan',
    description: 'Uji kompetensi profesi nasional dengan soal kasus klinis, pedagogik, dan kode etik profesional.',
    pastelBg: '#FBE3EA', // Pink pastel
    accentColor: '#B83280',
    iconName: 'Stethoscope',
    subcategories: ['PPG Prajabatan & Daljab', 'UKOM D3/Ners Keperawatan', 'UKOM Kebidanan'],
    activePackageCount: 1,
    available: true,
    imageFallbackKeyword: 'profesi',
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=80'
  }
];

export const INITIAL_QUESTIONS: Question[] = [
  // --- CPNS FREE TRYOUT (10 SOAL) ---
  {
    id: 'q-cpns-1',
    categoryId: 'asn',
    section: 'TWK',
    subTopic: 'Pancasila & Pilar Negara',
    text: 'Sikap toleransi antarumat beragama dan penghormatan terhadap kemerdekaan memeluk agama sesuai keyakinan masing-masing merupakan cerminan pengamalan sila...',
    options: [
      { id: 'A', text: 'Ketuhanan Yang Maha Esa', isCorrect: true },
      { id: 'B', text: 'Kemanusiaan yang Adil dan Beradab', isCorrect: false },
      { id: 'C', text: 'Persatuan Indonesia', isCorrect: false },
      { id: 'D', text: 'Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan', isCorrect: false },
      { id: 'E', text: 'Keadilan Sosial bagi Seluruh Rakyat Indonesia', isCorrect: false },
    ],
    correctOptionId: 'A',
    explanation: 'Butir pengamalan Sila ke-1 "Ketuhanan Yang Maha Esa" mencakup saling menghormati dan bekerja sama antarumat beragama serta tidak memaksakan agama kepada orang lain.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-2',
    categoryId: 'asn',
    section: 'TWK',
    subTopic: 'UUD 1945 & Konstitusi',
    text: 'Berdasarkan Pasal 1 Ayat (2) UUD 1945 hasil amandemen, kedaulatan berada di tangan rakyat dan dilaksanakan menurut...',
    options: [
      { id: 'A', text: 'Ketetapan MPR semata', isCorrect: false },
      { id: 'B', text: 'Undang-Undang Dasar', isCorrect: true },
      { id: 'C', text: 'Musyawarah mufakat perwakilan rakyat', isCorrect: false },
      { id: 'D', text: 'Keputusan Presiden bersama Dewan Perwakilan Rakyat', isCorrect: false },
      { id: 'E', text: 'Peraturan perundang-undangan tertinggi', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Pasal 1 Ayat (2) UUD 1945 pasca amandemen berbunyi tegas: "Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar."',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-3',
    categoryId: 'asn',
    section: 'TWK',
    subTopic: 'Bela Negara & Integritas',
    text: 'Seorang ASN menolak tawaran hadiah cinderamata dari kontraktor pemenang lelang pengadaan barang, karena mengetahui hal tersebut dapat menimbulkan konflik kepentingan. Tindakan ASN ini merupakan wujud nilai bela negara dalam aspek...',
    options: [
      { id: 'A', text: 'Cinta tanah air secara material', isCorrect: false },
      { id: 'B', text: 'Sadar berbangsa dan bernegara dengan integritas moral', isCorrect: true },
      { id: 'C', text: 'Kemampuan awal bela negara secara fisik', isCorrect: false },
      { id: 'D', text: 'Rela berkorban demi popularitas unit kerja', isCorrect: false },
      { id: 'E', text: 'Menjaga persatuan komunitas birokrasi semata', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Menolak gratifikasi dan menghindari benturan kepentingan adalah implementasi kesadaran berbangsa dan bernegara, mengutamakan hukum dan etika publik di atas kepentingan pribadi.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-4',
    categoryId: 'asn',
    section: 'TIU',
    subTopic: 'Deret Angka & Pola',
    text: 'Tentukan suku berikutnya dari deret berikut: 3, 7, 15, 31, 63, ...',
    options: [
      { id: 'A', text: '124', isCorrect: false },
      { id: 'B', text: '127', isCorrect: true },
      { id: 'C', text: '131', isCorrect: false },
      { id: 'D', text: '135', isCorrect: false },
      { id: 'E', text: '142', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Pola deret adalah dikali 2 lalu ditambah 1: 3x2+1 = 7; 7x2+1 = 15; 15x2+1 = 31; 31x2+1 = 63; 63x2+1 = 127. Atau bedanya berlipat: +4, +8, +16, +32, +64.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-5',
    categoryId: 'asn',
    section: 'TIU',
    subTopic: 'Silogisme Logika',
    text: 'Semua peneliti di laboratorium X menguasai statistik komputasi. Sebagian peneliti di laboratorium X mempublikasikan jurnal internasional. Kesimpulan yang sah adalah...',
    options: [
      { id: 'A', text: 'Semua yang mempublikasikan jurnal internasional di lab X tidak menguasai statistik', isCorrect: false },
      { id: 'B', text: 'Sebagian peneliti di laboratorium X yang menguasai statistik mempublikasikan jurnal internasional', isCorrect: true },
      { id: 'C', text: 'Hanya peneliti yang mempublikasikan jurnal yang berada di laboratorium X', isCorrect: false },
      { id: 'D', text: 'Semua peneliti yang menguasai statistik pasti mempublikasikan jurnal di lab X', isCorrect: false },
      { id: 'E', text: 'Tidak ada peneliti di lab X yang menguasai keduanya', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Premis 1: Semua P adalah S. Premis 2: Sebagian P adalah J. Maka sebagian P yang adalah S (menguasai statistik) juga adalah J (mempublikasikan jurnal internasional).',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-6',
    categoryId: 'asn',
    section: 'TIU',
    subTopic: 'Aritmetika Sosial',
    text: 'Sebuah proyek pembangunan drainase ditargetkan selesai dalam 30 hari oleh 12 pekerja. Setelah bekerja 10 hari, pekerjaan terhenti selama 5 hari karena cuaca ekstrem. Agar proyek selesai tepat waktu, berapa tambahan pekerja yang dibutuhkan?',
    options: [
      { id: 'A', text: '2 pekerja', isCorrect: false },
      { id: 'B', text: '3 pekerja', isCorrect: false },
      { id: 'C', text: '4 pekerja', isCorrect: true },
      { id: 'D', text: '6 pekerja', isCorrect: false },
      { id: 'E', text: '8 pekerja', isCorrect: false },
    ],
    correctOptionId: 'C',
    explanation: 'Sisa beban kerja: 20 hari x 12 pekerja = 240 hari-orang. Sisa waktu: 30 - 10 - 5 = 15 hari. Jumlah pekerja yang dibutuhkan = 240 / 15 = 16 pekerja. Tambahan pekerja = 16 - 12 = 4 pekerja.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-7',
    categoryId: 'asn',
    section: 'TIU',
    subTopic: 'Analogi Kata',
    text: 'TERMOMETER : SUHU = BAROMETER : ...',
    options: [
      { id: 'A', text: 'Kelembaban', isCorrect: false },
      { id: 'B', text: 'Tekanan Udara', isCorrect: true },
      { id: 'C', text: 'Kecepatan Angin', isCorrect: false },
      { id: 'D', text: 'Tingkat Curah Hujan', isCorrect: false },
      { id: 'E', text: 'Kadar Oksigen', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Termometer adalah alat ukur suhu. Barometer adalah alat ukur tekanan udara atmosfer.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-8',
    categoryId: 'asn',
    section: 'TKP',
    subTopic: 'Pelayanan Publik & Adaptasi',
    text: 'Saat loket pelayanan publik hampir ditutup pukul 16.00, seorang warga lansia datang terengah-engah dari desa terpencil untuk mengurus surat keterangan mendesak demi bantuan kesehatan. Sikap Anda sebagai petugas loket adalah...',
    options: [
      { id: 'A', text: 'Menolak dengan tegas sesuai SOP jam kerja instansi dan menyuruh datang besok', isCorrect: false, weight: 1 },
      { id: 'B', text: 'Meminta satpam untuk menjelaskan bahwa sistem antrean otomatis sudah dimatikan', isCorrect: false, weight: 2 },
      { id: 'C', text: 'Menerima berkasnya dengan terpaksa sambil mengeluhkan beban kerja lembur', isCorrect: false, weight: 3 },
      { id: 'D', text: 'Menjelaskan batas jam layanan dengan santun dan membantu memeriksa kelengkapan berkas untuk diproses prioritas esok pagi', isCorrect: false, weight: 4 },
      { id: 'E', text: 'Menyambut ramah, mendengarkan keperluannya, dan bersedia memproses surat tersebut hingga selesai meski melewati jam pulang beberapa menit', isCorrect: true, weight: 5 },
    ],
    correctOptionId: 'E',
    explanation: 'Pada aspek Pelayanan Publik, skor tertinggi (5 poin) diraih bila ASN menunjukkan empati, fleksibilitas berorientasi solusi masyarakat, dan dedikasi menyelesaikan urgensi darurat warga.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-9',
    categoryId: 'asn',
    section: 'TKP',
    subTopic: 'Teknologi Informasi & Digitalisasi',
    text: 'Instansi Anda beralih dari pengarsipan manual berbasis map kertas ke sistem manajemen dokumen cloud digital. Sebagian rekan senior tampak kesulitan dan enggan menggunakannya. Langkah proaktif Anda adalah...',
    options: [
      { id: 'A', text: 'Fokus mengerjakan bagian sendiri agar tidak terbebani keterlambatan mereka', isCorrect: false, weight: 2 },
      { id: 'B', text: 'Menawarkan bantuan mendampingi mereka mempelajari fungsi dasar sistem dan membuat panduan ringkas satu lembar yang mudah dipahami', isCorrect: true, weight: 5 },
      { id: 'C', text: 'Melaporkan kepada pimpinan agar rekan senior tersebut dipindahtugaskan ke divisi non-komputer', isCorrect: false, weight: 1 },
      { id: 'D', text: 'Mengerjakan seluruh penginputan dokumen rekan senior tersebut secara sukarela setiap hari', isCorrect: false, weight: 3 },
      { id: 'E', text: 'Menunggu arahan resmi dari bagian IT jika nanti diadakan pelatihan khusus', isCorrect: false, weight: 4 },
    ],
    correctOptionId: 'B',
    explanation: 'Pada aspek Jejaring Kerja & Kemampuan Belajar Berkelanjutan, inisiatif membimbing rekan dan memfasilitasi adaptasi teknologi secara konstruktif memiliki bobot nilai tertinggi (5 poin).',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-cpns-10',
    categoryId: 'asn',
    section: 'TKP',
    subTopic: 'Profesionalisme & Integritas Tim',
    text: 'Anda dipercaya memimpin tim penyusunan laporan akuntabilitas tahunan. Dua hari menjelang tenggat waktu penyerahan, salah satu anggota tim kunci jatuh sakit dan belum menyelesaikan analisis data anggarannya. Yang Anda lakukan adalah...',
    options: [
      { id: 'A', text: 'Mengalihkan tanggung jawabnya ke anggota lain secara sepihak dan memarahinya karena kurang menjaga kesehatan', isCorrect: false, weight: 1 },
      { id: 'B', text: 'Meminta perpanjangan waktu pengumpulan laporan kepada pimpinan utama dengan alasan keadaan kahar', isCorrect: false, weight: 3 },
      { id: 'C', text: 'Segera mengambil alih data mentah yang ada, memetakan sisa pekerjaan, membagi tugas realistis bersama anggota lain, dan ikut lembur menuntaskannya', isCorrect: true, weight: 5 },
      { id: 'D', text: 'Menyerahkan draf laporan seadanya tanpa bagian yang belum selesai dengan catatan keterangan', isCorrect: false, weight: 2 },
      { id: 'E', text: 'Mendatangi rumah rekan yang sakit untuk memintanya tetap menyelesaikan lewat laptop di tempat tidur', isCorrect: false, weight: 4 },
    ],
    correctOptionId: 'C',
    explanation: 'Pemimpin yang adaptif dan profesional berani mengambil tanggung jawab krisis, mengatur redistribusi beban secara adil, dan terjun langsung memastikan akuntabilitas instansi terpenuhi tepat waktu.',
    pointsCorrect: 5,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },

  // --- UTBK SNBT FREE TRYOUT (10 SOAL) ---
  {
    id: 'q-utbk-1',
    categoryId: 'kampus',
    section: 'Penalaran Umum',
    subTopic: 'Penalaran Deduktif',
    text: 'Bila udara perkotaan bersih, maka jumlah penderita infeksi saluran pernapasan menurun. Saat ini, jumlah penderita infeksi saluran pernapasan tidak mengalami penurunan. Kesimpulan yang paling tepat adalah...',
    options: [
      { id: 'A', text: 'Udara perkotaan tidak bersih', isCorrect: true },
      { id: 'B', text: 'Udara perkotaan sangat bersih', isCorrect: false },
      { id: 'C', text: 'Semua warga perkotaan memakai masker', isCorrect: false },
      { id: 'D', text: 'Tingkat polusi perkotaan menurun drastis', isCorrect: false },
      { id: 'E', text: 'Tidak dapat ditarik kesimpulan apapun', isCorrect: false },
    ],
    correctOptionId: 'A',
    explanation: 'Modus Tollens: Jika P maka Q. Negasi Q (~Q) terjadi, maka kesimpulannya adalah negasi P (~P), yaitu udara perkotaan tidak bersih.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-2',
    categoryId: 'kampus',
    section: 'Pengetahuan Kuantitatif',
    subTopic: 'Aljabar & Persamaan Garis',
    text: 'Garis k memiliki persamaan 2x - 3y + 6 = 0. Garis m tegak lurus terhadap garis k dan melalui titik (4, 1). Persamaan garis m adalah...',
    options: [
      { id: 'A', text: '3x + 2y - 14 = 0', isCorrect: true },
      { id: 'B', text: '3x - 2y - 10 = 0', isCorrect: false },
      { id: 'C', text: '2x + 3y - 11 = 0', isCorrect: false },
      { id: 'D', text: '2x - 3y - 5 = 0', isCorrect: false },
      { id: 'E', text: '3x + 2y - 10 = 0', isCorrect: false },
    ],
    correctOptionId: 'A',
    explanation: 'Gradien garis k: mk = 2/3. Karena garis m tegak lurus k, maka mm = -1 / (2/3) = -3/2. Persamaan garis m melalui (4,1): y - 1 = -3/2 (x - 4) => 2y - 2 = -3x + 12 => 3x + 2y - 14 = 0.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-3',
    categoryId: 'kampus',
    section: 'Literasi Bahasa Indonesia',
    subTopic: 'Gagasan Pokok Paragraf',
    text: 'Tingginya ketergantungan pangan nasional pada komoditas impor tertentu mengancam kedaulatan ketahanan jangka panjang. Diversifikasi pangan lokal seperti sorgum, singkong, dan sagu bukan lagi sekadar alternatif darurat, melainkan pilar strategis yang wajib dikembangkan secara terintegrasi hulu-hilir oleh pemangku kebijakan. Gagasan pokok kutipan teks tersebut adalah...',
    options: [
      { id: 'A', text: 'Impor komoditas pangan adalah satu-satunya solusi darurat', isCorrect: false },
      { id: 'B', text: 'Pentingnya diversifikasi pangan lokal sebagai pilar strategis kedaulatan pangan', isCorrect: true },
      { id: 'C', text: 'Masyarakat menolak konsumsi sorgum dan singkong', isCorrect: false },
      { id: 'D', text: 'Kegagalan kebijakan pertanian di kawasan pedesaan', isCorrect: false },
      { id: 'E', text: 'Penetapan harga acuan impor bahan pokok oleh kementerian', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Inti bahasan paragraf berpusat pada urgensi diversifikasi pangan lokal terintegrasi untuk menjaga ketahanan nasional dari risiko ketergantungan impor.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-4',
    categoryId: 'kampus',
    section: 'Literasi Bahasa Inggris',
    subTopic: 'Reading Comprehension',
    text: 'According to the scientific article: "Renewable energy adoption has accelerated over the past decade, driven primarily by precipitous declines in the cost of photovoltaic solar modules and lithium-ion storage." The word "precipitous" in this context is closest in meaning to...',
    options: [
      { id: 'A', text: 'Gradual', isCorrect: false },
      { id: 'B', text: 'Sharp and rapid', isCorrect: true },
      { id: 'C', text: 'Uncertain', isCorrect: false },
      { id: 'D', text: 'Negligible', isCorrect: false },
      { id: 'E', text: 'Artificial', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'In economic and trend contexts, "precipitous decline" means an extremely steep, sharp, and rapid decrease.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-5',
    categoryId: 'kampus',
    section: 'Penalaran Matematika',
    subTopic: 'Peluang dan Kombinatorika',
    text: 'Dari sebuah kotak berisi 5 bola merah dan 3 bola putih, diambil 2 bola secara acak sekaligus. Peluang terambilnya sekurang-kurangnya satu bola putih adalah...',
    options: [
      { id: 'A', text: '10/28', isCorrect: false },
      { id: 'B', text: '15/28', isCorrect: false },
      { id: 'C', text: '18/28', isCorrect: true },
      { id: 'D', text: '21/28', isCorrect: false },
      { id: 'E', text: '25/28', isCorrect: false },
    ],
    correctOptionId: 'C',
    explanation: 'Total kombinasi mengambil 2 dari 8 bola: C(8,2) = 28. Peluang komplemen (kedua bola merah): C(5,2) = 10/28. Maka peluang sekurang-kurangnya satu putih = 1 - 10/28 = 18/28 (atau 9/14).',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-6',
    categoryId: 'kampus',
    section: 'Penalaran Umum',
    subTopic: 'Penalaran Induktif',
    text: 'Dalam lima tahun berturut-turut, penjualan mobil listrik di kota M naik masing-masing 15%, 22%, 35%, 48%, dan 65%. Bersamaan dengan itu, jumlah stasiun pengisian daya (SPKLU) bertambah tiga kali lipat. Kesimpulan induktif yang paling masuk akal adalah...',
    options: [
      { id: 'A', text: 'Mobil berbahan bakar bensin dilarang sepenuhnya di kota M', isCorrect: false },
      { id: 'B', text: 'Ketersediaan infrastruktur pengisian daya mendukung tren peningkatan adopsi kendaraan listrik', isCorrect: true },
      { id: 'C', text: 'Tahun depan penjualan mobil listrik dipastikan melambat hingga 0%', isCorrect: false },
      { id: 'D', text: 'Semua warga kota M telah memiliki mobil listrik pribadi', isCorrect: false },
      { id: 'E', text: 'Harga listrik di kota M lebih mahal dibandingkan kota lain', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Kesimpulan induktif mengaitkan dua pola positif yang saling menguatkan: ekspansi SPKLU memfasilitasi lonjakan adopsi kendaraan listrik.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-7',
    categoryId: 'kampus',
    section: 'Pengetahuan Kuantitatif',
    subTopic: 'Sistem Pertidaksamaan',
    text: 'Jika 3 < x < 7 dan 2 < y < 5, berapakah rentang nilai yang mungkin untuk ekspresi (2x - y)?',
    options: [
      { id: 'A', text: '1 < 2x - y < 12', isCorrect: true },
      { id: 'B', text: '4 < 2x - y < 9', isCorrect: false },
      { id: 'C', text: '6 < 2x - y < 14', isCorrect: false },
      { id: 'D', text: '2 < 2x - y < 10', isCorrect: false },
      { id: 'E', text: '3 < 2x - y < 15', isCorrect: false },
    ],
    correctOptionId: 'A',
    explanation: 'Dari 3 < x < 7 => 6 < 2x < 14. Dari 2 < y < 5 => -5 < -y < -2. Jumlahkan batas-batasnya: 6 + (-5) < 2x - y < 14 + (-2) => 1 < 2x - y < 12.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-8',
    categoryId: 'kampus',
    section: 'Literasi Bahasa Indonesia',
    subTopic: 'Ketepatan Ejaan & Tanda Baca (PUEBI)',
    text: 'Manakah penulisan kalimat yang memenuhi kaidah tata bahasa baku dan ejaan yang tepat?',
    options: [
      { id: 'A', text: 'Keluarga itu membeli: meja, kursi, dan lemari antik dipasar loak.', isCorrect: false },
      { id: 'B', text: 'Prof. Dr. Ir. Hendra Budiman, M.Sc. menyampaikan kuliah umum di auditorium universitas.', isCorrect: true },
      { id: 'C', text: 'Meskipun hari hujan tetapi mereka tetap berangkat ke sekolah.', isCorrect: false },
      { id: 'D', text: 'Kerjasama bilateral itu di tandatangani oleh kedua perdana menteri.', isCorrect: false },
      { id: 'E', text: 'Dimana kamu meletakan kunci ruangan laboratorium kemarin sore?', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Penulisan gelar akademis, tanda titik, tanda koma, dan huruf kapital pada opsi B tepat. Opsi A salah tanda titik dua sesudah predikat; opsi C menggunakan konjungsi ganda subordinatif-koordinatif; opsi D salah "kerjasama" (harus kerja sama) dan "di tandatangani" (harus ditandatangani); opsi E salah "dimana" (harus di mana) dan "meletakan" (harus meletakkan).',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-9',
    categoryId: 'kampus',
    section: 'Penalaran Matematika',
    subTopic: 'Fungsi & Grafik',
    text: 'Diberikan fungsi f(x) = x^2 - 4x + 7. Nilai minimum dari fungsi tersebut adalah...',
    options: [
      { id: 'A', text: '2', isCorrect: false },
      { id: 'B', text: '3', isCorrect: true },
      { id: 'C', text: '4', isCorrect: false },
      { id: 'D', text: '7', isCorrect: false },
      { id: 'E', text: '11', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Bentuk kuadrat sempurna: f(x) = (x - 2)^2 - 4 + 7 = (x - 2)^2 + 3. Karena (x - 2)^2 >= 0, nilai minimum tercapai saat x = 2, dengan nilai minimum = 3.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-utbk-10',
    categoryId: 'kampus',
    section: 'Penalaran Umum',
    subTopic: 'Silogisme Kategoris',
    text: 'Semua mahasiswa beasiswa berprestasi memiliki Indeks Prestasi Kumulatif (IPK) di atas 3.50. Beberapa aktivis organisasi kampus merupakan mahasiswa beasiswa berprestasi. Kesimpulan yang tepat adalah...',
    options: [
      { id: 'A', text: 'Semua aktivis organisasi kampus memiliki IPK di atas 3.50', isCorrect: false },
      { id: 'B', text: 'Beberapa aktivis organisasi kampus memiliki IPK di atas 3.50', isCorrect: true },
      { id: 'C', text: 'Tidak ada aktivis organisasi kampus yang ber-IPK tinggi', isCorrect: false },
      { id: 'D', text: 'Hanya mahasiswa bukan penerima beasiswa yang aktif di organisasi', isCorrect: false },
      { id: 'E', text: 'Semua mahasiswa dengan IPK di atas 3.50 adalah aktivis kampus', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Premis: Sebagian aktivis kampus adalah mahasiswa beasiswa berprestasi. Karena seluruh mahasiswa beasiswa berprestasi ber-IPK > 3.50, maka sebagian aktivis kampus tersebut memiliki IPK > 3.50.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },

  // --- PSIKOTES BUMN SOAL (10 SOAL) ---
  {
    id: 'q-kerja-1',
    categoryId: 'kerja',
    section: 'TKD & Logika',
    subTopic: 'Penalaran Abstrak & Relasi',
    text: 'SEKOLAH : KEPALA SEKOLAH = RUMAH SAKIT : ...',
    options: [
      { id: 'A', text: 'Dokter Spesialis', isCorrect: false },
      { id: 'B', text: 'Direktur Utama / Kepala Rumah Sakit', isCorrect: true },
      { id: 'C', text: 'Kepala Perawat', isCorrect: false },
      { id: 'D', text: 'Pasien Rawat Inap', isCorrect: false },
      { id: 'E', text: 'Apoteker', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Hubungan analogi institusi dan pimpinan tertingginya. Sekolah dipimpin oleh Kepala Sekolah, Rumah Sakit dipimpin oleh Direktur Rumah Sakit.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-2',
    categoryId: 'kerja',
    section: 'Core Values AKHLAK',
    subTopic: 'Amanah & Kompeten',
    text: 'Sebagai auditor internal BUMN, Anda menemukan adanya kelebihan klaim perjalanan dinas oleh seorang rekan kerja yang merupakan sahabat dekat Anda. Langkah yang paling mencerminkan nilai Amanah adalah...',
    options: [
      { id: 'A', text: 'Menghapus temuan tersebut secara diam-diam demi menjaga pertemanan', isCorrect: false },
      { id: 'B', text: 'Menyampaikan klarifikasi secara objektif dan tetap mencantumkan temuan sesuai bukti audit dalam laporan resmi', isCorrect: true },
      { id: 'C', text: 'Menyebarkan informasi temuan tersebut ke grup chat kantor tanpa verifikasi', isCorrect: false },
      { id: 'D', text: 'Mengganti uang kelebihan tersebut dengan uang pribadi Anda', isCorrect: false },
      { id: 'E', text: 'Menunda laporan audit hingga sahabat Anda pindah divisi', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Amanah bermakna memegang teguh kepercayaan, bertindak transparan, independen, dan mematuhi etika profesional tanpa kompromi konflik kepentingan.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-3',
    categoryId: 'kerja',
    section: 'Numerik Cepat',
    subTopic: 'Persentase & Margin',
    text: 'Sebuah produk dijual dengan harga Rp180.000 setelah didiskon 25%. Berapakah harga produk tersebut sebelum dikenakan diskon?',
    options: [
      { id: 'A', text: 'Rp220.000', isCorrect: false },
      { id: 'B', text: 'Rp240.000', isCorrect: true },
      { id: 'C', text: 'Rp250.000', isCorrect: false },
      { id: 'D', text: 'Rp260.000', isCorrect: false },
      { id: 'E', text: 'Rp275.000', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Harga jual = 75% dari harga asli. Harga asli = Rp180.000 / 0.75 = Rp240.000.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-4',
    categoryId: 'kerja',
    section: 'TKD & Logika',
    subTopic: 'Penalaran Analitik Urutan',
    text: 'Lima kandidat (A, B, C, D, E) antre wawancara kerja. B diwawancarai tepat sebelum C. A diwawancarai setelah D. E diwawancarai pertama. D diwawancarai tepat setelah C. Siapakah yang diwawancarai pada urutan terakhir?',
    options: [
      { id: 'A', text: 'A', isCorrect: true },
      { id: 'B', text: 'B', isCorrect: false },
      { id: 'C', text: 'C', isCorrect: false },
      { id: 'D', text: 'D', isCorrect: false },
      { id: 'E', text: 'E', isCorrect: false },
    ],
    correctOptionId: 'A',
    explanation: 'Urutan: E (ke-1), lalu B (ke-2) sebelum C (ke-3). D tepat setelah C (ke-4). A setelah D (ke-5). Maka kandidat di urutan terakhir adalah A.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-5',
    categoryId: 'kerja',
    section: 'Core Values AKHLAK',
    subTopic: 'Harmonis & Kolaboratif',
    text: 'Dalam proyek lintas divisi antara Divisi Pemasaran dan Operasional, terjadi silang pendapat mengenai jadwal peluncuran aplikasi. Selaku koordinator, pendekatan terbaik Anda adalah...',
    options: [
      { id: 'A', text: 'Memutuskan sendiri jadwal secara otoriter tanpa mendengarkan kedua pihak', isCorrect: false },
      { id: 'B', text: 'Memfasilitasi sesi duduk bersama, membedah batasan teknis operasional dan target kampanye pasar untuk merumuskan jadwal realistis bertahap', isCorrect: true },
      { id: 'C', text: 'Membiarkan perdebatan berlangsung di rapat hingga salah satu pihak menyerah', isCorrect: false },
      { id: 'D', text: 'Membatalkan proyek peluncuran aplikasi produk', isCorrect: false },
      { id: 'E', text: 'Menyerahkan keputusan kepada divisi yang dipimpin oleh manajer paling senior', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Nilai Harmonis dan Kolaboratif mengedepankan sinergi, saling menghargai perspektif, dan membangun solusi bersama demi kepentingan bersama perusahaan.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-6',
    categoryId: 'kerja',
    section: 'Numerik Cepat',
    subTopic: 'Rasio & Perbandingan',
    text: 'Perbandingan tabungan Andi dan Bima adalah 3 : 5. Jika selisih tabungan mereka adalah Rp400.000, berapakah jumlah tabungan keduanya?',
    options: [
      { id: 'A', text: 'Rp1.200.000', isCorrect: false },
      { id: 'B', text: 'Rp1.600.000', isCorrect: true },
      { id: 'C', text: 'Rp1.800.000', isCorrect: false },
      { id: 'D', text: 'Rp2.000.000', isCorrect: false },
      { id: 'E', text: 'Rp2.400.000', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Selisih perbandingan = 5 - 3 = 2 bagian. 1 bagian = Rp400.000 / 2 = Rp200.000. Jumlah perbandingan = 3 + 5 = 8 bagian. Total tabungan = 8 x Rp200.000 = Rp1.600.000.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-7',
    categoryId: 'kerja',
    section: 'TKD & Logika',
    subTopic: 'Sinonim Kosakata Baku',
    text: 'SINONIM dari kata TANGKAS adalah...',
    options: [
      { id: 'A', text: 'Gesit dan cekatan', isCorrect: true },
      { id: 'B', text: 'Keras kepala', isCorrect: false },
      { id: 'C', text: 'Lambat merespons', isCorrect: false },
      { id: 'D', text: 'Tegas tanpa kompromi', isCorrect: false },
      { id: 'E', text: 'Kreatif tanpa batas', isCorrect: false },
    ],
    correctOptionId: 'A',
    explanation: 'Menurut KBBI, tangkas berarti cepat tanggap, gesit, dan cekatan dalam bergerak atau bertindak.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-8',
    categoryId: 'kerja',
    section: 'Core Values AKHLAK',
    subTopic: 'Adaptif & Loyal',
    text: 'Ketika regulasi industri baru diterapkan oleh regulator yang mengubah alur pelaporan kerja harian, reaksi profesional yang diharapkan adalah...',
    options: [
      { id: 'A', text: 'Mengeluh di media sosial pribadi mengenai repotnya regulasi baru', isCorrect: false },
      { id: 'B', text: 'Cepat mempelajari ketentuan regulasi, menyesuaikan alur kerja, dan memberi masukan perbaikan sistem bila ditemukan hambatan teknis', isCorrect: true },
      { id: 'C', text: 'Mengabaikan regulasi selama pimpinan divisi belum menegur', isCorrect: false },
      { id: 'D', text: 'Mengajukan surat pengunduran diri karena tidak ingin berubah', isCorrect: false },
      { id: 'E', text: 'Melakukan unjuk rasa penolakan internal', isCorrect: false },
    ],
    correctOptionId: 'B',
    explanation: 'Adaptif berarti terus berinovasi dan antusias dalam menggerakkan ataupun menghadapi perubahan regulasi lingkungan bisnis.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-9',
    categoryId: 'kerja',
    section: 'Numerik Cepat',
    subTopic: 'Kecepatan & Waktu',
    text: 'Dua mobil A dan B berangkat bersamaan dari kota X ke kota Y yang berjarak 240 km. Kecepatan rata-rata mobil A adalah 80 km/jam, sedangkan mobil B adalah 60 km/jam. Selisih waktu kedatangan mobil A dan mobil B di kota Y adalah...',
    options: [
      { id: 'A', text: '30 menit', isCorrect: false },
      { id: 'B', text: '45 menit', isCorrect: false },
      { id: 'C', text: '60 menit (1 jam)', isCorrect: true },
      { id: 'D', text: '75 menit', isCorrect: false },
      { id: 'E', text: '90 menit', isCorrect: false },
    ],
    correctOptionId: 'C',
    explanation: 'Waktu tempuh mobil A = 240 / 80 = 3 jam. Waktu tempuh mobil B = 240 / 60 = 4 jam. Selisih waktu = 4 - 3 = 1 jam (60 menit).',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  },
  {
    id: 'q-kerja-10',
    categoryId: 'kerja',
    section: 'TKD & Logika',
    subTopic: 'Ketelitian & Konsentrasi',
    text: 'Di antara deretan kode serial berikut, manakah pasangan yang TIDAK IDENTIK (berbeda satu karakter)?',
    options: [
      { id: 'A', text: 'XKZ-98214 dan XKZ-98214', isCorrect: false },
      { id: 'B', text: 'MNP-40781 dan MNP-40781', isCorrect: false },
      { id: 'C', text: 'BVT-61928 dan BVT-61928', isCorrect: false },
      { id: 'D', text: 'QWR-73591 dan QWR-73691', isCorrect: true },
      { id: 'E', text: 'HYJ-82046 dan HYJ-82046', isCorrect: false },
    ],
    correctOptionId: 'D',
    explanation: 'Pada pilihan D, deret kiri memuat angka 5 (73591), sedangkan deret kanan memuat angka 6 (73691). Keduanya tidak identik.',
    pointsCorrect: 10,
    pointsWrong: 0,
    status: 'published',
    version: 1,
    updatedAt: '2026-03-01'
  }
];

export const INITIAL_PACKAGES: ExamPackage[] = [
  {
    id: 'pkg-cpns-free',
    title: 'Mini Tryout Gratis CPNS SKD 2026',
    slug: 'mini-tryout-gratis-cpns-skd-2026',
    categoryId: 'asn',
    description: 'Simulasi kilat 10 soal standar CAT BKN mencakup Tes Wawasan Kebangsaan, Intelegensia Umum, dan Karakteristik Pribadi dengan pembahasan tuntas.',
    pointsCost: 0,
    durationMinutes: 15,
    totalQuestions: 10,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFree: true,
    isFeatured: true,
    sections: [
      { id: 'TWK', name: 'Tes Wawasan Kebangsaan (TWK)', questionCount: 3, passingScore: 10 },
      { id: 'TIU', name: 'Tes Intelegensia Umum (TIU)', questionCount: 4, passingScore: 15 },
      { id: 'TKP', name: 'Tes Karakteristik Pribadi (TKP)', questionCount: 3, passingScore: 12 }
    ],
    syllabus: [
      'Pancasila dan Implementasi Bela Negara',
      'UUD 1945 Pasca Amandemen & Tata Kelola Negara',
      'Deret Angka dan Pola Aritmetika',
      'Silogisme & Penalaran Logika Formal',
      'Orientasi Pelayanan Publik & Integritas ASN'
    ],
    sampleQuestion: {
      question: 'Sikap toleransi antarumat beragama dan penghormatan kemerdekaan memeluk agama merupakan pengamalan sila...',
      options: ['Ketuhanan Yang Maha Esa', 'Kemanusiaan yang Adil dan Beradab', 'Persatuan Indonesia', 'Kerakyatan', 'Keadilan Sosial'],
      correct: 'Ketuhanan Yang Maha Esa',
      explanation: 'Merupakan butir resmi pengamalan Sila ke-1 Pancasila.'
    },
    reviewerName: 'Dra. Anisa Rahmawati, M.Si.',
    reviewerRole: 'Widyaiswara & Konsultan Seleksi ASN',
    questionIds: ['q-cpns-1', 'q-cpns-2', 'q-cpns-3', 'q-cpns-4', 'q-cpns-5', 'q-cpns-6', 'q-cpns-7', 'q-cpns-8', 'q-cpns-9', 'q-cpns-10'],
    tags: ['Gratis', 'CPNS 2026', 'SKD', 'BKN CAT', '10 Soal']
  },
  {
    id: 'pkg-cpns-full',
    title: 'Master Paket CPNS SKD 2026 Lengkap',
    slug: 'master-paket-cpns-skd-2026-lengkap',
    categoryId: 'asn',
    description: 'Simulasi lengkap 110 butir soal bertimer 100 menit dengan bobot skor CAT BKN riil (TWK passing grade 65, TIU 80, TKP 166) plus analisis passing grade instansi.',
    pointsCost: 25,
    durationMinutes: 100,
    totalQuestions: 110,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFeatured: true,
    sections: [
      { id: 'TWK', name: 'TWK (Pilar Negara, Nasionalisme, Integritas)', questionCount: 30, passingScore: 65 },
      { id: 'TIU', name: 'TIU (Verbal, Numerik, Figural, Silogisme)', questionCount: 35, passingScore: 80 },
      { id: 'TKP', name: 'TKP (Pelayanan, Jejaring, Sosbud, Anti-Radikalisme)', questionCount: 45, passingScore: 166 }
    ],
    syllabus: [
      'Pilar Negara: Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika',
      'Kemampuan Verbal: Analogi, Silogisme, Analitis',
      'Kemampuan Numerik: Berhitung, Deret, Perbandingan, Soal Cerita',
      'Kemampuan Figural: Serial, Ketidaksamaan, Pola Sembilan Kotak',
      'TKP Skala 1-5 Berbasis Core Value BerAKHLAK'
    ],
    sampleQuestion: {
      question: 'ASN menolak tawaran hadiah cinderamata lelang merupakan perwujudan bela negara...',
      options: ['Cinta tanah air', 'Sadar berbangsa & bernegara integritas', 'Awal bela negara fisik', 'Rela berkorban', 'Persatuan'],
      correct: 'Sadar berbangsa & bernegara integritas',
      explanation: 'Menolak gratifikasi adalah bentuk integritas etika publik.'
    },
    reviewerName: 'Dra. Anisa Rahmawati, M.Si.',
    reviewerRole: 'Widyaiswara & Konsultan Seleksi ASN',
    questionIds: ['q-cpns-1', 'q-cpns-2', 'q-cpns-3', 'q-cpns-4', 'q-cpns-5', 'q-cpns-6', 'q-cpns-7', 'q-cpns-8', 'q-cpns-9', 'q-cpns-10'],
    tags: ['Best Seller', 'CPNS 2026', 'SKD Lengkap', 'Passing Grade Resmi']
  },
  {
    id: 'pkg-cpns-tiu-speed',
    title: 'Drill Kilat TIU CPNS: Numerik & Figural 50 Soal',
    slug: 'drill-kilat-tiu-cpns-numerik-figural',
    categoryId: 'asn',
    description: 'Drill khusus Tes Intelegensia Umum (TIU) berkecepatan tinggi: trik hitung cepat, deret angka, silogisme, dan pola figural.',
    pointsCost: 10,
    durationMinutes: 40,
    totalQuestions: 50,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'TIU Speed', name: 'TIU Aritmetika, Deret & Silogisme', questionCount: 50, passingScore: 80 }
    ],
    syllabus: ['Trik Cepat Aritmetika', 'Deret Huruf & Angka', 'Figural Serial Matrix'],
    reviewerName: 'Dra. Anisa Rahmawati, M.Si.',
    reviewerRole: 'Widyaiswara & Konsultan Seleksi ASN',
    questionIds: ['q-cpns-4', 'q-cpns-5', 'q-cpns-6', 'q-cpns-7'],
    tags: ['TIU Drill', 'CPNS 2026', 'Trik Cepat']
  },
  {
    id: 'pkg-cpns-tkp-berakhlak',
    title: 'Simulasi TKP BerAKHLAK Anti-Radikalisme',
    slug: 'simulasi-tkp-berakhlak-anti-radikalisme',
    categoryId: 'asn',
    description: 'Drill 45 soal studi kasus Tes Karakteristik Pribadi skala 1-5 dengan kunci jawaban poin tertinggi (skor 5) pilar BerAKHLAK.',
    pointsCost: 10,
    durationMinutes: 45,
    totalQuestions: 45,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'TKP 5 Poin', name: 'TKP Pelayanan Publik & Jejaring Kerja', questionCount: 45, passingScore: 166 }
    ],
    syllabus: ['Core Values BerAKHLAK', 'Studi Kasus Pelayanan Publik', 'Anti-Radikalisme'],
    reviewerName: 'Dra. Anisa Rahmawati, M.Si.',
    reviewerRole: 'Widyaiswara & Konsultan Seleksi ASN',
    questionIds: ['q-cpns-8', 'q-cpns-9', 'q-cpns-10'],
    tags: ['TKP Skor 5', 'CPNS 2026', 'BerAKHLAK']
  },
  {
    id: 'pkg-utbk-free',
    title: 'Mini Tryout Gratis UTBK-SNBT 2026',
    slug: 'mini-tryout-gratis-utbk-snbt-2026',
    categoryId: 'kampus',
    description: 'Uji kesiapan masuk PTN impian dengan 10 soal Tes Potensi Skolastik dan Literasi terstandar SNPMB beserta tips strategi pengerjaan kilat.',
    pointsCost: 0,
    durationMinutes: 15,
    totalQuestions: 10,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFree: true,
    isFeatured: true,
    sections: [
      { id: 'Penalaran Umum', name: 'Penalaran Umum (PU)', questionCount: 3, passingScore: 20 },
      { id: 'Pengetahuan Kuantitatif', name: 'Pengetahuan Kuantitatif (PK)', questionCount: 2, passingScore: 15 },
      { id: 'Literasi Bahasa Indonesia', name: 'Literasi Bahasa Indonesia', questionCount: 2, passingScore: 15 },
      { id: 'Literasi Bahasa Inggris', name: 'Literasi Bahasa Inggris', questionCount: 1, passingScore: 10 },
      { id: 'Penalaran Matematika', name: 'Penalaran Matematika (PM)', questionCount: 2, passingScore: 15 }
    ],
    syllabus: [
      'Penalaran Induktif, Deduktif, dan Kuantitatif',
      'Literasi Membaca Teks Ilmiah & Argumentatif',
      'English Critical Reading & Inference',
      'Matematika Kontekstual & Aljabar Terapan'
    ],
    sampleQuestion: {
      question: 'Bila udara perkotaan bersih, penderita ISPA menurun. Saat ini tidak menurun, maka...',
      options: ['Udara tidak bersih', 'Udara bersih', 'Pakai masker', 'Polusi turun', 'Tidak dapat disimpulkan'],
      correct: 'Udara tidak bersih',
      explanation: 'Modus Tollens klasik logika proposisi.'
    },
    reviewerName: 'Fajar Nugroho, S.Si., M.Pd.',
    reviewerRole: 'Master Trainer SNBT & Alumni UI',
    questionIds: ['q-utbk-1', 'q-utbk-2', 'q-utbk-3', 'q-utbk-4', 'q-utbk-5', 'q-utbk-6', 'q-utbk-7', 'q-utbk-8', 'q-utbk-9', 'q-utbk-10'],
    tags: ['Gratis', 'UTBK 2026', 'SNBT', 'Skolastik', '10 Soal']
  },
  {
    id: 'pkg-utbk-full',
    title: 'Master UTBK-SNBT 2026 TPS & Literasi',
    slug: 'master-utbk-snbt-2026-tps-literasi',
    categoryId: 'kampus',
    description: 'Simulasi komprehensif 85 soal dengan 7 subtes UTBK lengkap (PU, PPU, PBM, PK, Literasi BI, Literasi BE, Penalaran Matematika) plus konversi skor IRT.',
    pointsCost: 20,
    durationMinutes: 90,
    totalQuestions: 85,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFeatured: true,
    sections: [
      { id: 'Tes Potensi Skolastik', name: 'TPS (PU, PPU, PBM, PK)', questionCount: 45, passingScore: 350 },
      { id: 'Literasi & Matematika', name: 'Literasi Bahasa & Penalaran Matematika', questionCount: 40, passingScore: 320 }
    ],
    syllabus: [
      'Penalaran Induktif & Deduktif',
      'Pemahaman Bacaan dan Menulis (PBM)',
      'Pengetahuan dan Pemahaman Umum (PPU)',
      'Pengetahuan Kuantitatif Standar SNPMB',
      'Literasi Bahasa Indonesia & Bahasa Inggris',
      'Penalaran Matematika Kontekstual'
    ],
    reviewerName: 'Fajar Nugroho, S.Si., M.Pd.',
    reviewerRole: 'Master Trainer SNBT & Alumni UI',
    questionIds: ['q-utbk-1', 'q-utbk-2', 'q-utbk-3', 'q-utbk-4', 'q-utbk-5', 'q-utbk-6', 'q-utbk-7', 'q-utbk-8', 'q-utbk-9', 'q-utbk-10'],
    tags: ['Favorit Siswa', 'SNBT 2026', 'Skor IRT', 'Semua Jurusan']
  },
  {
    id: 'pkg-kerja-psikotes',
    title: 'Psikotes Kerja & Rekrutmen BUMN (TKD + AKHLAK)',
    slug: 'psikotes-kerja-rekrutmen-bumn',
    categoryId: 'kerja',
    description: 'Paket simulasi rekrutmen kerja profesional mencakup Tes Kemampuan Dasar (TKD), Tes Core Values BUMN AKHLAK, dan penalaran numerik cepat.',
    pointsCost: 15,
    durationMinutes: 75,
    totalQuestions: 75,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFeatured: true,
    sections: [
      { id: 'TKD & Logika', name: 'Tes Kemampuan Dasar (TKD Verbal & Logika)', questionCount: 40, passingScore: 280 },
      { id: 'Core Values AKHLAK', name: 'Core Values BUMN AKHLAK', questionCount: 35, passingScore: 260 }
    ],
    syllabus: [
      'Analogi & Penalaran Analitis Urutan',
      'Numerik Cepat & Aritmetika Bisnis',
      'Core Values AKHLAK (Amanah, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif)',
      'Ketelitian Kode dan Perbandingan Data'
    ],
    sampleQuestion: {
      question: 'Perbandingan tabungan Andi dan Bima 3:5. Selisih Rp400.000. Jumlah tabungan keduanya adalah...',
      options: ['Rp1.200.000', 'Rp1.600.000', 'Rp1.800.000', 'Rp2.000.000', 'Rp2.400.000'],
      correct: 'Rp1.600.000',
      explanation: 'Selisih 2 bagian = 400.000, 1 bagian = 200.000. Total 8 bagian = 1.600.000.'
    },
    reviewerName: 'Maya Sartika, M.Psi., Psikolog',
    reviewerRole: 'HR Assessor & Praktisi Talenta Nasional',
    questionIds: ['q-kerja-1', 'q-kerja-2', 'q-kerja-3', 'q-kerja-4', 'q-kerja-5', 'q-kerja-6', 'q-kerja-7', 'q-kerja-8', 'q-kerja-9', 'q-kerja-10'],
    tags: ['BUMN 2026', 'Psikotes Bank', 'AKHLAK', 'TKD']
  },
  {
    id: 'pkg-pppk-lengkap',
    title: 'PPPK Tenaga Guru & Teknis 2026',
    slug: 'pppk-tenaga-guru-dan-teknis-2026',
    categoryId: 'asn',
    description: 'Simulasi lengkap Kompetensi Teknis, Manajerial, Sosio Kultural, dan Wawancara sesuai Keputusan Menteri PANRB terbaru.',
    pointsCost: 25,
    durationMinutes: 80,
    totalQuestions: 90,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Manajerial & Sosio Kultural', name: 'Kompetensi Manajerial & Sosio Kultural', questionCount: 45, passingScore: 130 },
      { id: 'Wawancara & Teknis', name: 'Kompetensi Wawancara & Teknis', questionCount: 45, passingScore: 150 }
    ],
    syllabus: [
      'Integritas, Kerja Sama, dan Komunikasi Manajerial',
      'Kepekaan Terhadap Budaya dan Empati Sosial',
      'Pengambilan Keputusan Etis ASN',
      'Studi Kasus Wawancara Tertulis Berbasis Komputer'
    ],
    reviewerName: 'Bambang Irawan, M.Pd.',
    reviewerRole: 'Konsultan Sertifikasi Pendidik',
    questionIds: ['q-cpns-8', 'q-cpns-9', 'q-cpns-10', 'q-cpns-1', 'q-cpns-2'],
    tags: ['PPPK 2026', 'Guru & Teknis', 'Manajerial']
  },
  {
    id: 'pkg-lpdp-skolastik',
    title: 'LPDP Skolastik Seleksi Beasiswa RI',
    slug: 'lpdp-skolastik-seleksi-beasiswa-ri',
    categoryId: 'beasiswa',
    description: 'Persiapan Seleksi Bakat Skolastik (TBS) LPDP Dalam dan Luar Negeri mencakup Penalaran Verbal, Penalaran Numerik, dan Pemecahan Masalah.',
    pointsCost: 25,
    durationMinutes: 60,
    totalQuestions: 60,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFeatured: true,
    sections: [
      { id: 'Penalaran Verbal', name: 'Penalaran Verbal Skolastik', questionCount: 20, passingScore: 60 },
      { id: 'Penalaran Numerik & Kuantitatif', name: 'Penalaran Numerik & Logika Kuantitatif', questionCount: 25, passingScore: 75 },
      { id: 'Pemecahan Masalah', name: 'Pemecahan Masalah Analitis', questionCount: 15, passingScore: 45 }
    ],
    syllabus: [
      'Logika Deduktif & Analisis Argumen Esai',
      'Interpretasi Data Grafik & Tren Statistika',
      'Aritmetika Kompleks & Logika Ruang',
      'Problem Solving Berbasis Kasus Kebijakan Publik'
    ],
    reviewerName: 'Dr. Ilham Ramadhan',
    reviewerRole: 'Alumni LPDP & Dosen Peneliti',
    questionIds: ['q-utbk-1', 'q-utbk-6', 'q-utbk-7', 'q-utbk-9', 'q-utbk-10'],
    tags: ['Beasiswa', 'LPDP TBS', 'Magister/Doktor']
  },
  {
    id: 'pkg-um-ugm-cbt',
    title: 'UM UGM CBT Campuran (Saintek & Soshum)',
    slug: 'um-ugm-cbt-campuran',
    categoryId: 'kampus',
    description: 'Drill ujian mandiri Computer Based Test UGM dengan tingkat kesulitan tinggi, meliputi TPA dan Tes Kemampuan Akademik terintegrasi.',
    pointsCost: 20,
    durationMinutes: 90,
    totalQuestions: 80,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'TPA UGM', name: 'Tes Potensi Akademik', questionCount: 40, passingScore: 250 },
      { id: 'TKA Dasar', name: 'TKA Matematika & Bahasa', questionCount: 40, passingScore: 240 }
    ],
    syllabus: [
      'Logika Spasial & Figural Tingkat Lanjut',
      'Kalkulus Dasar & Aljabar Matriks',
      'Pemahaman Wacana Multidisiplin'
    ],
    reviewerName: 'Fajar Nugroho, S.Si., M.Pd.',
    reviewerRole: 'Master Trainer SNBT & Alumni UI',
    questionIds: ['q-utbk-2', 'q-utbk-5', 'q-utbk-7', 'q-utbk-9'],
    tags: ['UM UGM', 'CBT Mandiri', 'Ujian Masuk']
  },
  {
    id: 'pkg-mini-plus-logika',
    title: 'Mini Tryout Plus: Drill Kilat Logika Penalaran',
    slug: 'mini-tryout-plus-drill-kilat-logika',
    categoryId: 'kampus',
    description: 'Drill 25 butir soal logika murni dan penalaran analitis untuk mengasah ketajaman berpikir cepat dengan harga poin sangat hemat.',
    pointsCost: 5,
    durationMinutes: 30,
    totalQuestions: 25,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Logika Cepat', name: 'Logika Silogisme & Analitik', questionCount: 25, passingScore: 80 }
    ],
    syllabus: [
      'Silogisme Kategoris & Hipotesis',
      'Penalaran Posisi & Jadwal Urutan',
      'Pola Hubungan Antar Pernyataan'
    ],
    reviewerName: 'Fajar Nugroho, S.Si., M.Pd.',
    reviewerRole: 'Master Trainer SNBT & Alumni UI',
    questionIds: ['q-cpns-5', 'q-utbk-1', 'q-utbk-10', 'q-kerja-4'],
    tags: ['Hemat Poin', 'Drill 25 Soal', 'Logika']
  },
  {
    id: 'pkg-kedinasan-drill',
    title: 'Kedinasan Fast Drill: STIS & IPDN Prep',
    slug: 'kedinasan-fast-drill-stis-ipdn',
    categoryId: 'asn',
    description: 'Latihan intensif seleksi sekolah kedinasan dengan fokus penguatan matematika analitis (STIS) dan wawasan tata negara kebangsaan (IPDN).',
    pointsCost: 20,
    durationMinutes: 90,
    totalQuestions: 100,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'SKD Kedinasan', name: 'SKD TWK TIU TKP', questionCount: 60, passingScore: 220 },
      { id: 'Matematika Kedinasan', name: 'Matematika Diskrit & Statistik Dasar', questionCount: 40, passingScore: 120 }
    ],
    syllabus: [
      'Pilar Konstitusi dan Sejarah Kebangsaan',
      'Logika Angka dan Probabilitas',
      'Karakteristik Kepemimpinan Kedinasan'
    ],
    reviewerName: 'Dra. Anisa Rahmawati, M.Si.',
    reviewerRole: 'Widyaiswara & Konsultan Seleksi ASN',
    questionIds: ['q-cpns-1', 'q-cpns-4', 'q-cpns-6', 'q-cpns-8'],
    tags: ['Sekolah Kedinasan', 'STIS', 'IPDN', 'STAN']
  },
  {
    id: 'pkg-ukom-keperawatan',
    title: 'UKOM Keperawatan Nasional (Kasus Klinis)',
    slug: 'ukom-keperawatan-nasional-kasus-klinis',
    categoryId: 'profesi',
    description: 'Simulasi Uji Kompetensi Ners & D3 Keperawatan berfokus pada 7 divisi keperawatan (KMB, Maternitas, Anak, Jiwa, Komunitas, Gadar, Manajemen).',
    pointsCost: 25,
    durationMinutes: 100,
    totalQuestions: 100,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Kasus Medikal Bedah', name: 'Keperawatan Medikal Bedah & Gadar', questionCount: 50, passingScore: 60 },
      { id: 'Maternitas & Anak', name: 'Keperawatan Maternitas, Anak & Jiwa', questionCount: 50, passingScore: 60 }
    ],
    syllabus: [
      'Asuhan Keperawatan Pasien Akut & Kritis',
      'Penetapan Diagnosis Keperawatan Utama SDKI',
      'Intervensi Prioritas SIKI & Evaluasi SLKI',
      'Etika Profesi & Keselamatan Pasien (Patient Safety)'
    ],
    reviewerName: 'Ns. Ratna Wulandari, S.Kep., M.Kep.',
    reviewerRole: 'Dosen Keperawatan & Reviewer UKOM',
    questionIds: ['q-cpns-8', 'q-cpns-9', 'q-cpns-10'],
    tags: ['UKOM', 'Ners', 'D3 Keperawatan', 'Kasus Klinis']
  },
  {
    id: 'pkg-toefl-diagnostic',
    title: 'TOEFL ITP Diagnostic Simulation',
    slug: 'toefl-itp-diagnostic-simulation',
    categoryId: 'bahasa',
    description: 'Simulasi diagnostic test format paper-based TOEFL ITP (Listening, Structure & Written Expression, Reading Comprehension) dengan perkiraan rentang skor 310-677.',
    pointsCost: 15,
    durationMinutes: 115,
    totalQuestions: 140,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: false, // Segera hadir
    isUpcoming: true,
    sections: [
      { id: 'Listening', name: 'Section 1: Listening Comprehension', questionCount: 50 },
      { id: 'Structure', name: 'Section 2: Structure & Written Expression', questionCount: 40 },
      { id: 'Reading', name: 'Section 3: Reading Comprehension', questionCount: 50 }
    ],
    syllabus: [
      'Short Dialogues & Idiomatic Expressions',
      'Grammar Agreement, Clauses & Parallel Structure',
      'Academic Passages Reading & Vocabulary in Context'
    ],
    reviewerName: 'Jonathan Edward, M.A. TESOL',
    reviewerRole: 'Certified English Language Specialist',
    questionIds: [],
    tags: ['Segera Hadir', 'TOEFL ITP', 'Skor 677']
  },
  {
    id: 'pkg-lpdp-skolastik-drill2',
    title: 'Drill Penalaran Logika & Numerik Beasiswa LPDP',
    slug: 'drill-penalaran-logika-numerik-lpdp',
    categoryId: 'beasiswa',
    description: 'Drill intensif kemampuan kuantitatif, silogisme analitis, dan penarikan kesimpulan berbasis studi literatur riset ilmiah.',
    pointsCost: 15,
    durationMinutes: 45,
    totalQuestions: 40,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Numerik TBS', name: 'Penalaran Numerik & Interpretasi Grafik', questionCount: 20, passingScore: 60 },
      { id: 'Logika TBS', name: 'Silogisme Deduktif & Analitis', questionCount: 20, passingScore: 60 }
    ],
    syllabus: [
      'Aljabar Praktis & Deret Pola Kompleks',
      'Analisis Grafik Data Riset & Tren Kebijakan'
    ],
    reviewerName: 'Dr. Ilham Ramadhan',
    reviewerRole: 'Alumni LPDP & Dosen Peneliti',
    questionIds: ['q-utbk-1', 'q-utbk-6', 'q-utbk-7', 'q-utbk-9'],
    tags: ['Drill TBS', 'LPDP 2026', 'Beasiswa RI']
  },
  {
    id: 'pkg-lpdp-mini-free',
    title: 'Mini Tryout Gratis Bakat Skolastik LPDP',
    slug: 'mini-tryout-gratis-bakat-skolastik-lpdp',
    categoryId: 'beasiswa',
    description: 'Simulasi kilat 10 soal standar tes bakat skolastik LPDP untuk mengukur kesiapan awal seleksi beasiswa magister & doktoral.',
    pointsCost: 0,
    durationMinutes: 15,
    totalQuestions: 10,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFree: true,
    sections: [
      { id: 'Skolastik Cepat', name: 'TBS Diagnostic Kilat', questionCount: 10, passingScore: 30 }
    ],
    syllabus: ['Logika Argumen', 'Kuantitatif & Deret', 'Analitis'],
    reviewerName: 'Dr. Ilham Ramadhan',
    reviewerRole: 'Alumni LPDP & Dosen Peneliti',
    questionIds: ['q-utbk-1', 'q-utbk-6', 'q-utbk-7'],
    tags: ['Gratis', 'LPDP TBS', 'Diagnostic']
  },
  {
    id: 'pkg-lpdp-wawancara-prep',
    title: 'Simulasi Situational Judgment Test (SJT) Beasiswa LPDP',
    slug: 'simulasi-sjt-beasiswa-lpdp',
    categoryId: 'beasiswa',
    description: 'Drill studi kasus etika kepemimpinan, komitmen kontribusi untuk Indonesia, dan penyelesaian dilema integritas akademik.',
    pointsCost: 20,
    durationMinutes: 50,
    totalQuestions: 35,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'SJT Kepemimpinan', name: 'Studi Kasus Kepemimpinan & Integritas', questionCount: 20, passingScore: 70 },
      { id: 'Komitmen Kontribusi', name: 'Dilema Kontribusi & Penalaran Solutif', questionCount: 15, passingScore: 50 }
    ],
    syllabus: ['Etika Kepemimpinan Global', 'Kontribusi Berkelanjutan Indonesia'],
    reviewerName: 'Dr. Ilham Ramadhan',
    reviewerRole: 'Alumni LPDP & Dosen Peneliti',
    questionIds: ['q-cpns-8', 'q-cpns-9', 'q-cpns-10'],
    tags: ['LPDP SJT', 'Kepemimpinan', 'Beasiswa']
  },
  {
    id: 'pkg-lpdp-english-tbs',
    title: 'LPDP Scholastic English Aptitude Drill',
    slug: 'lpdp-scholastic-english-aptitude-drill',
    categoryId: 'beasiswa',
    description: 'Latihan penalaran analitis dan verbal berbahasa Inggris untuk pendaftar beasiswa perguruan tinggi luar negeri.',
    pointsCost: 20,
    durationMinutes: 60,
    totalQuestions: 45,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'English Verbal', name: 'English Critical Reading & Reasoning', questionCount: 25, passingScore: 70 },
      { id: 'English Analytical', name: 'Analytical & Quantitative in English', questionCount: 20, passingScore: 60 }
    ],
    syllabus: ['Advanced Academic Reading', 'Analytical Logic in English'],
    reviewerName: 'Jonathan Edward, M.A. TESOL',
    reviewerRole: 'Certified English Language Specialist',
    questionIds: ['q-utbk-4', 'q-utbk-8'],
    tags: ['Luar Negeri', 'LPDP English', 'TBS Internasional']
  },
  {
    id: 'pkg-toefl-structure-drill',
    title: 'Master Structure & Written Expression Drill',
    slug: 'master-structure-written-expression-drill',
    categoryId: 'bahasa',
    description: 'Latihan intensif 40 butir soal tata bahasa, subjek-kata kerja, klausa kompleks, paralelisme, dan inverted sentences.',
    pointsCost: 10,
    durationMinutes: 25,
    totalQuestions: 40,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Part A', name: 'Structure Sentences Completion', questionCount: 15, passingScore: 12 },
      { id: 'Part B', name: 'Written Expression Error Identification', questionCount: 25, passingScore: 20 }
    ],
    syllabus: ['Subject-Verb Agreement', 'Adverbial & Noun Clauses', 'Inversion & Parallel Structure'],
    reviewerName: 'Jonathan Edward, M.A. TESOL',
    reviewerRole: 'Certified English Language Specialist',
    questionIds: [],
    tags: ['Drill Kilat', 'TOEFL Grammar', 'Structure']
  },
  {
    id: 'pkg-toefl-reading-speed',
    title: 'Academic Reading Speed & Vocabulary Drill',
    slug: 'academic-reading-speed-vocabulary-drill',
    categoryId: 'bahasa',
    description: 'Drill 50 butir soal membaca cepat passage akademik TOEFL ITP, penentuan main idea, inferensi, dan idiom kata ilmiah.',
    pointsCost: 10,
    durationMinutes: 55,
    totalQuestions: 50,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Reading Comprehension', name: 'Academic Passages & Vocabulary', questionCount: 50, passingScore: 40 }
    ],
    syllabus: ['Skimming & Scanning', 'Contextual Vocabulary', 'Inference & Author Purpose'],
    reviewerName: 'Jonathan Edward, M.A. TESOL',
    reviewerRole: 'Certified English Language Specialist',
    questionIds: [],
    tags: ['Reading Drill', 'Academic English', 'TOEFL ITP']
  },
  {
    id: 'pkg-toefl-mini-free',
    title: 'Mini Diagnostic Test TOEFL ITP Gratis',
    slug: 'mini-diagnostic-test-toefl-itp-gratis',
    categoryId: 'bahasa',
    description: 'Cek level skor prediksi TOEFL ITP secara cepat dengan 15 butir soal pilihan kombinasi Structure dan Reading.',
    pointsCost: 0,
    durationMinutes: 20,
    totalQuestions: 15,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    isFree: true,
    sections: [
      { id: 'Mini Diagnostic', name: 'Structure & Reading Mini Test', questionCount: 15, passingScore: 10 }
    ],
    syllabus: ['Essential Grammar Rules', 'Fast Academic Reading'],
    reviewerName: 'Jonathan Edward, M.A. TESOL',
    reviewerRole: 'Certified English Language Specialist',
    questionIds: [],
    tags: ['Gratis', 'Diagnostic', 'Prediksi Skor']
  },
  {
    id: 'pkg-toefl-full-simulation-1',
    title: 'Full Length TOEFL ITP Simulation Test #1',
    slug: 'full-length-toefl-itp-simulation-1',
    categoryId: 'bahasa',
    description: 'Simulasi lengkap 140 butir soal bertimer ketat 115 menit dengan konversi skor prediksi skala resmi 310 - 677.',
    pointsCost: 25,
    durationMinutes: 115,
    totalQuestions: 140,
    accessDays: 30,
    maxAttempts: 3,
    isPublished: true,
    sections: [
      { id: 'Section 1', name: 'Listening Comprehension', questionCount: 50, passingScore: 40 },
      { id: 'Section 2', name: 'Structure & Written Expression', questionCount: 40, passingScore: 32 },
      { id: 'Section 3', name: 'Reading Comprehension', questionCount: 50, passingScore: 40 }
    ],
    syllabus: ['Complete TOEFL ITP Syllabus', 'Official Score Scale Conversion'],
    reviewerName: 'Jonathan Edward, M.A. TESOL',
    reviewerRole: 'Certified English Language Specialist',
    questionIds: [],
    tags: ['Simulasi Lengkap', 'Skor 677', 'TOEFL ITP']
  }
];

export const TOP_UP_PLANS: TopUpPlan[] = [
  {
    id: 'topup-starter',
    name: 'Starter',
    rupiahPrice: 10000,
    basePoints: 10,
    bonusPoints: 0,
    totalPoints: 10,
    badge: 'Uji Coba Ringan'
  },
  {
    id: 'topup-basic',
    name: 'Basic',
    rupiahPrice: 25000,
    basePoints: 25,
    bonusPoints: 2,
    totalPoints: 27,
    badge: 'Ekonomis'
  },
  {
    id: 'topup-popular',
    name: 'Popular',
    rupiahPrice: 50000,
    basePoints: 50,
    bonusPoints: 5,
    totalPoints: 55,
    isPopular: true,
    badge: 'Paling Diminati'
  },
  {
    id: 'topup-pro',
    name: 'Pro',
    rupiahPrice: 100000,
    basePoints: 100,
    bonusPoints: 15,
    totalPoints: 115,
    badge: 'Bonus +15 Poin'
  },
  {
    id: 'topup-premium',
    name: 'Premium',
    rupiahPrice: 250000,
    basePoints: 250,
    bonusPoints: 50,
    totalPoints: 300,
    badge: 'Super Hemat +50 Poin'
  }
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user-demo-member',
    name: 'Budi Pratama',
    email: 'budi.member@simulasitest.id',
    role: 'member',
    points: 35,
    status: 'active',
    phone: '081298765432',
    registeredAt: '2026-02-15'
  },
  {
    id: 'user-demo-admin',
    name: 'Admin Utama SimulasiTest',
    email: 'admin@simulasitest.id',
    role: 'super_admin',
    points: 9999,
    status: 'active',
    phone: '081122334455',
    registeredAt: '2026-01-01'
  },
  {
    id: 'user-3',
    name: 'Siti Nurhaliza',
    email: 'siti.nurhaliza@gmail.com',
    role: 'member',
    points: 55,
    status: 'active',
    phone: '081344556677',
    registeredAt: '2026-02-18'
  },
  {
    id: 'user-4',
    name: 'Rizky Ramadhan',
    email: 'rizky.ramadhan@ui.ac.id',
    role: 'member',
    points: 12,
    status: 'active',
    phone: '085712345678',
    registeredAt: '2026-02-20'
  },
  {
    id: 'user-5',
    name: 'Dewi Lestari',
    email: 'dewi.lestari@ugm.ac.id',
    role: 'member',
    points: 80,
    status: 'active',
    phone: '081987654321',
    registeredAt: '2026-02-25'
  },
  {
    id: 'user-6',
    name: 'Ahmad Fauzi',
    email: 'ahmad.fauzi@bumn.id',
    role: 'member',
    points: 5,
    status: 'active',
    phone: '082133445566',
    registeredAt: '2026-02-28'
  },
  {
    id: 'user-7',
    name: 'Nadia Putri',
    email: 'nadia.putri@kemdikbud.go.id',
    role: 'member',
    points: 115,
    status: 'active',
    phone: '081277889900',
    registeredAt: '2026-03-01'
  },
  {
    id: 'user-8',
    name: 'Fikri Aditya',
    email: 'fikri.aditya@yahoo.com',
    role: 'member',
    points: 0,
    status: 'suspended',
    phone: '085299887766',
    registeredAt: '2026-03-02'
  },
  {
    id: 'user-9',
    name: 'Gita Savitri',
    email: 'gita.savitri@alumni.itb.ac.id',
    role: 'member',
    points: 40,
    status: 'active',
    phone: '081399881122',
    registeredAt: '2026-03-03'
  },
  {
    id: 'user-10',
    name: 'Hendra Setiawan',
    email: 'hendra.setiawan@outlook.com',
    role: 'member',
    points: 25,
    status: 'active',
    phone: '087811223344',
    registeredAt: '2026-03-04'
  }
];

export const INITIAL_LEDGERS: PointLedger[] = [
  {
    id: 'led-1',
    userId: 'user-demo-member',
    userName: 'Budi Pratama',
    type: 'initial_balance',
    pointsDelta: 35,
    balanceAfter: 35,
    referenceId: 'REG-20260215-01',
    description: 'Saldo awal registrasi akun demo member',
    createdAt: '2026-02-15 10:00:00',
    performedBy: 'System Auto-Credit'
  },
  {
    id: 'led-2',
    userId: 'user-3',
    userName: 'Siti Nurhaliza',
    type: 'topup',
    pointsDelta: 50,
    balanceAfter: 50,
    referenceId: 'ORD-20260218-091',
    description: 'Top up Paket Popular (Rp50.000)',
    createdAt: '2026-02-18 14:20:00',
    performedBy: 'Gateway Demo'
  },
  {
    id: 'led-3',
    userId: 'user-3',
    userName: 'Siti Nurhaliza',
    type: 'bonus',
    pointsDelta: 5,
    balanceAfter: 55,
    referenceId: 'ORD-20260218-091',
    description: 'Bonus loyalitas Paket Popular (+5 poin)',
    createdAt: '2026-02-18 14:20:01',
    performedBy: 'System Promotion'
  },
  {
    id: 'led-4',
    userId: 'user-5',
    userName: 'Dewi Lestari',
    type: 'topup',
    pointsDelta: 100,
    balanceAfter: 100,
    referenceId: 'ORD-20260225-104',
    description: 'Top up Paket Pro (Rp100.000)',
    createdAt: '2026-02-25 09:15:00',
    performedBy: 'Gateway Demo'
  },
  {
    id: 'led-5',
    userId: 'user-5',
    userName: 'Dewi Lestari',
    type: 'bonus',
    pointsDelta: 15,
    balanceAfter: 115,
    referenceId: 'ORD-20260225-104',
    description: 'Bonus poin promo Paket Pro (+15 poin)',
    createdAt: '2026-02-25 09:15:02',
    performedBy: 'System Promotion'
  },
  {
    id: 'led-6',
    userId: 'user-5',
    userName: 'Dewi Lestari',
    type: 'package_purchase',
    pointsDelta: -25,
    balanceAfter: 90,
    referenceId: 'pkg-cpns-full',
    description: 'Pembelian akses Master Paket CPNS SKD 2026 Lengkap',
    createdAt: '2026-02-25 09:30:00',
    performedBy: 'User Action'
  },
  {
    id: 'led-7',
    userId: 'user-5',
    userName: 'Dewi Lestari',
    type: 'package_purchase',
    pointsDelta: -10,
    balanceAfter: 80,
    referenceId: 'pkg-kerja-psikotes',
    description: 'Pembelian akses Psikotes Kerja & Rekrutmen BUMN',
    createdAt: '2026-02-26 11:00:00',
    performedBy: 'User Action'
  }
];

// Legacy demo orders from before manual payment; not used at runtime.
export const INITIAL_ORDERS: Omit<Order, 'uniqueCode' | 'transferAmount' | 'paymentDetails' | 'hasProof'>[] = [
  {
    id: 'ord-101',
    orderNumber: 'ORD-20260301-8812',
    userId: 'user-demo-member',
    userName: 'Budi Pratama',
    userEmail: 'budi.member@simulasitest.id',
    topUpPlanId: 'topup-popular',
    planName: 'Popular (50 + 5 Poin)',
    rupiahAmount: 50000,
    basePoints: 50,
    bonusPoints: 5,
    totalPoints: 55,
    paymentMethod: 'qris',
    status: 'paid',
    createdAt: '2026-03-01 10:14:20',
    paidAt: '2026-03-01 10:16:05',
    ledgerCredited: true
  },
  {
    id: 'ord-102',
    orderNumber: 'ORD-20260302-9903',
    userId: 'user-4',
    userName: 'Rizky Ramadhan',
    userEmail: 'rizky.ramadhan@ui.ac.id',
    topUpPlanId: 'topup-basic',
    planName: 'Basic (25 + 2 Poin)',
    rupiahAmount: 25000,
    basePoints: 25,
    bonusPoints: 2,
    totalPoints: 27,
    paymentMethod: 'va_bca',
    status: 'paid',
    createdAt: '2026-03-02 08:30:00',
    paidAt: '2026-03-02 08:32:15',
    ledgerCredited: true
  },
  {
    id: 'ord-103',
    orderNumber: 'ORD-20260303-1204',
    userId: 'user-6',
    userName: 'Ahmad Fauzi',
    userEmail: 'ahmad.fauzi@bumn.id',
    topUpPlanId: 'topup-pro',
    planName: 'Pro (100 + 15 Poin)',
    rupiahAmount: 100000,
    basePoints: 100,
    bonusPoints: 15,
    totalPoints: 115,
    paymentMethod: 'va_mandiri',
    status: 'pending',
    createdAt: '2026-03-03 16:45:10',
    ledgerCredited: false
  },
  {
    id: 'ord-104',
    orderNumber: 'ORD-20260303-7721',
    userId: 'user-8',
    userName: 'Fikri Aditya',
    userEmail: 'fikri.aditya@yahoo.com',
    topUpPlanId: 'topup-starter',
    planName: 'Starter (10 Poin)',
    rupiahAmount: 10000,
    basePoints: 10,
    bonusPoints: 0,
    totalPoints: 10,
    paymentMethod: 'gopay',
    status: 'failed',
    createdAt: '2026-03-03 19:10:00',
    ledgerCredited: false
  },
  {
    id: 'ord-105',
    orderNumber: 'ORD-20260304-4411',
    userId: 'user-10',
    userName: 'Hendra Setiawan',
    userEmail: 'hendra.setiawan@outlook.com',
    topUpPlanId: 'topup-basic',
    planName: 'Basic (25 + 2 Poin)',
    rupiahAmount: 25000,
    basePoints: 25,
    bonusPoints: 2,
    totalPoints: 27,
    paymentMethod: 'va_bri',
    status: 'expired',
    createdAt: '2026-03-04 07:00:00',
    ledgerCredited: false
  }
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-1',
    slug: 'strategi-lolos-passing-grade-cpns-skd-2026',
    title: 'Strategi Jitu Menembus Passing Grade SKD CPNS 2026 Tanpa Panik',
    summary: 'Pelajari pembagian alokasi waktu per soal CAT BKN, urutan subtes yang paling efisien, dan cara mengamankan skor TKP skala 1-5.',
    content: `Persaingan seleksi Calon Pegawai Negeri Sipil (CPNS) menuntut ketepatan manajemen waktu di depan layar monitor CAT. Dalam 100 menit pengerjaan 110 butir soal, setiap detik sangat berharga.

1. Dahulukan Subtes yang Paling Kuat
Banyak peserta terjebak mengerjakan soal berurutan dari nomor satu. Jika Anda kuat di penalaran verbal atau wawasan kebangsaan, mulailah dari sana untuk mengumpulkan rasa percaya diri dan poin cepat.

2. Jangan Pernah Kosongkan Soal TKP
Berbeda dengan TWK dan TIU yang memiliki jawaban salah bernilai 0, setiap opsi pada TKP memiliki bobot nilai antara 1 hingga 5. Mengosongkan jawaban TKP berarti membuang peluang meraih setidaknya 1 poin.

3. Terapkan Batas Waktu 50 Detik per Soal
Bila Anda menemui soal hitungan TIU yang memerlukan kalkulasi berulang lebih dari satu menit, tandai nomor tersebut dengan status "Ragu-ragu" dan lanjutkan ke butir berikutnya. Prioritaskan menyelesaikan putaran pertama membaca seluruh soal.`,
    category: 'ASN & CPNS',
    readTimeMinutes: 5,
    publishedAt: '2026-03-01',
    author: 'Tim Akademik SimulasiTest',
    tags: ['CPNS 2026', 'Tips Ujian', 'CAT BKN', 'Manajemen Waktu'],
    metaTitle: 'Strategi Passing Grade CPNS SKD 2026 | Panduan SimulasiTest',
    metaDescription: 'Tips praktis membagi waktu dan strategi menjawab 110 soal SKD CPNS 2026 untuk mengamankan nilai di atas ambang batas resmi.',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'art-2',
    slug: 'metode-item-response-theory-utbk-snbt',
    title: 'Mengenal Sistem Penilaian IRT UTBK-SNBT: Mengapa Jawaban Benar Berbeda Bobot?',
    summary: 'Memahami cara kerja Item Response Theory (IRT) dalam menentukan skor akhir UTBK dan mengapa menjawab soal dengan tingkat kesulitan tinggi sangat berdampak.',
    content: `Sejak era SNBT modern, panitia SNPMB menerapkan metode penilaian Item Response Theory (IRT) 3-Parameter. Berbeda dengan penilaian klasik di mana semua butir dinilai setara, IRT menilai bobot soal berdasarkan performa seluruh peserta ujian.

Karakteristik Utama Penilaian IRT:
1. Tahap Pertama: Seluruh jawaban benar dan salah diperiksa secara objektif.
2. Tahap Kedua: Sistem menghitung tingkat kesukaran setiap butir soal berdasarkan persentase peserta yang mampu menjawab benar.
3. Tahap Ketiga: Soal yang jarang dijawab benar oleh peserta lain akan bernilai bobot lebih tinggi dibandingkan soal yang dijawab benar oleh hampir seluruh peserta.

Tips Praktis:
Fokuslah memahami konsep fundamental daripada sekadar menghafal rumus cepat, karena variasi soal analitis berbobot tinggi membutuhkan penalaran berlapis.`,
    category: 'Masuk Kampus',
    readTimeMinutes: 6,
    publishedAt: '2026-02-27',
    author: 'Fajar Nugroho, S.Si., M.Pd.',
    tags: ['UTBK 2026', 'SNBT', 'Sistem IRT', 'Strategi Belajar'],
    metaTitle: 'Panduan Penilaian IRT UTBK-SNBT 2026 | SimulasiTest',
    metaDescription: 'Pelajari kalkulasi bobot soal berbasis Item Response Theory pada UTBK SNBT agar strategi belajar lebih tepat sasaran.',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'art-3',
    slug: 'rahasia-lulus-tes-bakat-skolastik-lpdp',
    title: 'Kunci Sukses Menghadapi Tes Bakat Skolastik (TBS) Beasiswa LPDP',
    summary: 'Bagaimana membiasakan diri dengan pola penalaran verbal kritis, interpretasi grafik multidimensi, dan pemecahan masalah logis.',
    content: `Tes Bakat Skolastik (TBS) merupakan gerbang penentu kelolosan menuju tahap wawancara substantif Beasiswa LPDP. Standar seleksi ini menguji kapabilitas analitis calon awardee jenjang master dan doktor.

Tiga Pilar TBS LPDP:
1. Penalaran Verbal: Menguji kecepatan menemukan argumen tersirat, premis utama, dan silogisme dalam teks ilmiah panjang.
2. Penalaran Numerik: Menguji kemampuan menganalisis perbandingan, rasio, serta tren dalam diagram batang dan lingkaran tanpa kalkulator.
3. Pemecahan Masalah: Simulasi studi kasus kebijakan atau operasional yang menuntut pengambilan keputusan terstruktur.

Latihan berkala dengan simulasi bertimer penuh akan melatih ketahanan mental berpikir di bawah tekanan waktu.`,
    category: 'Beasiswa',
    readTimeMinutes: 5,
    publishedAt: '2026-02-20',
    author: 'Dr. Ilham Ramadhan',
    tags: ['LPDP', 'Beasiswa Magister', 'TBS', 'Skolastik'],
    metaTitle: 'Tips Tes Bakat Skolastik LPDP 2026 | SimulasiTest',
    metaDescription: 'Langkah persiapan menghadapi TBS LPDP dengan latihan soal penalaran kritis dan analisis grafik.',
    imageUrl: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'art-4',
    slug: 'membedah-tes-core-values-akhlak-bumn',
    title: 'Membedah Tes Core Values AKHLAK: Panduan Jawaban Perilaku Rekrutmen BUMN',
    summary: 'Memahami definisi operasional Amanah, Kompeten, Harmonis, Loyal, Adaptif, dan Kolaboratif dalam situasi kerja nyata.',
    content: `Rekrutmen Bersama BUMN tidak hanya menguji kecerdasan kognitif lewat TKD, namun juga keselarasan budaya kerja melalui tes AKHLAK.

Penerapan Nilai dalam Soal Situasional:
- Amanah: Selalu mengutamakan integritas dan transparansi, menolak konflik kepentingan.
- Kompeten: Bersemangat meningkatkan keahlian dan membantu rekan berkembang.
- Harmonis: Menghargai perbedaan latar belakang dan menciptakan suasana kerja kondusif.
- Loyal: Mengutamakan kepentingan bangsa dan perusahaan di atas kepentingan ego sektoral.
- Adaptif: Proaktif berinovasi dan menyambut perubahan teknologi.
- Kolaboratif: Mendorong kerja sama lintas divisi untuk menciptakan nilai tambah.`,
    category: 'Kerja & BUMN',
    readTimeMinutes: 4,
    publishedAt: '2026-02-15',
    author: 'Maya Sartika, M.Psi.',
    tags: ['BUMN 2026', 'AKHLAK', 'Psikotes Kerja', 'Wawancara'],
    metaTitle: 'Panduan Soal Core Values AKHLAK BUMN | SimulasiTest',
    metaDescription: 'Analisis soal situasional dan kunci perilaku penilaian Core Values AKHLAK pada Rekrutmen Bersama BUMN.',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'art-5',
    slug: 'cara-mengatasi-mental-blank-saat-ujian-online',
    title: 'Cara Mengatasi "Mental Blank" dan Kecemasan Saat Berhadapan dengan Timer Ujian',
    summary: 'Teknik pernapasan taktis 4-4-4, grounding fisiologis, dan trik memecah fokus agar konsentrasi kembali tajam.',
    content: `Pernahkah Anda menatap layar ujian selama beberapa puluh detik namun kalimat soal terasa sama sekali tidak terbaca oleh otak? Kondisi ini lazim disebut cognitive freeze atau mental blank.

Cara Mengatasinya dalam 30 Detik:
1. Alihkan Pandangan Sejenak: Pejamkan mata atau pandang sudut meja selama 5 detik untuk memutus stimulasi berlebih dari monitor.
2. Box Breathing 4-4-4: Tarik napas 4 hitungan, tahan 4 hitungan, buang perlahan 4 hitungan. Ini secara biologis menurunkan lonjakan detak jantung akibat hormon kortisol.
3. Lewati Soal Tersebut: Klik tombol "Berikutnya" dan kerjakan satu soal sederhana yang Anda yakini jawabannya. Keberhasilan kecil akan mengembalikan dopamin dan fokus kognitif.`,
    category: 'Tips & Psikologi',
    readTimeMinutes: 4,
    publishedAt: '2026-02-10',
    author: 'Tim Psikologi SimulasiTest',
    tags: ['Mindset', 'Kecemasan Ujian', 'Fokus', 'Produktivitas'],
    metaTitle: 'Mengatasi Mental Blank Saat Ujian CBT | SimulasiTest',
    metaDescription: 'Teknik psikologis cepat untuk meredakan gugup dan mengembalikan konsentrasi saat timer ujian online berjalan.',
    imageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'art-6',
    slug: 'panduan-efektif-review-pembahasan-tryout',
    title: 'Jangan Hanya Lihat Nilai: Panduan Menjadikan Pembahasan Tryout Senjata Utama',
    summary: 'Bagaimana membuat jurnal kekeliruan (error log), mengidentifikasi miskonsepsi konsep, dan menjadwalkan repetisi materi lemah.',
    content: `Banyak peserta tryout merasa telah belajar keras hanya karena sering mengerjakan tes, namun nilai mereka cenderung stagnan di angka yang sama. Kesalahannya ada pada tahap pasca-tryout: mereka mengabaikan pembahasan.

Tiga Langkah Emas Pasca Simulasi:
1. Kategorikan Penyebab Salah: Apakah karena kurang teliti membaca soal, tidak tahu konsep rumus, atau kehabisan waktu?
2. Buat Catatan Miskonsepsi: Tuliskan satu kalimat ringkas mengapa opsi Anda keliru dan mengapa opsi kunci jawaban adalah yang paling valid.
3. Re-test Soal yang Salah 3 Hari Kemudian: Kerjakan kembali nomor-nomor yang sebelumnya keliru untuk memastikan memori konsep telah terbentuk secara permanen di otak Anda.`,
    category: 'Metode Belajar',
    readTimeMinutes: 5,
    publishedAt: '2026-02-05',
    author: 'Tim Kurikulum SimulasiTest',
    tags: ['Evaluasi Belajar', 'Pembahasan Soal', 'Error Log', 'Retensi Memori'],
    metaTitle: 'Cara Efektif Mereview Pembahasan Tryout | SimulasiTest',
    metaDescription: 'Panduan memaksimalkan fitur pembahasan dan analisis materi kuat/lemah agar skor simulasi terus meningkat konsisten.',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80'
  }
];

export const INITIAL_LEADS: LeadPartner[] = [
  {
    id: 'lead-1',
    institutionName: 'Bimbel Prestasi Mandiri Bandung',
    contactPerson: 'Drs. Hendro Wibisono',
    email: 'hendro@prestasimandiri.sch.id',
    phone: '081223344556',
    institutionType: 'bimbel',
    estimatedStudents: 450,
    message: 'Kami ingin menyelenggarakan simulasi akbar SNBT serentak untuk 450 siswa kelas 12 cabang Bandung dan Cimahi.',
    status: 'baru',
    createdAt: '2026-03-02 11:20:00'
  },
  {
    id: 'lead-2',
    institutionName: 'SMA Negeri 3 Nusantara',
    contactPerson: 'Ibu Ratna Dewi, M.Pd.',
    email: 'ratna.dewi@sman3nusantara.sch.id',
    phone: '081399887711',
    institutionType: 'sekolah',
    estimatedStudents: 320,
    message: 'Membutuhkan platform tryout online untuk persiapan pemantapan asesmen akhir semester dan UTBK.',
    status: 'dihubungi',
    createdAt: '2026-02-28 09:45:00'
  },
  {
    id: 'lead-3',
    institutionName: 'Pusat Pelatihan Karir & Talenta Muda',
    contactPerson: 'Kevin Pratama, S.E.',
    email: 'kevin@talenta-muda.co.id',
    phone: '085711223344',
    institutionType: 'perusahaan',
    estimatedStudents: 150,
    message: 'Tertarik menggunakan modul psikotes kerja dan TKD untuk program bootcamp kesiapan kerja lulusan baru.',
    status: 'proses',
    createdAt: '2026-02-25 15:10:00'
  }
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-1',
    ticketNumber: 'TCK-20260301-01',
    userName: 'Budi Pratama',
    userEmail: 'budi.member@simulasitest.id',
    subject: 'Pertanyaan seputar masa aktif paket tryout setelah dibeli',
    message: 'Halo admin, apakah masa aktif 30 hari dihitung sejak tanggal pembelian atau sejak pertama kali saya menekan tombol Mulai Ujian?',
    priority: 'rendah',
    status: 'resolved',
    createdAt: '2026-03-01 14:00:00'
  },
  {
    id: 'tkt-2',
    ticketNumber: 'TCK-20260303-04',
    userName: 'Dewi Lestari',
    userEmail: 'dewi.lestari@ugm.ac.id',
    subject: 'Konfirmasi bonus poin transaksi Paket Pro',
    message: 'Saya sudah top up via QRIS dan saldo bertambah, apakah bonus 15 poin masuk ke riwayat ledger terpisah?',
    priority: 'sedang',
    status: 'resolved',
    createdAt: '2026-03-03 10:15:00'
  }
];
