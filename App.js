import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from './theme';

const KUNCI = 'daftar-tugas';
const FILTERS = [
  { id: 'semua', label: 'Semua' },
  { id: 'aktif', label: 'Belum selesai' },
  { id: 'selesai', label: 'Selesai' },
];

export default function App() {
  const [teks, setTeks] = useState('');
  const [tugas, setTugas] = useState([]);
  const [siap, setSiap] = useState(false);
  const [filterAktif, setFilterAktif] = useState('semua');
  const [pencarian, setPencarian] = useState('');
  const [tugasEdit, setTugasEdit] = useState(null);
  const [teksEdit, setTeksEdit] = useState('');
  const inputEditRef = useRef(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) setTugas(JSON.parse(data));
      } catch (e) {
        console.log('Gagal memuat data', e);
      }
      setSiap(true);
    }
    muat();
  }, []);

  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify(tugas)).catch((e) =>
      console.log('Gagal menyimpan data', e)
    );
  }, [tugas, siap]);

  const statistik = useMemo(() => {
    const selesai = tugas.filter((item) => item.selesai).length;
    const aktif = tugas.length - selesai;
    const prioritas = tugas.filter((item) => item.prioritas && !item.selesai).length;
    return {
      total: tugas.length,
      aktif,
      selesai,
      prioritas,
      persentase: tugas.length === 0 ? 0 : Math.round((selesai / tugas.length) * 100),
    };
  }, [tugas]);

  const tugasTerfilter = useMemo(() => {
    const kueri = pencarian.trim().toLocaleLowerCase('id-ID');
    return tugas.filter((item) => {
      const cocokStatus = filterAktif === 'aktif' ? !item.selesai : filterAktif === 'selesai' ? item.selesai : true;
      return cocokStatus && (!kueri || item.judul.toLocaleLowerCase('id-ID').includes(kueri));
    });
  }, [filterAktif, pencarian, tugas]);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: statistik.persentase,
      duration: 420,
      useNativeDriver: false,
    }).start();
  }, [progressAnim, statistik.persentase]);

  const lebarProgres = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  function tambah() {
    const bersih = teks.trim();
    if (!bersih) return;
    const baru = { id: Date.now().toString(), judul: bersih, selesai: false, prioritas: false };
    setTugas((sebelumnya) => [baru, ...sebelumnya]);
    setTeks('');
  }

  function centang(id) {
    setTugas((sebelumnya) =>
      sebelumnya.map((item) => (item.id === id ? { ...item, selesai: !item.selesai } : item))
    );
  }

  function togglePrioritas(id) {
    setTugas((sebelumnya) =>
      sebelumnya.map((item) => (item.id === id ? { ...item, prioritas: !item.prioritas } : item))
    );
  }

  function konfirmasiHapus(item) {
    Alert.alert(
      'Hapus tugas ini?',
      `“${item.judul}” akan dihapus secara permanen dari daftar tugas Anda.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => setTugas((sebelumnya) => sebelumnya.filter((tugasItem) => tugasItem.id !== item.id)),
        },
      ]
    );
  }

  function konfirmasiHapusSelesai() {
    if (statistik.selesai === 0) {
      Alert.alert('Tidak ada tugas selesai', 'Tugas yang sudah selesai akan muncul di sini.');
      return;
    }
    Alert.alert(
      'Hapus tugas selesai?',
      ` ${statistik.selesai} tugas selesai akan dihapus dari daftar Anda.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => setTugas((sebelumnya) => sebelumnya.filter((item) => !item.selesai)),
        },
      ]
    );
  }

  function mulaiEdit(item) {
    setTugasEdit(item);
    setTeksEdit(item.judul);
  }

  function simpanEdit() {
    const bersih = teksEdit.trim();
    if (!bersih || !tugasEdit) return;
    setTugas((sebelumnya) =>
      sebelumnya.map((item) => (item.id === tugasEdit.id ? { ...item, judul: bersih } : item))
    );
    setTugasEdit(null);
    setTeksEdit('');
  }

  function tutupEdit() {
    setTugasEdit(null);
    setTeksEdit('');
  }

  function renderTugas({ item }) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.judul}. Tahan untuk mengedit.`}
        delayLongPress={300}
        onLongPress={() => mulaiEdit(item)}
        style={({ pressed }) => [styles.kartuTugas, item.selesai && styles.kartuSelesai, pressed && styles.kartuDitekan]}
      >
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.selesai }}
          accessibilityLabel={item.selesai ? `Tandai ${item.judul} belum selesai` : `Tandai ${item.judul} selesai`}
          onPress={() => centang(item.id)}
          style={({ pressed }) => [styles.checkbox, item.selesai && styles.checkboxAktif, pressed && styles.checkboxDitekan]}
        >
          <Text style={styles.tandaCentang}>{item.selesai ? '✓' : ''}</Text>
        </Pressable>
        <View style={styles.kontenTugas}>
          <Text style={[styles.judulTugas, item.selesai && styles.judulTugasSelesai]}>{item.judul}</Text>
          {item.prioritas && !item.selesai ? <Text style={styles.labelPrioritas}>PRIORITAS</Text> : null}
          <Text style={styles.petunjukEdit}>Tahan untuk edit</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.prioritas ? `Hapus prioritas ${item.judul}` : `Tandai ${item.judul} sebagai prioritas`}
          accessibilityState={{ selected: Boolean(item.prioritas) }}
          onPress={() => togglePrioritas(item.id)}
          hitSlop={8}
          style={({ pressed }) => [styles.tombolPrioritas, item.prioritas && styles.tombolPrioritasAktif, pressed && styles.tombolHapusDitekan]}
        >
          <Text style={[styles.ikonPrioritas, item.prioritas && styles.ikonPrioritasAktif]}>{item.prioritas ? '★' : '☆'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hapus ${item.judul}`}
          onPress={() => konfirmasiHapus(item)}
          hitSlop={10}
          style={({ pressed }) => [styles.tombolHapus, pressed && styles.tombolHapusDitekan]}
        >
          <Text style={styles.ikonHapus}>×</Text>
        </Pressable>
      </Pressable>
    );
  }

  function renderHeader() {
    return (
      <>
        <View style={styles.hero}>
          <View pointerEvents="none" style={styles.heroGlow} />
          <View style={styles.heroEyebrow}>
            <View style={styles.heroDot} />
            <Text style={styles.heroEyebrowText}>RUANG PRODUKTIF ANDA</Text>
          </View>
          <Text style={styles.heroTitle}>My Tasks</Text>
          <Text style={styles.heroSubtitle}>Stay productive, stay focused.</Text>
          <View style={styles.heroFooter}>
            <Text style={styles.heroFooterText}>{statistik.aktif} hal menanti perhatian Anda</Text>
            <Text style={styles.heroArrow}>✦</Text>
          </View>
        </View>

        <View style={styles.dashboard}>
          <View style={styles.ringkasan}>
            <KartuStatistik label="Total" nilai={statistik.total} ikon="▤" warna={COLORS.primary} />
            <KartuStatistik label="Aktif" nilai={statistik.aktif} ikon="◷" warna={COLORS.primaryLight} />
            <KartuStatistik label="Selesai" nilai={statistik.selesai} ikon="✓" warna={COLORS.success} />
          </View>

          <View style={styles.kartuProgres}>
            <View style={styles.progresHeader}>
              <View>
                <Text style={styles.progresJudul}>Progres hari ini</Text>
                <Text style={styles.progresSubjudul}>Satu langkah kecil tetap berarti.</Text>
              </View>
              <Text style={styles.progresPersen}>{statistik.persentase}%</Text>
            </View>
            <View style={styles.latarBarProgres}>
              <Animated.View style={[styles.isiBarProgres, { width: lebarProgres }]} />
            </View>
            <Text style={styles.labelProgres}>{statistik.selesai} dari {statistik.total} tugas selesai</Text>
          </View>

          <View style={styles.judulDaftarBaris}>
            <View>
              <Text style={styles.judulDaftar}>Daftar tugas</Text>
              <Text style={styles.subjudulDaftar}>Atur langkah Anda, satu per satu</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={konfirmasiHapusSelesai}
              style={({ pressed }) => [styles.hapusSelesai, pressed && styles.hapusSelesaiDitekan]}
            >
              <Text style={styles.hapusSelesaiIkon}>⌫</Text>
              <Text style={styles.hapusSelesaiTeks}>Bersihkan</Text>
            </Pressable>
          </View>

          <View style={styles.filterBar}>
            {FILTERS.map((filter) => {
              const aktif = filterAktif === filter.id;
              const hitung = filter.id === 'semua' ? statistik.total : filter.id === 'aktif' ? statistik.aktif : statistik.selesai;
              return (
                <Pressable
                  key={filter.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: aktif }}
                  onPress={() => setFilterAktif(filter.id)}
                  style={({ pressed }) => [styles.filterTab, aktif && styles.filterAktif, pressed && styles.filterDitekan]}
                >
                  <Text style={[styles.filterLabel, aktif && styles.filterLabelAktif]}>{filter.label}</Text>
                  <View style={[styles.badgeFilter, aktif && styles.badgeFilterAktif]}>
                    <Text style={[styles.badgeFilterTeks, aktif && styles.badgeFilterTeksAktif]}>{hitung}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.barisPencarian}>
            <Text style={styles.ikonPencarian}>⌕</Text>
            <TextInput
              value={pencarian}
              onChangeText={setPencarian}
              placeholder="Cari tugas..."
              placeholderTextColor={COLORS.textMuted}
              returnKeyType="search"
              style={styles.inputPencarian}
              accessibilityLabel="Cari tugas"
            />
            {pencarian.length > 0 ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setPencarian('')} hitSlop={10}>
                <Text style={styles.hapusPencarian}>×</Text>
              </Pressable>
            ) : null}
          </View>
          <View style={styles.ringkasanPrioritas}>
            <Text style={styles.bintangPrioritas}>★</Text>
            <Text style={styles.teksRingkasanPrioritas}>{statistik.prioritas} tugas prioritas aktif</Text>
          </View>
        </View>
      </>
    );
  }

  function renderKosong() {
    const judul = pencarian.trim()
      ? 'Tugas tidak ditemukan'
      : filterAktif === 'aktif'
        ? 'Semua tugas beres!'
        : filterAktif === 'selesai'
          ? 'Belum ada yang selesai'
          : 'Daftar Anda masih kosong';
    return (
      <View style={styles.kosong}>
        <View style={styles.kosongIkonLingkaran}>
          <Text style={styles.kosongIkon}>{filterAktif === 'selesai' ? '✓' : '✦'}</Text>
        </View>
        <Text style={styles.kosongJudul}>{judul}</Text>
        <Text style={styles.kosongSubjudul}>{pencarian.trim() ? 'Coba kata kunci lain atau ubah filter Anda.' : 'Belum ada tugas. Yuk, mulai produktif!'}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FlatList
          data={tugasTerfilter}
          keyExtractor={(item) => item.id}
          renderItem={renderTugas}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderKosong}
          contentContainerStyle={styles.daftarKonten}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.composerWrap}>
          <View style={styles.composer}>
            <TextInput
              value={teks}
              onChangeText={setTeks}
              placeholder="Tulis tugas baru..."
              placeholderTextColor={COLORS.textMuted}
              returnKeyType="done"
              onSubmitEditing={tambah}
              style={styles.inputTugas}
              accessibilityLabel="Tulis tugas baru"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tambah tugas"
              onPress={tambah}
              style={({ pressed }) => [styles.tombolTambah, pressed && styles.tombolTambahDitekan]}
            >
              <Text style={styles.ikonTambah}>+</Text>
            </Pressable>
          </View>
          <Text style={styles.composerCaption}>Tekan + untuk menambahkan ke daftar Anda</Text>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={Boolean(tugasEdit)}
        transparent
        animationType="fade"
        onRequestClose={tutupEdit}
        onShow={() => setTimeout(() => inputEditRef.current?.focus(), 180)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalKartu}>
            <View style={styles.modalIkonLingkaran}>
              <Text style={styles.modalIkon}>✎</Text>
            </View>
            <Text style={styles.modalJudul}>Edit tugas</Text>
            <Text style={styles.modalSubjudul}>Sempurnakan rencana Anda berikutnya.</Text>
            <TextInput
              ref={inputEditRef}
              value={teksEdit}
              onChangeText={setTeksEdit}
              onSubmitEditing={simpanEdit}
              returnKeyType="done"
              selectTextOnFocus
              placeholder="Nama tugas"
              placeholderTextColor={COLORS.textMuted}
              style={styles.modalInput}
              accessibilityLabel="Nama tugas yang diedit"
            />
            <View style={styles.modalAksi}>
              <Pressable onPress={tutupEdit} style={({ pressed }) => [styles.tombolBatal, pressed && styles.modalTombolDitekan]}>
                <Text style={styles.tombolBatalTeks}>Batal</Text>
              </Pressable>
              <Pressable
                onPress={simpanEdit}
                disabled={!teksEdit.trim()}
                style={({ pressed }) => [styles.tombolSimpan, !teksEdit.trim() && styles.tombolSimpanNonaktif, pressed && styles.modalTombolDitekan]}
              >
                <Text style={styles.tombolSimpanTeks}>Simpan</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function KartuStatistik({ label, nilai, ikon, warna }) {
  return (
    <View style={styles.kartuStatistik}>
      <View style={[styles.statIkonLingkaran, { backgroundColor: warna === COLORS.success ? COLORS.successBg : COLORS.primaryTint }]}>
        <Text style={[styles.statIkon, { color: warna }]}>{ikon}</Text>
      </View>
      <Text style={styles.statNilai}>{nilai}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  daftarKonten: { paddingBottom: 14, flexGrow: 1 },
  hero: { backgroundColor: COLORS.primaryDark, minHeight: 224, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 23, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden' },
  heroGlow: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: COLORS.primary, opacity: 0.7, right: -80, top: -105 },
  heroEyebrow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  heroDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#E8B9C5', marginRight: 8 },
  heroEyebrowText: { color: '#E8C9D0', fontSize: 10, fontWeight: '700', letterSpacing: 1.7 },
  heroTitle: { color: COLORS.surface, fontSize: 35, fontWeight: '800', letterSpacing: -0.8 },
  heroSubtitle: { color: '#E9D7DC', fontSize: 14, marginTop: 4, letterSpacing: 0.1 },
  heroFooter: { marginTop: 24, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.24)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroFooterText: { color: '#F1E3E7', fontSize: 12, fontWeight: '500' },
  heroArrow: { color: '#E8B9C5', fontSize: 17 },
  dashboard: { paddingHorizontal: 20 },
  ringkasan: { flexDirection: 'row', gap: 10, marginTop: 18 },
  kartuStatistik: { flex: 1, minHeight: 112, alignItems: 'flex-start', justifyContent: 'center', paddingHorizontal: 13, paddingVertical: 13, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, elevation: 2, shadowColor: '#4A001F', shadowOpacity: 0.06, shadowRadius: 7, shadowOffset: { width: 0, height: 3 } },
  statIkonLingkaran: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statIkon: { fontSize: 15, fontWeight: '800' },
  statNilai: { color: COLORS.textPrimary, fontSize: 21, lineHeight: 25, fontWeight: '800' },
  statLabel: { color: COLORS.textSecondary, fontSize: 11, marginTop: 1, fontWeight: '600' },
  kartuProgres: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 16, marginTop: 14, elevation: 1, shadowColor: '#4A001F', shadowOpacity: 0.04, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  progresHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progresJudul: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  progresSubjudul: { color: COLORS.textSecondary, fontSize: 11, marginTop: 3 },
  progresPersen: { color: COLORS.primary, fontSize: 19, fontWeight: '800' },
  latarBarProgres: { height: 7, borderRadius: 5, backgroundColor: COLORS.primaryTint, marginTop: 15, overflow: 'hidden' },
  isiBarProgres: { height: '100%', borderRadius: 5, backgroundColor: COLORS.primaryLight },
  labelProgres: { color: COLORS.textMuted, fontSize: 10, marginTop: 8, fontWeight: '600' },
  judulDaftarBaris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 23, marginBottom: 13 },
  judulDaftar: { color: COLORS.textPrimary, fontSize: 19, fontWeight: '800' },
  subjudulDaftar: { color: COLORS.textSecondary, fontSize: 11, marginTop: 3 },
  hapusSelesai: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dangerBg, borderWidth: 1, borderColor: '#F7D9DD', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 11 },
  hapusSelesaiDitekan: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  hapusSelesaiIkon: { color: COLORS.danger, fontSize: 13, fontWeight: '700', marginRight: 5 },
  hapusSelesaiTeks: { color: COLORS.danger, fontSize: 10, fontWeight: '700' },
  filterBar: { flexDirection: 'row', backgroundColor: '#F0E9EC', borderRadius: 13, padding: 4, marginBottom: 13 },
  filterTab: { minHeight: 36, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: 10, paddingHorizontal: 4 },
  filterAktif: { backgroundColor: COLORS.primaryTint },
  filterDitekan: { opacity: 0.78 },
  filterLabel: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '600' },
  filterLabelAktif: { color: COLORS.primary, fontWeight: '800' },
  badgeFilter: { minWidth: 17, height: 17, paddingHorizontal: 4, borderRadius: 9, backgroundColor: '#E6DCE0', alignItems: 'center', justifyContent: 'center' },
  badgeFilterAktif: { backgroundColor: COLORS.surface },
  badgeFilterTeks: { color: COLORS.textSecondary, fontSize: 9, fontWeight: '700' },
  badgeFilterTeksAktif: { color: COLORS.primary },
  barisPencarian: { minHeight: 46, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 13, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 13 },
  ikonPencarian: { color: COLORS.textSecondary, fontSize: 22, marginRight: 8, lineHeight: 26 },
  inputPencarian: { flex: 1, color: COLORS.textPrimary, fontSize: 13, paddingVertical: 9 },
  hapusPencarian: { color: COLORS.textMuted, fontSize: 22, paddingLeft: 8 },
  ringkasanPrioritas: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginTop: 9, marginBottom: 4 },
  bintangPrioritas: { color: '#B47A29', fontSize: 12, marginRight: 6 },
  teksRingkasanPrioritas: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '600' },
  kartuTugas: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 10, padding: 14, minHeight: 78, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, elevation: 2, shadowColor: '#4A001F', shadowOpacity: 0.07, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  kartuSelesai: { backgroundColor: COLORS.surfaceCompleted, elevation: 0, shadowOpacity: 0 },
  kartuDitekan: { opacity: 0.88 },
  checkbox: { width: 23, height: 23, borderRadius: 8, borderWidth: 1.5, borderColor: '#C8ADB6', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  checkboxAktif: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  checkboxDitekan: { transform: [{ scale: 0.9 }] },
  tandaCentang: { color: COLORS.surface, fontSize: 14, lineHeight: 17, fontWeight: '800' },
  kontenTugas: { flex: 1, paddingVertical: 1 },
  judulTugas: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  judulTugasSelesai: { color: COLORS.textMuted, textDecorationLine: 'line-through' },
  labelPrioritas: { color: '#9A641F', backgroundColor: '#FBF1DF', alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 2, fontSize: 8, fontWeight: '800', letterSpacing: 0.5, marginTop: 4 },
  petunjukEdit: { color: COLORS.textMuted, fontSize: 9, marginTop: 4 },
  tombolPrioritas: { width: 32, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  tombolPrioritasAktif: { backgroundColor: '#FBF1DF' },
  ikonPrioritas: { color: COLORS.textMuted, fontSize: 21 },
  ikonPrioritasAktif: { color: '#B47A29' },
  tombolHapus: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginLeft: 8, backgroundColor: COLORS.dangerBg },
  tombolHapusDitekan: { backgroundColor: '#F8DDE1' },
  ikonHapus: { color: COLORS.danger, fontSize: 22, lineHeight: 25, fontWeight: '400' },
  kosong: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 25, paddingTop: 28, paddingBottom: 38 },
  kosongIkonLingkaran: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  kosongIkon: { color: COLORS.primary, fontSize: 24, fontWeight: '700' },
  kosongJudul: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '700' },
  kosongSubjudul: { color: COLORS.textSecondary, textAlign: 'center', fontSize: 12, marginTop: 6, lineHeight: 18 },
  composerWrap: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: Platform.OS === 'ios' ? 8 : 12, backgroundColor: COLORS.background, borderTopWidth: 1, borderTopColor: COLORS.border },
  composer: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingLeft: 16, paddingRight: 7, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, elevation: 3, shadowColor: '#4A001F', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  inputTugas: { flex: 1, color: COLORS.textPrimary, fontSize: 14, paddingVertical: 10 },
  tombolTambah: { width: 42, height: 42, borderRadius: 15, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  tombolTambahDitekan: { backgroundColor: COLORS.primaryDark, transform: [{ scale: 0.95 }] },
  ikonTambah: { color: COLORS.surface, fontSize: 27, lineHeight: 30, fontWeight: '400', marginTop: -2 },
  composerCaption: { color: COLORS.textMuted, textAlign: 'center', fontSize: 9, marginTop: 7 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(38,17,24,0.48)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalKartu: { width: '100%', maxWidth: 420, backgroundColor: COLORS.surface, borderRadius: 24, padding: 22, elevation: 12, shadowColor: '#261118', shadowOpacity: 0.2, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  modalIkonLingkaran: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  modalIkon: { color: COLORS.primary, fontSize: 21 },
  modalJudul: { color: COLORS.textPrimary, fontSize: 21, fontWeight: '800' },
  modalSubjudul: { color: COLORS.textSecondary, fontSize: 12, marginTop: 5, marginBottom: 18 },
  modalInput: { minHeight: 52, borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, color: COLORS.textPrimary, fontSize: 14, paddingHorizontal: 14, backgroundColor: '#FFFCFD' },
  modalAksi: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  tombolBatal: { minWidth: 88, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryTint },
  tombolBatalTeks: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  tombolSimpan: { minWidth: 100, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary },
  tombolSimpanNonaktif: { opacity: 0.45 },
  tombolSimpanTeks: { color: COLORS.surface, fontWeight: '700', fontSize: 13 },
  modalTombolDitekan: { opacity: 0.78 },
});
