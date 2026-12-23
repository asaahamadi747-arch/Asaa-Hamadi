import { Award, Check, Copy, Download, Printer, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import {
  buildGraduationQrPayload,
  getGraduationStatus,
} from '../utils/studentIdentity';

export interface GraduationIdCardProps {
  displayName: string;
  country: string;
  photoDataUrl?: string;
  joiningCode: string;
  learningTrack: 'Swahili' | 'English' | 'Both';
  level: string;
  overallPercentage: number;
  certificateEarned: boolean;
  issuedYear?: number;
  compact?: boolean;
}

export function GraduationIdCard({
  displayName,
  country,
  photoDataUrl,
  joiningCode,
  learningTrack,
  level,
  overallPercentage,
  certificateEarned,
  issuedYear = new Date().getFullYear(),
  compact = false,
}: GraduationIdCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const status = getGraduationStatus(overallPercentage, certificateEarned);
  const trackLabel = learningTrack === 'Both' ? 'Swahili & English' : learningTrack;
  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://learnswahiliwithasaa.com';

  const qrPayload = buildGraduationQrPayload({
    baseUrl: originUrl,
    joiningCode,
    displayName,
    country,
    learningTrack: trackLabel,
    level,
    overallPercentage,
    status,
    issuedYear,
  });

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 220,
      color: {
        dark: '#0A4A63',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [qrPayload]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(joiningCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // clipboard fallback ignored in restricted frames
    }
  };

  const handleDownloadPng = async () => {
    if (!qrDataUrl) return;
    setDownloading(true);
    try {
      const width = 1040;
      const height = 640;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Base coastal white card
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Border
      ctx.strokeStyle = '#B8DCE6';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      // Ocean blue top band
      const grad = ctx.createLinearGradient(0, 0, width, 152);
      grad.addColorStop(0, '#073B50');
      grad.addColorStop(1, '#0369A1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, 148);

      // Turquoise accent bar
      ctx.fillStyle = '#5EEAD4';
      ctx.fillRect(0, 148, width, 10);

      // Header text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('Learn Swahili With Asaa', 48, 68);
      ctx.fillStyle = '#CCFBF1';
      ctx.font = '600 18px sans-serif';
      ctx.fillText('OFFICIAL STUDENT & GRADUATION ID CARD  ·  ZANZIBAR', 48, 108);

      // Status pill top right
      ctx.fillStyle = status === 'GRADUATED' ? '#0D9488' : 'rgba(255,255,255,0.18)';
      ctx.fillRect(width - 248, 46, 200, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(status, width - 148, 79);
      ctx.textAlign = 'left';

      // Portrait frame
      const px = 48;
      const py = 196;
      const ps = 210;
      ctx.fillStyle = '#ECFEFF';
      ctx.fillRect(px, py, ps, ps);
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 3;
      ctx.strokeRect(px, py, ps, ps);

      if (photoDataUrl) {
        const avatar = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = photoDataUrl;
        }).catch(() => null);
        if (avatar) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(px + 2, py + 2, ps - 4, ps - 4);
          ctx.clip();
          const scale = Math.max(ps / avatar.width, ps / avatar.height);
          const sw = avatar.width * scale;
          const sh = avatar.height * scale;
          ctx.drawImage(avatar, px + (ps - sw) / 2, py + (ps - sh) / 2, sw, sh);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = '#0369A1';
        ctx.font = 'bold 84px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText((displayName || 'L').charAt(0).toUpperCase(), px + ps / 2, py + 132);
        ctx.textAlign = 'left';
      }

      // Learner details
      const tx = 294;
      ctx.fillStyle = '#0D9488';
      ctx.font = '600 17px sans-serif';
      ctx.fillText('STUDENT FULL NAME', tx, 224);

      ctx.fillStyle = '#0F242B';
      ctx.font = 'bold 38px Georgia, serif';
      ctx.fillText(displayName.slice(0, 26), tx, 268);

      ctx.fillStyle = '#4D6973';
      ctx.font = '500 22px sans-serif';
      ctx.fillText(country.slice(0, 32), tx, 306);

      ctx.fillStyle = '#0369A1';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`ID: ${joiningCode}`, tx, 358);

      ctx.fillStyle = '#3A545D';
      ctx.font = '600 20px sans-serif';
      ctx.fillText(`Program: ${trackLabel}`, tx, 404);
      ctx.fillText(`Level: ${level}   ·   Progress: ${overallPercentage}%`, tx, 438);

      // QR Code on right
      const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = qrDataUrl;
      }).catch(() => null);

      const qx = width - 260;
      const qy = 200;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qx - 10, qy - 10, 220, 220);
      ctx.strokeStyle = '#B8DCE6';
      ctx.lineWidth = 2;
      ctx.strokeRect(qx - 10, qy - 10, 220, 220);
      if (qrImg) {
        ctx.drawImage(qrImg, qx, qy, 200, 200);
      }
      ctx.fillStyle = '#4D6973';
      ctx.font = '600 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN TO VERIFY', qx + 100, qy + 234);
      ctx.textAlign = 'left';

      // Bottom footer band
      ctx.fillStyle = '#F4FAFB';
      ctx.fillRect(0, height - 108, width, 108);
      ctx.strokeStyle = '#D4E8EC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, height - 108);
      ctx.lineTo(width, height - 108);
      ctx.stroke();

      ctx.fillStyle = '#0F242B';
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText('Asaa Hamadi', 48, height - 56);
      ctx.fillStyle = '#4D6973';
      ctx.font = '600 15px sans-serif';
      ctx.fillText('Lead Instructor & Founder · Zanzibar', 48, height - 28);

      ctx.fillStyle = '#0D9488';
      ctx.font = '600 17px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`ISSUED ${issuedYear} · PUBLIC ID ONLY`, width - 48, height - 48);
      ctx.textAlign = 'left';

      const link = document.createElement('a');
      link.download = `${joiningCode}-graduation-id.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        data-testid="graduation-id-card"
        className="bg-white border border-[#B8DCE6] rounded-2xl overflow-hidden shadow-sm print:shadow-none"
      >
        {/* Ocean Header Band */}
        <div className="bg-gradient-to-r from-[#073B50] to-[#0369A1] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#5EEAD4]">
          <div>
            <p className="font-display text-lg sm:text-xl font-semibold leading-tight">
              Learn Swahili With Asaa
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CCFBF1] mt-0.5">
              Official Student &amp; Graduation ID Card · Zanzibar
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-[11px] font-semibold tracking-wider uppercase ${
              status === 'GRADUATED'
                ? 'bg-[#0D9488] text-white'
                : 'bg-white/15 text-[#ECFEFF]'
            }`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{status}</span>
          </span>
        </div>

        {/* Body */}
        <div
          className={`p-5 sm:p-6 grid grid-cols-1 ${
            compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'
          } gap-5 items-center`}
        >
          {/* Portrait + Details */}
          <div
            className={`${
              compact ? 'sm:col-span-8' : 'md:col-span-8'
            } flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 min-w-0`}
          >
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border-2 border-[#0369A1] bg-[#ECFEFF] overflow-hidden shrink-0 flex items-center justify-center">
              {photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-4xl font-semibold text-[#0369A1]">
                  {(displayName || 'L').charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-1.5 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
                Verified Learner Record
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#0F242B] leading-tight break-words">
                {displayName}
              </h3>
              <p className="text-xs text-[#4D6973]">{country}</p>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold text-[#0369A1] bg-[#F0F9FF] border border-[#B8DCE6] px-2.5 py-1 rounded-md">
                  {joiningCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label="Copy joining code"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#0369A1] hover:bg-[#ECFEFF] rounded border border-[#D4E8EC] cursor-pointer"
                >
                  {copiedCode ? (
                    <Check className="w-3 h-3 text-[#0D9488]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <dl className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs">
                <div>
                  <dt className="text-[#4D6973]">Program</dt>
                  <dd className="font-semibold text-[#0F242B]">{trackLabel}</dd>
                </div>
                <div>
                  <dt className="text-[#4D6973]">Level</dt>
                  <dd className="font-semibold text-[#0F242B]">{level}</dd>
                </div>
                <div>
                  <dt className="text-[#4D6973]">Progress</dt>
                  <dd className="font-mono font-semibold text-[#0D9488] tabular-nums">
                    {overallPercentage}%
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Real Scannable QR Code */}
          <div
            className={`${
              compact ? 'sm:col-span-4' : 'md:col-span-4'
            } flex flex-col items-center justify-center sm:border-l border-[#E6F2F4] pt-4 sm:pt-0 sm:pl-5`}
          >
            <div className="p-2.5 rounded-xl bg-white border border-[#B8DCE6]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Verification Code for ${joiningCode}`}
                  className="w-28 h-28 sm:w-32 sm:h-32 block"
                />
              ) : (
                <div className="w-28 h-28 sm:w-32 sm:h-32 bg-[#F4FAFB] flex items-center justify-center text-[11px] text-[#4D6973]">
                  Generating QR…
                </div>
              )}
            </div>
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0369A1]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
              <span>Scan to Verify ID</span>
            </p>
          </div>
        </div>

        {/* Footer Signature & Actions */}
        <div className="bg-[#F4FAFB] border-t border-[#D4E8EC] px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-display italic text-base text-[#0F242B] leading-none">
              Asaa Hamadi
            </p>
            <p className="text-[11px] text-[#4D6973] mt-0.5">
              Lead Instructor · Zanzibar · Issued {issuedYear}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              disabled={!qrDataUrl || downloading}
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{downloading ? 'Saving…' : 'Download ID (PNG)'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>
      <p className="text-[11px] text-[#4D6973]">
        For your privacy, the QR code contains only your public learner name, joining code,
        program, level, progress, and graduation status — never your phone number or email.
      </p>
    </div>
  );
}
