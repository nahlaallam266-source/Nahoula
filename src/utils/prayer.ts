import { CalculationMethod, Coordinates, Madhab, Prayer, PrayerTimes, Qibla } from 'adhan';

export interface PrayerEntry {
  id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  name: string;
  time: Date;
  formattedTime: string;
  isFard: boolean;
}

export interface PrayerSchedule {
  prayers: PrayerEntry[];
  nextPrayer: PrayerEntry;
  remainingMs: number;
  formattedCountdown: string;
  qiblaAngle: number;
}

export const BANHA_COORDS = {
  cityName: 'بنها، القليوبية، مصر',
  latitude: 30.466,
  longitude: 31.1848,
};

export function formatArabicTime(date: Date): string {
  return date.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function getPrayerSchedule(
  lat: number,
  lng: number,
  now: Date = new Date()
): PrayerSchedule {
  const coordinates = new Coordinates(lat, lng);
  const params = CalculationMethod.Egyptian();
  params.madhab = Madhab.Shafi;

  const todayTimes = new PrayerTimes(coordinates, now, params);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);

  const prayers: PrayerEntry[] = [
    {
      id: 'fajr',
      name: 'الفجر',
      time: todayTimes.fajr,
      formattedTime: formatArabicTime(todayTimes.fajr),
      isFard: true,
    },
    {
      id: 'sunrise',
      name: 'الشروق',
      time: todayTimes.sunrise,
      formattedTime: formatArabicTime(todayTimes.sunrise),
      isFard: false,
    },
    {
      id: 'dhuhr',
      name: 'الظهر',
      time: todayTimes.dhuhr,
      formattedTime: formatArabicTime(todayTimes.dhuhr),
      isFard: true,
    },
    {
      id: 'asr',
      name: 'العصر',
      time: todayTimes.asr,
      formattedTime: formatArabicTime(todayTimes.asr),
      isFard: true,
    },
    {
      id: 'maghrib',
      name: 'المغرب',
      time: todayTimes.maghrib,
      formattedTime: formatArabicTime(todayTimes.maghrib),
      isFard: true,
    },
    {
      id: 'isha',
      name: 'العشاء',
      time: todayTimes.isha,
      formattedTime: formatArabicTime(todayTimes.isha),
      isFard: true,
    },
  ];

  const nextId = todayTimes.nextPrayer(now);
  let nextPrayer: PrayerEntry;

  if (nextId === Prayer.None) {
    nextPrayer = {
      id: 'fajr',
      name: 'الفجر',
      time: tomorrowTimes.fajr,
      formattedTime: formatArabicTime(tomorrowTimes.fajr),
      isFard: true,
    };
  } else {
    const map: Record<string, PrayerEntry['id']> = {
      [Prayer.Fajr]: 'fajr',
      [Prayer.Sunrise]: 'sunrise',
      [Prayer.Dhuhr]: 'dhuhr',
      [Prayer.Asr]: 'asr',
      [Prayer.Maghrib]: 'maghrib',
      [Prayer.Isha]: 'isha',
    };
    const mapped = map[nextId] ?? 'fajr';
    nextPrayer = prayers.find((p) => p.id === mapped) ?? prayers[0];
  }

  const remainingMs = Math.max(0, nextPrayer.time.getTime() - now.getTime());
  const qiblaAngle = Math.round(Qibla(coordinates) * 10) / 10;

  return {
    prayers,
    nextPrayer,
    remainingMs,
    formattedCountdown: formatCountdown(remainingMs),
    qiblaAngle,
  };
}
