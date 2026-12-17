import { useCallback, useEffect, useState } from "react";
import {
  Pencil,
  Archive,
  ArchiveRestore,
  Trash2,
  Camera,
  Star,
  Utensils,
  Sprout,
  Sparkles,
  History,
  FileText,
  Save,
} from "lucide-react";
import { useLookups, labelOf } from "../../context/LookupsContext";
import {
  fetchAnimalDetail,
  fetchLogs,
  uploadAnimalPhoto,
  setCoverPhoto,
  deleteAnimalPhoto,
  setAnimalArchived,
  deleteAnimal,
  saveSchedules,
} from "../../services/bestiaService";
import {
  formatDateTime,
  dueInfo,
  intervalFor,
  scheduleKey,
} from "../../utils/dateHelpers";
import {
  DEFAULT_INTERVALS,
  TASK_LABELS,
  MOLT_OUTCOMES,
  getMoltTerm,
} from "../../constants/bestia";
import {
  Modal,
  inputCls,
  btnPrimary,
  btnSecondary,
  btnDanger,
} from "../common/ui";
import { CategoryIcon } from "../common/CategoryIcon";
import { StatusBadge } from "../common/StatusBadge";
import { PhotoLightbox } from "../common/PhotoLightbox";

const LOG_LIMIT = 20;
const DATE_FIELD = { feeding: "fed_at", substrate: "changed_at", molt: "molted_at" };
const TASK_TABS = [
  ["feeding", "Pakan", Utensils],
  ["substrate", "Substrate", Sprout],
  ["molt", "Molt/Shed", Sparkles],
  ["notes", "Catatan", FileText],
];

const emptySchedule = () =>
  Object.fromEntries(
    Object.keys(DEFAULT_INTERVALS).map((task) => [
      task,
      { interval: DEFAULT_INTERVALS[task], enabled: true },
    ]),
  );

const scheduleFromRows = (rows) => {
  const base = emptySchedule();
  for (const row of rows) {
    base[row.task_type_code] = {
      interval: row.interval_days,
      enabled: row.enabled,
    };
  }
  return base;
};

export const AnimalDetailModal = ({
  open,
  animalId,
  archived = false,
  timezone,
  onClose,
  onChanged,
  onEdit,
  showToast,
}) => {
  const lookups = useLookups();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [section, setSection] = useState("info");
  const [tab, setTab] = useState("feeding");
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoCaption, setPhotoCaption] = useState("");
  const [busyPhoto, setBusyPhoto] = useState(false);
  const [scheduleForm, setScheduleForm] = useState(emptySchedule);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [deleteName, setDeleteName] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState(null);

  const loadDetail = useCallback(async () => {
    if (!animalId) return;
    setLoading(true);
    try {
      const data = await fetchAnimalDetail(animalId);
      setDetail(data);
      setScheduleForm(scheduleFromRows(data.schedules));
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [animalId, showToast]);

  useEffect(() => {
    if (!open) return;
    setSection("info");
    setTab("feeding");
    setLogs([]);
    setDeleteName("");
    loadDetail();
  }, [open, animalId, loadDetail]);

  const loadLogs = useCallback(
    async (reset) => {
      if (!animalId || !DATE_FIELD[tab]) return;
      setLogsLoading(true);
      try {
        const before = reset ? undefined : logs[logs.length - 1]?.[DATE_FIELD[tab]];
        const rows = await fetchLogs(animalId, tab, {
          limit: LOG_LIMIT,
          before,
        });
        setHasMore(rows.length === LOG_LIMIT);
        setLogs(reset ? rows : [...logs, ...rows]);
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        setLogsLoading(false);
      }
    },
    [animalId, tab, logs, showToast],
  );

  useEffect(() => {
    if (open && section === "history" && detail && DATE_FIELD[tab]) {
      loadLogs(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, section, detail?.animal?.id, tab]);

  const addPhoto = async () => {
    if (!photoFile) return;
    setBusyPhoto(true);
    try {
      await uploadAnimalPhoto(animalId, photoFile, { caption: photoCaption });
      setPhotoFile(null);
      setPhotoCaption("");
      await loadDetail();
      onChanged();
      showToast("Foto ditambahkan.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusyPhoto(false);
    }
  };

  const makeCover = async (photo) => {
    try {
      await setCoverPhoto(photo);
      await loadDetail();
      onChanged();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const removePhoto = async (photo) => {
    try {
      await deleteAnimalPhoto(photo);
      await loadDetail();
      onChanged();
      showToast("Foto dihapus.", "info");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const toggleArchive = async () => {
    try {
      await setAnimalArchived(animalId, !archived);
      showToast(archived ? "Hewan dipulihkan." : "Hewan diarsipkan.", "info");
      onChanged();
      onClose();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const permanentDelete = async () => {
    if (!detail) return;
    if (deleteName.trim() !== detail.animal.name) {
      showToast("Ketik nama hewan dengan tepat untuk konfirmasi.", "error");
      return;
    }
    setDeleting(true);
    try {
      await deleteAnimal(animalId);
      showToast("Hewan dihapus permanen.", "info");
      onChanged();
      onClose();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  const saveAllSchedules = async () => {
    setSavingSchedule(true);
    try {
      const rows = Object.keys(DEFAULT_INTERVALS).map((task) => ({
        task_type_code: task,
        interval_days: Math.min(
          365,
          Math.max(1, Number(scheduleForm[task].interval) || DEFAULT_INTERVALS[task]),
        ),
        enabled: scheduleForm[task].enabled,
      }));
      await saveSchedules(animalId, rows);
      await loadDetail();
      showToast("Jadwal disimpan.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSavingSchedule(false);
    }
  };

  const animal = detail?.animal;
  const schedulesMap = new Map(
    (detail?.schedules || []).map((s) => [
      scheduleKey(s.animal_id, s.task_type_code),
      s,
    ]),
  );
  const cover = detail?.photos?.find((p) => p.is_cover) || detail?.photos?.[0];

  const summary = animal
    ? [
        {
          key: "feeding",
          label: "Terakhir makan",
          icon: Utensils,
          last: animal.last_fed,
          text: animal.feed_summary,
        },
        {
          key: "substrate",
          label: "Terakhir substrate",
          icon: Sprout,
          last: animal.last_substrate_change,
          text: animal.substrate_summary,
        },
        {
          key: "molt_check",
          label: "Terakhir molting",
          icon: Sparkles,
          last: animal.last_molted,
          text: animal.molt_summary,
        },
      ]
    : [];

  const toneClass = {
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    slate: "bg-slate-100 text-slate-500 border-slate-200",
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={animal ? animal.name : "Detail hewan"}
      subtitle={animal ? `${animal.species} · ${animal.enclosure?.code_or_label || "Tanpa kandang"}` : ""}
      icon={CategoryIcon}
      footer={
        animal && (
          <>
            <button
              className={`${btnSecondary} mr-auto`}
              onClick={() => !archived && onEdit(animal)}
              type="button"
              style={archived ? { display: "none" } : undefined}
            >
              <Pencil className="w-4 h-4" /> Edit
            </button>
            <button className={btnSecondary} onClick={toggleArchive} type="button">
              {archived ? (
                <ArchiveRestore className="w-4 h-4" />
              ) : (
                <Archive className="w-4 h-4" />
              )}
              {archived ? "Pulihkan" : "Arsipkan"}
            </button>
            <button className={btnPrimary} onClick={onClose} type="button">
              Tutup
            </button>
          </>
        )
      }
    >
      {loading && !animal ? (
        <p className="py-10 text-center text-sm text-slate-500">Memuat detail...</p>
      ) : !animal ? (
        <p className="py-10 text-center text-sm text-slate-500">
          Data hewan tidak ditemukan.
        </p>
      ) : (
        <div className="space-y-5">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
            {[
              ["info", "Detail"],
              ["history", "Riwayat"],
              ["schedule", "Jadwal"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setSection(value)}
                className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                  section === value
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {section === "info" && (
            <>
          <div className="relative rounded-2xl overflow-hidden bg-slate-100 h-36 sm:h-48">
            {cover?.url ? (
              <img
                src={cover.url}
                alt={animal.name}
                loading="lazy"
                onClick={() =>
                  setPreview({ src: cover.url, alt: animal.name })
                }
                className="w-full h-full object-cover cursor-zoom-in"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-emerald-500 bg-emerald-50">
                <CategoryIcon category={animal.category_code} className="w-16 h-16" />
              </div>
            )}
            <div className="absolute bottom-2 left-2 flex items-center gap-2">
              <StatusBadge
                code={animal.status_code}
                label={labelOf(lookups.statuses, animal.status_code)}
              />
              <span className="text-[11px] font-medium bg-white/90 text-slate-700 px-2 py-0.5 rounded-full">
                {labelOf(lookups.categories, animal.category_code)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {summary.map(({ key, label, icon: Icon, last, text }) => {
              const interval = intervalFor(schedulesMap, animal.id, key);
              const info = dueInfo(last, interval, timezone, animal.created_at);
              return (
                <div
                  key={key}
                  className="bg-slate-50 border border-slate-200/70 rounded-xl p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1">
                      <Icon className="w-3.5 h-3.5" /> {label}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${toneClass[info.tone]}`}
                    >
                      {info.label}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 mt-1.5 truncate">
                    {text || "Belum dicatat"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {formatDateTime(last, timezone)}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              ["Usia / ukuran", animal.age_or_size || "-"],
              ["Gender", labelOf(lookups.genders, animal.gender_code)],
              ["Kandang", animal.enclosure?.code_or_label || "-"],
              [
                getMoltTerm(animal.category_code),
                animal.last_molted
                  ? formatDateTime(animal.last_molted, timezone, { withTime: false })
                  : "-",
              ],
            ].map(([label, value]) => (
              <div key={label} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 uppercase">{label}</p>
                <p className="text-xs font-semibold text-slate-800 truncate">{value}</p>
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-emerald-600" /> Galeri foto
              </h4>
              <span className="text-[11px] text-slate-400">
                {detail.photos.length} foto
              </span>
            </div>
            {detail.photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {detail.photos.map((photo) => (
                  <div key={photo.id} className="relative group rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={photo.url}
                      alt={photo.caption || animal.name}
                      loading="lazy"
                      onClick={() =>
                        setPreview({
                          src: photo.url,
                          alt: photo.caption || animal.name,
                        })
                      }
                      className="w-full h-24 object-cover cursor-zoom-in"
                    />
                    {photo.is_cover && (
                      <span className="absolute top-1 left-1 bg-emerald-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                        Cover
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-slate-900/60 px-1.5 py-1 flex items-center justify-between gap-1">
                      {!photo.is_cover && (
                        <button
                          onClick={() => makeCover(photo)}
                          title="Jadikan cover"
                          className="text-white/90 hover:text-white cursor-pointer"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => removePhoto(photo)}
                        title="Hapus foto"
                        className="text-white/90 hover:text-rose-300 cursor-pointer ml-auto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="text-xs text-slate-500 file:mr-2 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-700 file:cursor-pointer"
              />
              <input
                className={`${inputCls} sm:flex-1`}
                placeholder="Caption (opsional)"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
              />
              <button
                className={btnSecondary}
                onClick={addPhoto}
                disabled={!photoFile || busyPhoto}
                type="button"
              >
                {busyPhoto ? "Mengunggah..." : "Tambah"}
              </button>
            </div>
          </div>

            </>
          )}

          {section === "history" && (
            <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-emerald-600" /> Riwayat perawatan
            </h4>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-3 overflow-x-auto">
              {TASK_TABS.map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setTab(value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    tab === value
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-slate-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "notes" ? (
              <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3.5 text-sm text-slate-700">
                {animal.notes || "Tidak ada catatan khusus."}
              </div>
            ) : logs.length === 0 && !logsLoading ? (
              <p className="text-xs text-slate-400 italic py-5 text-center bg-slate-50 rounded-xl">
                Belum ada riwayat.
              </p>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => {
                  const date = log[DATE_FIELD[tab]];
                  if (tab === "feeding") {
                    return (
                      <LogRow
                        key={log.id}
                        icon={Utensils}
                        color="emerald"
                        title={[log.prey_type, log.quantity_text].filter(Boolean).join(" · ")}
                        date={formatDateTime(date, timezone)}
                        meta={[
                          labelOf(lookups.feedingResponses, log.response_code),
                          log.supplement ? `Suplemen: ${log.supplement}` : "",
                        ].filter(Boolean).join(" · ")}
                        note={log.note}
                      />
                    );
                  }
                  if (tab === "substrate") {
                    return (
                      <LogRow
                        key={log.id}
                        icon={Sprout}
                        color="teal"
                        title={log.substrate_mix}
                        date={formatDateTime(date, timezone)}
                        meta={labelOf(lookups.substrateActions, log.action_type_code)}
                        note={log.note}
                      />
                    );
                  }
                  return (
                    <LogRow
                      key={log.id}
                      icon={Sparkles}
                      color="purple"
                      title={`${labelOf(lookups.moltEvents, log.event_type_code)} · ${
                        MOLT_OUTCOMES.find((o) => o.code === log.outcome)?.label ||
                        log.outcome
                      }`}
                      date={formatDateTime(date, timezone)}
                      meta={[
                        log.size_before || log.size_after
                          ? `${log.size_before || "?"} → ${log.size_after || "?"}`
                          : "",
                        log.sex_result ? `Sex: ${log.sex_result}` : "",
                      ].filter(Boolean).join(" · ")}
                      note={log.note}
                    />
                  );
                })}
                {hasMore && (
                  <button
                    className={`${btnSecondary} w-full`}
                    onClick={() => loadLogs(false)}
                    disabled={logsLoading}
                  >
                    {logsLoading ? "Memuat..." : "Muat lebih banyak"}
                  </button>
                )}
              </div>
            )}
            </div>
          )}

          {section === "schedule" && (
            <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">
              Jadwal pengingat
            </h4>
            <div className="space-y-2">
              {Object.keys(DEFAULT_INTERVALS).map((task) => (
                <div key={task} className="flex items-center gap-3 bg-slate-50 rounded-xl px-3 py-2">
                  <span className="text-xs font-medium text-slate-700 w-28">
                    {TASK_LABELS[task]}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    className="w-20 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-sm"
                    value={scheduleForm[task].interval}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        [task]: { ...scheduleForm[task], interval: e.target.value },
                      })
                    }
                  />
                  <span className="text-xs text-slate-500">hari</span>
                  <label className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={scheduleForm[task].enabled}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          [task]: { ...scheduleForm[task], enabled: e.target.checked },
                        })
                      }
                    />
                    Aktif
                  </label>
                </div>
              ))}
            </div>
            <button
              className={`${btnSecondary} mt-2`}
              onClick={saveAllSchedules}
              disabled={savingSchedule}
              type="button"
            >
              <Save className="w-4 h-4" />
              {savingSchedule ? "Menyimpan..." : "Simpan jadwal"}
            </button>
            </div>
          )}

          {archived && (
            <div className="border border-rose-200 bg-rose-50/60 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-rose-700 uppercase flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5" /> Hapus permanen
              </h4>
              <p className="text-xs text-rose-700/80">
                Riwayat akan hilang. Ketik <strong>{animal.name}</strong> untuk
                konfirmasi.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  className={inputCls}
                  value={deleteName}
                  onChange={(e) => setDeleteName(e.target.value)}
                  placeholder={animal.name}
                />
                <button
                  className={btnDanger}
                  onClick={permanentDelete}
                  disabled={deleting || deleteName.trim() !== animal.name}
                  type="button"
                >
                  {deleting ? "Menghapus..." : "Hapus permanen"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <PhotoLightbox
        src={preview?.src}
        alt={preview?.alt || animal?.name}
        onClose={() => setPreview(null)}
      />
    </Modal>
  );
};

const LogRow = ({ icon: Icon, color, title, date, meta, note }) => {
  const colors = {
    emerald: "bg-emerald-100 text-emerald-700",
    teal: "bg-teal-100 text-teal-700",
    purple: "bg-purple-100 text-purple-700",
  };
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${colors[color]}`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <div className="flex-grow min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-slate-800 truncate">{title}</span>
          <span className="text-[11px] text-slate-400 shrink-0">{date}</span>
        </div>
        {meta && <p className="text-slate-500 mt-0.5">{meta}</p>}
        {note && <p className="text-slate-500 mt-0.5 italic">{note}</p>}
      </div>
    </div>
  );
};
