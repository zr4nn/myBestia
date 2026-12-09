import pool from '../config/database.js';

// Format datetime MySQL -> format input HTML (YYYY-MM-DDTHH:mm)
const formatDateTime = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

// Format date MySQL -> YYYY-MM-DD
const formatDateOnly = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const mapAnimalRow = (row, logs) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  species: row.species,
  enclosure: row.enclosure || '',
  age: row.age || '',
  gender: row.gender || 'Unsexed',
  status: row.status || 'Sehat',
  lastFed: formatDateTime(row.last_fed),
  feedQuantity: row.feed_quantity || '',
  lastSubstrateChange: formatDateOnly(row.last_substrate_change),
  substrateType: row.substrate_type || '',
  notes: row.notes || '',
  history: logs
    .filter((l) => l.animal_id === row.id)
    .map((l) => ({
      id: l.id,
      type: l.type,
      date: formatDateTime(l.date),
      detail: l.detail,
      note: l.note || '',
    })),
});

// GET /api/animals
export const getAllAnimals = async (req, res) => {
  try {
    const [animals] = await pool.query('SELECT * FROM animals ORDER BY id DESC');
    const [logs] = await pool.query('SELECT * FROM care_logs ORDER BY date DESC, id DESC');
    res.json(animals.map((a) => mapAnimalRow(a, logs)));
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat data hewan', error: error.message });
  }
};

// POST /api/animals
export const createAnimal = async (req, res) => {
  const {
    name,
    category,
    species,
    enclosure,
    age,
    gender,
    status,
    lastFed,
    feedQuantity,
    lastSubstrateChange,
    substrateType,
    notes,
  } = req.body;

  if (!name || !species) {
    return res.status(400).json({ message: 'Nama dan spesies wajib diisi' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO animals 
      (name, category, species, enclosure, age, gender, status, last_fed, feed_quantity, last_substrate_change, substrate_type, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        category || 'Tarantula / Arachnid',
        species,
        enclosure || null,
        age || null,
        gender || 'Unsexed',
        status || 'Sehat',
        lastFed || null,
        feedQuantity || null,
        lastSubstrateChange || null,
        substrateType || null,
        notes || null,
      ]
    );

    const animalId = result.insertId;

    if (lastFed && feedQuantity) {
      await conn.query(
        `INSERT INTO care_logs (animal_id, type, date, detail, note) VALUES (?, 'feed', ?, ?, ?)`,
        [animalId, lastFed, feedQuantity, 'Catatan pakan awal saat registrasi']
      );
    }

    if (lastSubstrateChange) {
      await conn.query(
        `INSERT INTO care_logs (animal_id, type, date, detail, note) VALUES (?, 'substrate', ?, ?, ?)`,
        [
          animalId,
          `${lastSubstrateChange} 09:00:00`,
          substrateType || 'Substrate awal',
          'Catatan substrate awal saat registrasi',
        ]
      );
    }

    await conn.commit();
    res.status(201).json({ id: animalId, message: 'Hewan berhasil ditambahkan' });
  } catch (error) {
    await conn.rollback();
    res.status(500).json({ message: 'Gagal menyimpan hewan', error: error.message });
  } finally {
    conn.release();
  }
};

// PUT /api/animals/:id
export const updateAnimal = async (req, res) => {
  const { id } = req.params;
  const {
    name,
    category,
    species,
    enclosure,
    age,
    gender,
    status,
    lastFed,
    feedQuantity,
    lastSubstrateChange,
    substrateType,
    notes,
  } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE animals SET 
        name = ?, category = ?, species = ?, enclosure = ?, age = ?, gender = ?, 
        status = ?, last_fed = ?, feed_quantity = ?, last_substrate_change = ?, 
        substrate_type = ?, notes = ?
       WHERE id = ?`,
      [
        name,
        category,
        species,
        enclosure || null,
        age || null,
        gender || 'Unsexed',
        status || 'Sehat',
        lastFed || null,
        feedQuantity || null,
        lastSubstrateChange || null,
        substrateType || null,
        notes || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hewan tidak ditemukan' });
    }
    res.json({ message: 'Profil hewan berhasil diperbarui' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui hewan', error: error.message });
  }
};

// DELETE /api/animals/:id
export const deleteAnimal = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM animals WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hewan tidak ditemukan' });
    }
    res.json({ message: 'Data hewan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus hewan', error: error.message });
  }
};

// POST /api/animals/:id/quick-log
export const createQuickLog = async (req, res) => {
  const { id } = req.params;
  const { type, date, detail, note } = req.body;

  if (!type || !date || !detail) {
    return res.status(400).json({ message: 'Tipe, tanggal, dan detail wajib diisi' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO care_logs (animal_id, type, date, detail, note) VALUES (?, ?, ?, ?, ?)`,
      [id, type, date, detail, note || null]
    );

    if (type === 'feed') {
      await conn.query(
        `UPDATE animals SET last_fed = ?, feed_quantity = ? WHERE id = ?`,
        [date, detail, id]
      );
    } else if (type === 'substrate') {
      const dateOnly = date.split('T')[0];
      await conn.query(
        `UPDATE animals SET last_substrate_change = ?, substrate_type = ? WHERE id = ?`,
        [dateOnly, detail, id]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Log perawatan berhasil dicatat' });
  } catch (error) {
    await conn.rollback();
    res.status(500).json({ message: 'Gagal mencatat log', error: error.message });
  } finally {
    conn.release();
  }
};

// POST /api/animals/seed - Muat 5 data contoh
export const seedSampleAnimals = async (req, res) => {
  const relDateTime = (daysAgo, time) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.toISOString().split('T')[0]} ${time}:00`;
  };
  const relDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const samples = [
    {
      name: 'Chaco',
      category: 'Tarantula / Arachnid',
      species: 'Grammostola pulchripes (Chaco Golden Knee)',
      enclosure: 'Rak A1 • Terarium Akrilik 25x25',
      age: 'Juvenile (8 cm DLS)',
      gender: 'Betina (Female)',
      status: 'Sehat',
      lastFed: relDateTime(3, '20:15'),
      feedQuantity: '2 ekor kecoa dubia medium',
      lastSubstrateChange: relDate(24),
      substrateType: 'Cocopeat + Vermiculite lembap',
      notes: 'Sangat jinak dan rakus. Water dish selalu diisi ulang tiap 3 hari. Terakhir molt bulan lalu.',
      logs: [
        { type: 'feed', date: relDateTime(3, '20:15'), detail: '2 ekor kecoa dubia medium', note: 'Langsung disambar dalam hitungan detik' },
        { type: 'feed', date: relDateTime(10, '19:40'), detail: '3 ekor ulat hongkong', note: 'Nafsu makan bagus' },
        { type: 'substrate', date: relDateTime(24, '10:00'), detail: 'Cocopeat + Vermiculite lembap', note: 'Ganti total substrate baru & bersihkan water dish' },
      ],
    },
    {
      name: 'Obito',
      category: 'Tarantula / Arachnid',
      species: 'Pterinochilus murinus (OBT)',
      enclosure: 'Rak A3 • Enclosure Tinggi 20x30',
      age: 'Sub-Adult (10 cm DLS)',
      gender: 'Unsexed',
      status: 'Premolt / Shedding',
      lastFed: relDateTime(14, '21:00'),
      feedQuantity: '1 ekor jangkrik dewasa (ditolak)',
      lastSubstrateChange: relDate(45),
      substrateType: 'Cocopeat kering + ranting jati',
      notes: 'Abdomen terlihat sangat gelap dan mengkilap, sedang membuat web mat tebal di pojok kandang. Jangan beri makan dulu sampai selesai molt!',
      logs: [
        { type: 'feed', date: relDateTime(14, '21:00'), detail: '1 ekor jangkrik dewasa (ditolak)', note: 'Pakan diangkat kembali karena tanda premolt' },
        { type: 'substrate', date: relDateTime(45, '14:30'), detail: 'Cocopeat kering + ranting jati', note: 'Setup rehouse ke kandang baru' },
      ],
    },
    {
      name: 'Yuzu',
      category: 'Reptil',
      species: 'Eublepharis macularius (Leopard Gecko - Tangerine)',
      enclosure: 'Rak B1 • Gex Medium + Under Tank Heater',
      age: '1.5 Tahun',
      gender: 'Betina (Female)',
      status: 'Sehat',
      lastFed: relDateTime(1, '18:30'),
      feedQuantity: '5 ekor ulat hongkong + dusting kalsium D3',
      lastSubstrateChange: relDate(6),
      substrateType: 'Dolomite sand / Paper towel area lembap',
      notes: 'Suhu warm hide dijaga 31°C. Moist hide disemprot tiap pagi agar lembap.',
      logs: [
        { type: 'feed', date: relDateTime(1, '18:30'), detail: '5 ekor ulat hongkong + dusting kalsium D3', note: 'Habis semua, pup normal' },
        { type: 'substrate', date: relDateTime(6, '09:15'), detail: 'Paper towel & cocopeat moist hide', note: 'Ganti alas rutin mingguan' },
      ],
    },
    {
      name: 'Koloni Dairy Cow',
      category: 'Isopod / Invertebrata',
      species: 'Porcellio laevis "Dairy Cow"',
      enclosure: 'Rak C2 • Kontainer Ventilasi 15L',
      age: 'Koloni (~60 ekor)',
      gender: 'Koloni',
      status: 'Sehat',
      lastFed: relDateTime(0, '08:30'),
      feedQuantity: '1 potong wortel + taburan pelet udang & cuttlebone',
      lastSubstrateChange: relDate(35),
      substrateType: 'Flake soil, humus daun ketapang & sphagnum moss',
      notes: 'Koloni berkembang biak sangat cepat, banyak mancae (anakan) terlihat di bawah kulit kayu.',
      logs: [
        { type: 'feed', date: relDateTime(0, '08:30'), detail: '1 potong wortel + taburan pelet udang & cuttlebone', note: 'Misting sisi lembap sphagnum moss' },
        { type: 'substrate', date: relDateTime(35, '16:00'), detail: 'Top-up flake soil & daun ketapang kering', note: 'Penambahan nutrisi organik' },
      ],
    },
    {
      name: 'Mochi',
      category: 'Hewan Rumahan',
      species: 'Felis catus (Kucing Domestik / Calico)',
      enclosure: 'Indoor Rumah • Litter Box Ruang Belakang',
      age: '3 Tahun',
      gender: 'Betina (Female)',
      status: 'Sehat',
      lastFed: relDateTime(0, '07:15'),
      feedQuantity: '1 sachet wet food tuna + 40g dry food',
      lastSubstrateChange: relDate(4),
      substrateType: 'Pasir kucing tofu wangi green tea',
      notes: 'Steril & vaksin lengkap. Jadwal makan 2x sehari (pagi & malam).',
      logs: [
        { type: 'feed', date: relDateTime(0, '07:15'), detail: '1 sachet wet food tuna + 40g dry food', note: 'Sarapan pagi habis bersih' },
        { type: 'substrate', date: relDateTime(4, '17:00'), detail: 'Pasir kucing tofu wangi green tea', note: 'Cuci litter box dan isi pasir baru full' },
      ],
    },
  ];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM care_logs');
    await conn.query('DELETE FROM animals');

    for (const s of samples) {
      const [resInsert] = await conn.query(
        `INSERT INTO animals 
        (name, category, species, enclosure, age, gender, status, last_fed, feed_quantity, last_substrate_change, substrate_type, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.name,
          s.category,
          s.species,
          s.enclosure,
          s.age,
          s.gender,
          s.status,
          s.lastFed,
          s.feedQuantity,
          s.lastSubstrateChange,
          s.substrateType,
          s.notes,
        ]
      );
      for (const log of s.logs) {
        await conn.query(
          `INSERT INTO care_logs (animal_id, type, date, detail, note) VALUES (?, ?, ?, ?, ?)`,
          [resInsert.insertId, log.type, log.date, log.detail, log.note]
        );
      }
    }

    await conn.commit();
    res.json({ message: 'Data contoh berhasil dimuat ke MySQL' });
  } catch (error) {
    await conn.rollback();
    res.status(500).json({ message: 'Gagal memuat data contoh', error: error.message });
  } finally {
    conn.release();
  }
};