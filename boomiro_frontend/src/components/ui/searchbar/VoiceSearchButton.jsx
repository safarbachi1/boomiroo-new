'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import Icon from '../icon';
import { MicrophoneIcon } from '@/icons';

/**
 * جستجوی صوتی — روی Web Speech API مرورگر (بدون سرویس بیرونی).
 *
 * فقط Chrome/Edge/سافاری این API را دارند؛ اگر مرورگر پشتیبانی نکند دکمه اصلاً
 * رندر نمی‌شود (به‌جای دکمه‌ای که کلیکش هیچ اتفاقی نمی‌افتد).
 *
 * قبل از start کردنِ SpeechRecognition، خودمان صریح getUserMedia صدا می‌زنیم.
 * دلیلش: در برخی نسخه‌های Chrome، وقتی اجازه‌ی میکروفون قبلاً برای این origin رد
 * شده باشد (مستقل از سوییچِ سیستم‌عامل — کروم این تصمیم را per-site جدا نگه
 * می‌دارد)، خودِ SpeechRecognition فقط با یک 'not-allowed' ساکت شکست می‌خورد و
 * پیامِ روشنی نمی‌دهد. getUserMedia مستقیم خطای دقیق‌تری برمی‌گرداند و prompt
 * مرورگر را هم قابل‌اعتمادتر باز می‌کند.
 */
function VoiceSearchButton({ onResult }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  if (!isSupported) {
    return null;
  }

  const runRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'fa-IR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = event => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        onResult(transcript);
      } else {
        toast.error('چیزی شنیده نشد، دوباره امتحان کن');
      }
    };

    recognition.onerror = event => {
      console.log('SpeechRecognition error:', event.error);
      const messages = {
        'not-allowed':
          'دسترسی به میکروفون برای این سایت مسدود است. روی آیکونِ قفل کنارِ آدرس مرورگر بزن و میکروفون را «Allow» کن.',
        'service-not-allowed':
          'دسترسی به میکروفون برای این سایت مسدود است. روی آیکونِ قفل کنارِ آدرس مرورگر بزن و میکروفون را «Allow» کن.',
        'no-speech': 'صدایی شنیده نشد',
        'audio-capture': 'میکروفونی پیدا نشد',
        network: 'سرویسِ تشخیصِ گفتارِ گوگل در دسترس نیست (اتصال اینترنت را چک کن)',
      };
      toast.error(messages[event.error] || `جستجوی صوتی با خطا مواجه شد (${event.error})`);
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const startListening = async () => {
    if (isListening) return;

    if (!window.isSecureContext) {
      toast.error('جستجوی صوتی فقط روی HTTPS یا localhost کار می‌کند');
      return;
    }

    try {
      // فقط برای گرفتنِ اجازه و تشخیصِ دقیقِ خطا؛ خودِ استریم لازم نیست،
      // چون SpeechRecognition میکروفون را مستقل مدیریت می‌کند.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      runRecognition();
    } catch (error) {
      console.log('getUserMedia error:', error.name, error.message);
      if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
        toast.error(
          'دسترسی به میکروفون برای این سایت مسدود است. روی آیکونِ قفل کنارِ آدرس مرورگر بزن و میکروفون را «Allow» کن.',
        );
      } else if (error.name === 'NotFoundError') {
        toast.error('میکروفونی روی این دستگاه پیدا نشد');
      } else {
        toast.error(`دسترسی به میکروفون ممکن نشد (${error.name})`);
      }
    }
  };

  return (
    <div className="mt-[6px] border-t border-gray-200 pt-[12px]">
      <button
        type="button"
        onClick={startListening}
        disabled={isListening}
        aria-label="جستجوی صوتی"
        className="hover:bg-brand-50 flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] p-[8px] transition-colors duration-200 disabled:cursor-default"
      >
        <div className="flex-1 text-right">
          <p className="text-txt-900 flex items-center justify-end gap-[8px] text-[14px] font-[600] lg:text-[15px]">
            {isListening && (
              <span className="relative flex h-[8px] w-[8px]">
                <span className="bg-error-500 absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
                <span className="bg-error-500 relative inline-flex h-[8px] w-[8px] rounded-full" />
              </span>
            )}
            {isListening ? 'در حال گوش دادن...' : 'جستجوی صوتی'}
          </p>
          <p className="text-txt-500 mt-[2px] text-[11px] lg:text-[12px]">
            {isListening ? 'اسم شهر یا مقصد رو بگو' : 'با صدات مقصدت رو پیدا کن'}
          </p>
        </div>
        <div
          className={`flex-center h-[40px] w-[40px] shrink-0 rounded-[10px] transition-colors duration-200 ${
            isListening ? 'bg-error-100' : 'bg-brand-50'
          }`}
        >
          <Icon
            name={MicrophoneIcon}
            className={isListening ? 'icon-red icon-24' : 'icon-primary icon-24'}
          />
        </div>
      </button>
    </div>
  );
}

export default VoiceSearchButton;
