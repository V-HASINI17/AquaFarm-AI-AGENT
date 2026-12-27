import React, { useState } from 'react';
import { Bell, Check, MapPin, Mic } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  loadPermissions,
  savePermissions,
  setPermissionStatus,
  type DevicePermissions,
  type PermStatus,
} from '../utils/permissions';

type PermissionId = 'location' | 'audio' | 'notifications';

interface PermissionPanelProps {
  mode: 'onboarding' | 'settings';
  onContinue?: () => void;
}

export function PermissionPanel({ mode, onContinue }: PermissionPanelProps) {
  const { language } = useLanguage();
  const isTe = language === 'te';
  const [permissions, setPermissions] = useState<DevicePermissions>(() => loadPermissions());
  const [busy, setBusy] = useState<PermissionId | null>(null);
  const [error, setError] = useState<{ id: PermissionId; message: string } | null>(null);
  const isOnboarding = mode === 'onboarding';

  const labels = isTe
    ? {
        title: isOnboarding ? 'AquaFarm AIలోకి స్వాగతం' : 'అనుమతులు',
        subtitle: isOnboarding
          ? 'మీకు అవసరమైన అనుమతులను ఎంచుకోండి. ఏదీ తప్పనిసరి కాదు; తర్వాత కూడా మార్చవచ్చు.'
          : 'మీ ఎంపికలు వెంటనే సేవ్ అవుతాయి. బ్రౌజర్‌లో నిలిపివేసిన అనుమతిని సైట్ సెట్టింగ్స్‌లో మార్చండి.',
        location: 'స్థానం',
        locationDescription: 'సమీప నీటి పరీక్ష ప్రయోగశాలలను గుర్తించడానికి మరియు స్థానం ఆధారిత సహాయం అందించడానికి లొకేషన్‌ను అనుమతించండి.',
        microphone: 'మైక్రోఫోన్',
        microphoneDescription: 'తెలుగు లేదా ఇంగ్లీష్‌లో మీ వాయిస్‌తో AquaFarm AIతో మాట్లాడడానికి మైక్రోఫోన్‌ను అనుమతించండి.',
        notifications: 'నోటిఫికేషన్లు',
        notificationsDescription: 'చెరువు రిమైండర్లు, నీటి నాణ్యత హెచ్చరికలు మరియు అప్‌డేట్ల కోసం నోటిఫికేషన్లను అనుమతించండి.',
        allow: 'అనుమతించు',
        allowing: 'అనుమతి అడుగుతున్నాం…',
        deny: 'వద్దు',
        allowed: 'అనుమతించబడింది',
        denied: 'నిరాకరించబడింది',
        notRequested: 'ఇంకా అడగలేదు',
        continue: 'కొనసాగించండి',
        locationError: 'లొకేషన్ అందుబాటులో లేదు. జిల్లాను చేతితో ఎంచుకోవచ్చు.',
        locationDenied: 'లొకేషన్ అనుమతి నిరాకరించబడింది. జిల్లాను చేతితో ఎంచుకోవచ్చు.',
        microphoneError: 'మైక్రోఫోన్ అందుబాటులో లేదు. మీరు టెక్స్ట్ ద్వారా కొనసాగవచ్చు.',
        microphoneDenied: 'మైక్రోఫోన్ నిరాకరించబడింది. మీరు టెక్స్ట్ ద్వారా కొనసాగవచ్చు.',
        notificationsError: 'ఈ బ్రౌజర్‌లో నోటిఫికేషన్లు అందుబాటులో లేవు.',
        notificationDenied: 'బ్రౌజర్ నోటిఫికేషన్లు నిరాకరించబడ్డాయి.',
        browserSettings: 'బ్రౌజర్ సైట్ సెట్టింగ్స్‌లో అనుమతిని మార్చి మళ్లీ ప్రయత్నించండి.',
      }
    : {
        title: isOnboarding ? 'Welcome to AquaFarm AI' : 'Permissions',
        subtitle: isOnboarding
          ? 'Choose the permissions you want to use. None are required, and you can change your choices later.'
          : 'Your choices are saved immediately. If your browser blocks a permission, change it in site settings.',
        location: 'Location',
        locationDescription: 'Allow location access to help identify nearby water-testing laboratories and provide location-based assistance.',
        microphone: 'Microphone',
        microphoneDescription: 'Allow microphone access to communicate with AquaFarm AI using your voice in Telugu or English.',
        notifications: 'Notifications',
        notificationsDescription: 'Allow notifications to receive important pond reminders, water-quality alerts, and updates.',
        allow: 'Allow',
        allowing: 'Requesting…',
        deny: 'Deny',
        allowed: 'Allowed',
        denied: 'Denied',
        notRequested: 'Not Requested',
        continue: 'Continue',
        locationError: 'Location is unavailable. You can still select your district manually.',
        locationDenied: 'Location access was denied. You can still select your district manually.',
        microphoneError: 'Microphone is unavailable. You can continue using text.',
        microphoneDenied: 'Microphone access was denied. You can continue using text.',
        notificationsError: 'Notifications are unavailable in this browser.',
        notificationDenied: 'Browser notifications were denied.',
        browserSettings: 'Change this permission in your browser site settings, then try again.',
      };

  const setStatus = (id: PermissionId, status: PermStatus) => {
    setPermissions(setPermissionStatus(id, status));
  };

  const requestLocation = () =>
    new Promise<void>((resolve) => {
      if (!navigator.geolocation) {
        setError({ id: 'location', message: labels.locationError });
        resolve();
        return;
      }
      navigator.geolocation.getCurrentPosition(
        () => {
          setStatus('location', 'allow');
          resolve();
        },
        (geoError) => {
          if (geoError.code === geoError.PERMISSION_DENIED) {
            setStatus('location', 'denied');
            setError({ id: 'location', message: labels.locationDenied });
          } else {
            setError({ id: 'location', message: labels.locationError });
          }
          resolve();
        },
        { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 }
      );
    });

  const handleAllow = async (id: PermissionId) => {
    setError(null);
    setBusy(id);
    try {
      if (id === 'location') {
        await requestLocation();
      } else if (id === 'audio') {
        if (!navigator.mediaDevices?.getUserMedia) {
          setError({ id, message: labels.microphoneError });
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((track) => track.stop());
          setStatus(id, 'allow');
        } catch (requestError) {
          const denied =
            requestError instanceof DOMException &&
            (requestError.name === 'NotAllowedError' || requestError.name === 'PermissionDeniedError');
          if (denied) setStatus(id, 'denied');
          setError({
            id,
            message: denied
              ? `${labels.microphoneDenied} ${labels.browserSettings}`
              : labels.microphoneError,
          });
        }
      } else {
        if (!('Notification' in window)) {
          setError({ id, message: labels.notificationsError });
          return;
        }
        try {
          const result = await Notification.requestPermission();
          if (result === 'granted') {
            setStatus(id, 'allow');
          } else if (result === 'denied') {
            setStatus(id, 'denied');
            setError({ id, message: `${labels.notificationDenied} ${labels.browserSettings}` });
          }
        } catch {
          setError({ id, message: labels.notificationsError });
        }
      }
    } catch {
      setError({
        id,
        message:
          id === 'location'
            ? labels.locationError
            : id === 'audio'
            ? labels.microphoneError
            : labels.notificationsError,
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDeny = (id: PermissionId) => {
    setError(null);
    setStatus(id, 'denied');
  };

  const handleContinue = () => {
    const next = { ...permissions, prompted: true };
    savePermissions(next);
    setPermissions(next);
    onContinue?.();
  };

  const statusLabel = (status: PermStatus) => {
    if (status === 'allow' || status === 'while_using') return labels.allowed;
    if (status === 'denied') return labels.denied;
    return labels.notRequested;
  };

  const cards: Array<{
    id: PermissionId;
    title: string;
    description: string;
    icon: typeof MapPin;
  }> = [
    { id: 'location', title: labels.location, description: labels.locationDescription, icon: MapPin },
    { id: 'audio', title: labels.microphone, description: labels.microphoneDescription, icon: Mic },
    { id: 'notifications', title: labels.notifications, description: labels.notificationsDescription, icon: Bell },
  ];

  const panel = (
    <section
      role={isOnboarding ? 'dialog' : undefined}
      aria-modal={isOnboarding ? true : undefined}
      aria-labelledby="permission-panel-title"
      className={`w-full bg-white border border-[#D8E0E8] ${
        isOnboarding
          ? 'max-w-4xl rounded-2xl shadow-2xl p-5 sm:p-7 max-h-[94vh] overflow-y-auto'
          : 'rounded-xl shadow-sm p-4 sm:p-6'
      }`}
    >
      <header className="mb-5">
        <h2 id="permission-panel-title" className="text-xl sm:text-2xl font-bold text-[#0E3A63]">
          {labels.title}
        </h2>
        <p className="mt-1 text-sm sm:text-base text-[#4A5A6A]">{labels.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {cards.map(({ id, title, description, icon: Icon }) => {
          const status = permissions[id];
          const activeError = error?.id === id ? error.message : null;
          return (
            <article key={id} className="rounded-xl border border-[#D8E0E8] bg-[#FBFCFD] p-4 sm:p-5 shadow-sm flex flex-col">
              <div className="flex items-start gap-3">
                <span className="w-11 h-11 rounded-xl bg-[#EEF4FA] text-[#0E3A63] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-[#14212E]">{title}</h3>
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                      status === 'allow' || status === 'while_using'
                        ? 'bg-[#EDF6F1] text-[#145339]'
                        : 'bg-[#F2F5F8] text-[#4A5A6A]'
                    }`}
                  >
                    {(status === 'allow' || status === 'while_using') && <Check className="w-3 h-3" />}
                    {statusLabel(status)}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#4A5A6A] leading-relaxed flex-1">{description}</p>
              {activeError && (
                <p role="alert" className="mt-3 rounded-lg bg-[#F7F9FB] px-3 py-2 text-xs text-[#4A5A6A]">
                  {activeError}
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void handleAllow(id)}
                  className="min-h-[42px] rounded-lg bg-[#0E3A63] px-3 text-sm font-semibold text-white hover:bg-[#0A2B4B] disabled:opacity-60"
                >
                  {busy === id ? labels.allowing : labels.allow}
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => handleDeny(id)}
                  className="min-h-[42px] rounded-lg border border-[#C6D8EC] bg-white px-3 text-sm font-semibold text-[#0E3A63] hover:bg-[#EEF4FA] disabled:opacity-60"
                >
                  {labels.deny}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {isOnboarding && (
        <footer className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#4A5A6A]">
            {isTe ? 'అనుమతి ఇవ్వడం ఐచ్ఛికం. టెక్స్ట్ చాట్ మరియు చేతితో లొకేషన్ ఎంచుకోవడం కొనసాగుతాయి.' : 'Permissions are optional. Text chat and manual location selection remain available.'}
          </p>
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleContinue}
            className="min-h-[46px] shrink-0 rounded-lg bg-[#1B6B4A] px-6 text-base font-semibold text-white hover:bg-[#145339] disabled:opacity-60"
          >
            {labels.continue}
          </button>
        </footer>
      )}
    </section>
  );

  if (!isOnboarding) return panel;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-start overflow-y-auto bg-[#0A2B4B]/55 p-3 sm:p-6 backdrop-blur-sm">
      {panel}
    </div>
  );
}
