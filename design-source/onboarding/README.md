# فيلم جمّول التعريفي — Jamool cinematic onboarding

## الملفات
| الملف | الاستخدام |
|---|---|
| `JAMOOL_Onboarding_Master.mp4` | النسخة الرئيسية 1080×1920 (9:16)، 24 ف/ث، H.264، صوت AAC ‏−16 LUFS، المدة 53.2 ث |
| `public/assets/onboarding/JAMOOL_Onboarding_Mobile.mp4` | نسخة الجوال 720×1280 (≈ 9 MB) وهي التي يشغّلها التطبيق |
| `JAMOOL_Onboarding_Poster.webp` | صورة الغلاف (اللقطة الختامية بالشعار) |
| `public/assets/onboarding/poster-start.webp` | صورة الانتظار قبل بدء التشغيل |
| `JAMOOL_Sound_Logo.wav` | البصمة الصوتية للشعار (2.4 ث، تأليف أصلي) |
| `timeline.json` | بدايات المشاهد |

## ترتيب المشاهد (بعد فحص المحتوى لا الأسماء)
1 جمّول يرحّب · 2 جمّول والكتاب السحري · 3 نور (الهدهد) · 4 ثعلوب (الثعلب) · 5 مها (الغزالة) · 6 زيزو (الروبوت) · 7 الأصدقاء الخمسة + الشعار.
المقاطع الأصلية لم تُعدَّل ولم تُنقل من مكانها.

## إعادة الإنتاج
```bash
pip install faster-whisper demucs soundfile scipy pillow numpy   # + ffmpeg
python3 scripts/onboarding/build.py --src <مجلد المقاطع السبعة> --work <مجلد عمل>
```
`music.py` يولّد الموسيقى والبصمة الصوتية بالكامل (لا عيّنات ولا مقاطع مرخّصة من طرف ثالث).
لتغيير نقاط القص أو مدة الانتقالات عدّل `CLIPS` و`OVERLAP` و`TAIL` أعلى `build.py`.
