import { useCallback, useEffect, useState } from 'react';
import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { AppUpdate, AppUpdateAvailability } from '@capawesome/capacitor-app-update';

/**
 * Mise à jour obligatoire : dès que Google Play propose une version plus récente,
 * l'application est bloquée jusqu'à l'installation. Hors connexion, ou installée
 * hors Play, la vérification échoue et l'application reste utilisable.
 */
export default function UpdateGate() {
  const [required, setRequired] = useState(false);

  const check = useCallback(async () => {
    try {
      const info = await AppUpdate.getAppUpdateInfo();
      const needed = info.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE
        || info.updateAvailability === AppUpdateAvailability.UPDATE_IN_PROGRESS;
      setRequired(needed);
      if (needed && info.immediateUpdateAllowed) await AppUpdate.performImmediateUpdate();
    } catch {
      // Vérification impossible : on ne bloque pas la consultation.
    }
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void check();
    const sub = NativeApp.addListener('resume', () => void check());
    return () => { void sub.then((s) => s.remove()); };
  }, [check]);

  if (!required) return null;
  return (
    <div dir="rtl" role="alertdialog" aria-modal="true" className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-white p-8 text-center">
      <h1 className="text-xl font-bold text-slate-800">تحديث إلزامي</h1>
      <p className="text-sm text-slate-600 leading-7">تتوفر نسخة جديدة من التطبيق. يرجى التحديث لمواصلة الاستعمال.</p>
      <button type="button" onClick={() => void AppUpdate.openAppStore()} className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium">
        تحديث الآن
      </button>
    </div>
  );
}
