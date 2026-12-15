import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Clock, Check } from "lucide-react";
import {
  fetchAnimals,
  fetchSchedules,
  fetchReminderStates,
  snoozeReminder,
  dismissReminder,
} from "../services/bestiaService";
import { buildReminders, formatDateTime } from "../utils/dateHelpers";
import { TASK_LABELS } from "../constants/bestia";
import { btnSecondary } from "../components/common/ui";
import { navigate } from "../utils/router";

export const RemindersPage = ({ profile, showToast }) => {
  const [animals, setAnimals] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [animalRows, scheduleRows, stateRows] = await Promise.all([
        fetchAnimals(),
        fetchSchedules(),
        fetchReminderStates(),
      ]);
      setAnimals(animalRows);
      setSchedules(scheduleRows);
      setStates(stateRows);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const reminders = useMemo(
    () => buildReminders(animals, schedules, states, profile.timezone),
    [animals, schedules, states, profile.timezone],
  );

  const snooze = async (item, days) => {
    setBusy(`${item.animal.id}-${item.taskType}`);
    try {
      await snoozeReminder(item.animal.id, item.taskType, days);
      showToast(`Ditunda ${days} hari.`);
      await load();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusy("");
    }
  };

  const dismiss = async (item) => {
    setBusy(`${item.animal.id}-${item.taskType}`);
    try {
      await dismissReminder(item.animal.id, item.taskType);
      showToast("Ditandai sudah dilihat.", "info");
      await load();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bell className="w-6 h-6 text-emerald-600" /> Pengingat
        </h1>
        <p className="text-sm text-slate-500">
          {reminders.length} tugas jatuh tempo · email ringkasan{" "}
          {profile.email_reminders ? "aktif" : "nonaktif"}.
        </p>
      </div>

      {reminders.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">
            Semua perawatan sudah terkendali
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
            Tugas muncul di sini saat interval jadwal hewan terlewati. Atur interval
            di detail hewan.
          </p>
          <button
            className={`${btnSecondary} mt-5`}
            onClick={() => navigate("/pengaturan")}
          >
            Atur pengingat email
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-sm text-slate-500">
          Memuat pengingat...
        </div>
      ) : (
        <div className="space-y-3">
          {reminders.map((item) => {
            const key = `${item.animal.id}-${item.taskType}`;
            return (
              <div
                key={key}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">
                      {item.animal.name}
                    </span>
                    <span className="text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                      {TASK_LABELS[item.taskType]}
                    </span>
                    <span className="text-[11px] text-rose-600 font-medium">
                      {item.overdue === 0
                        ? "jatuh tempo hari ini"
                        : `telat ${item.overdue} hari`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Terakhir: {formatDateTime(item.last, profile.timezone)} · setiap{" "}
                    {item.intervalDays} hari
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 mr-1">Tunda:</span>
                  {[1, 3, 7].map((days) => (
                    <button
                      key={days}
                      disabled={busy === key}
                      onClick={() => snooze(item, days)}
                      className="px-2 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer disabled:opacity-50"
                    >
                      {days}h
                    </button>
                  ))}
                  <button
                    disabled={busy === key}
                    onClick={() => dismiss(item)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
                  >
                    Sudah dilihat
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
