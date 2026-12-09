import React, { useState, useMemo } from 'react';
import { Copy, Check, ExternalLink, Share2, Sparkles, Heart, Eye, ArrowLeft, QrCode, Mail, Send } from 'lucide-react';
import { InvitationData } from '../../types/bolzoo.ts';
import { buildShareUrl, buildEmailInvitationContent } from '../../utils/invitationShare.ts';

interface Step5ShareProps {
  invitation: InvitationData;
  onChangeRecipientEmail: (email: string) => void;
  onPreviewLive: () => void;
  onStartNew: () => void;
  onPrev: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Step5Share: React.FC<Step5ShareProps> = ({
  invitation,
  onChangeRecipientEmail,
  onPreviewLive,
  onStartNew,
  onPrev,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedEmailBody, setCopiedEmailBody] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [emailSentHint, setEmailSentHint] = useState(false);

  // Self-contained URL with encoded invitation payload so anyone on any device opens InvitationLiveView directly
  const shareUrl = useMemo(() => buildShareUrl(invitation), [invitation]);

  const emailContent = useMemo(
    () => buildEmailInvitationContent(invitation, shareUrl),
    [invitation, shareUrl]
  );

  const trimmedEmail = (invitation.recipientEmail || '').trim();
  const isEmailValid = trimmedEmail.length > 0 && EMAIL_REGEX.test(trimmedEmail);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyEmailBody = () => {
    navigator.clipboard.writeText(emailContent.body);
    setCopiedEmailBody(true);
    setTimeout(() => setCopiedEmailBody(false), 2500);
  };

  const shareText = `Чамд зориулсан онцгой урилга ирлээ 💌: ${shareUrl}`;
  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top Congratulation Banner */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#FF6B9D] to-[#A0C4FF] grid place-items-center text-white text-3xl mx-auto shadow-lg shadow-pink-200 animate-bounce">
          💌
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black border border-emerald-200">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ХАМГИЙН ХЯМД · БЭЛЭН БОЛЛОО</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-black text-[#4A3E4E] font-rounded tracking-tight">
          Урилгын линк & E-Mail бэлэн боллоо! ✨
        </h2>
        <p className="text-sm text-[#7B6A7C] font-body">
          Хүлээн авагч линкийг нээмэгц шууд урилгын &ldquo;Шууд харагдац&rdquo; руу орно, мөн доорх E-Mail хэсгээр захиа болон хамт хийх зүйлсийн жагсаалтыг шууд илгээгээрэй.
        </p>
      </div>

      {/* Share Link & Email Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-[32px] space-y-6">
        {/* Copy Bar */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-[#FF6B9D] mb-2 font-rounded">
            Хүлээн авагчид илгээх шууд линк:
          </label>
          <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
            <div className="flex-1 p-3.5 rounded-2xl bg-white border-2 border-[#F8D7E2] text-xs sm:text-sm font-mono text-[#5D4E60] truncate select-all flex items-center">
              {shareUrl}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B9D] to-[#FF4D82] text-white text-sm font-bold font-rounded shadow-md shadow-pink-200 hover:opacity-95 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Хуулагдлаа!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Линк хуулах</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-[#8B7489] mt-1.5">
            ✨ Энэ линк өөр утас, компьютер дээр нээсэн ч шууд таны тохируулсан урилга руу орно.
          </p>
        </div>

        {/* Email Dispatch Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-pink-50/90 via-white to-blue-50/90 border-2 border-[#F8D7E2] space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF6B9D] to-[#A0C4FF] grid place-items-center text-white shadow-sm">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-black text-sm sm:text-base text-[#4A3E4E] font-rounded">
                  E-Mail хаяг руу урилга илгээх
                </h4>
                <p className="text-[11px] text-[#7B6A7C]">
                  &ldquo;{emailContent.recipientGreeting}&rdquo; хэсгээс хамт хийх зүйлсийн жагсаалт хүртэл илгээнэ
                </p>
              </div>
            </div>
          </div>

          {/* Recipient Email input / editor */}
          <div>
            <label className="block text-xs font-bold text-[#4A3E4E] mb-1.5 font-rounded">
              Хүлээн авагчийн E-Mail хаяг:
            </label>
            <input
              type="email"
              placeholder="Жишээ: crush@gmail.com"
              value={invitation.recipientEmail || ''}
              onChange={(e) => onChangeRecipientEmail(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl bg-white border-2 text-sm font-bold text-[#4A3E4E] placeholder-[#B5A3B3] focus:outline-none transition-all ${
                !trimmedEmail || isEmailValid
                  ? 'border-[#F8D7E2] focus:border-[#FF6B9D]'
                  : 'border-rose-400 focus:border-rose-500'
              }`}
            />
            {trimmedEmail && !isEmailValid && (
              <p className="text-[11px] text-rose-500 font-bold mt-1">
                Зөв E-Mail хаяг оруулна уу (жишээ нь: name@gmail.com).
              </p>
            )}
          </div>

          {/* Exact Preview of what goes into the Email */}
          <div className="p-4 rounded-2xl bg-white border border-pink-200/80 space-y-2 text-xs text-[#4A3E4E] shadow-inner max-h-60 overflow-y-auto">
            <div className="text-[11px] font-bold text-[#8B7489] font-rounded">
              {emailContent.recipientGreeting}
            </div>
            <div className="text-sm font-black text-[#4A3E4E] font-rounded">
              {invitation.headline}
            </div>
            <p className="font-handwriting text-base text-[#3D3141] whitespace-pre-line leading-snug">
              {invitation.message}
            </p>
            <div className="text-right font-handwriting text-sm font-bold text-[#FF6B9D]">
              Хайрласан: {invitation.senderName} 💖
            </div>
            <div className="pt-2 border-t border-pink-100 space-y-1">
              <div className="font-bold text-[#4A3E4E]">Хамт хийх зүйлсийн жагсаалт:</div>
              <ul className="space-y-0.5 text-[#5D4E60] pl-1">
                {emailContent.activityNames.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
                {emailContent.foodNames.map((food, idx) => (
                  <li key={`f-${idx}`}>• {food}</li>
                ))}
              </ul>
              <div className="text-[11px] text-[#FF4D82] font-bold pt-1">
                📅 {emailContent.dateSummary}
              </div>
            </div>
          </div>

          {/* Dispatch Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <a
              href={isEmailValid ? emailContent.gmailUrl : undefined}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!isEmailValid) {
                  e.preventDefault();
                } else {
                  setEmailSentHint(true);
                }
              }}
              aria-disabled={!isEmailValid}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black font-rounded shadow-sm transition-all ${
                isEmailValid
                  ? 'bg-gradient-to-r from-[#FF6B9D] to-[#A0C4FF] text-white hover:opacity-95 active:scale-95 cursor-pointer'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gmail-ээр илгээх</span>
            </a>

            <a
              href={isEmailValid ? emailContent.mailtoUrl : undefined}
              onClick={(e) => {
                if (!isEmailValid) {
                  e.preventDefault();
                } else {
                  setEmailSentHint(true);
                }
              }}
              aria-disabled={!isEmailValid}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-bold font-rounded transition-all ${
                isEmailValid
                  ? 'bg-white border-[#FF6B9D] text-[#FF4D82] hover:bg-pink-50 cursor-pointer'
                  : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Мэйл апп нээх</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmailBody}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-[#F8D7E2] hover:bg-pink-50 text-xs font-bold text-[#4A3E4E] transition-all cursor-pointer"
            >
              {copiedEmailBody ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Текстийг хууллаа!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#FF6B9D]" />
                  <span>Захиа хуулах</span>
                </>
              )}
            </button>
          </div>

          {!trimmedEmail && (
            <p className="text-[11px] text-[#FF6B9D] font-bold">
              💡 Дээрх талбарт хүлээн авагчийн E-Mail хаягийг бичвэл шууд илгээх товч идэвхжинэ.
            </p>
          )}

          {emailSentHint && isEmailValid && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-bold">
              ✉️ {trimmedEmail} хаяг руу захиа болон хамт хийх зүйлсийн жагсаалт бэлтгэгдлээ — илгээх товчоо дараарай!
            </p>
          )}
        </div>

        {/* Live Preview Button (Recipient view test) */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-pink-50 via-white to-blue-50 border border-pink-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="font-bold text-sm sm:text-base text-[#4A3E4E] font-rounded flex items-center justify-center sm:justify-start gap-1.5">
              <Eye className="w-4 h-4 text-[#FF6B9D]" />
              <span>Түүнд хэрхэн харагдахыг шалгах уу?</span>
            </h4>
            <p className="text-xs text-[#7B6A7C] mt-0.5 font-body">
              Нээгдэх дугтуй, хөгжим, &ldquo;Тийм / Үгүй&rdquo; товчлуурыг өөрөө туршиж үзээрэй.
            </p>
          </div>

          <button
            type="button"
            onClick={onPreviewLive}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-pink-50 text-[#FF6B9D] border-2 border-[#FF6B9D] text-xs sm:text-sm font-black font-rounded shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Шууд харагдац үзэх</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Social Shares */}
        <div>
          <span className="text-xs font-bold text-[#8B7489] uppercase tracking-wider block mb-3 font-rounded">
            Шууд хуваалцах:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white hover:bg-pink-50 border border-[#F8D7E2] text-xs font-bold text-[#4A3E4E] transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#FF6B9D]" />
              <span>Instagram / Story</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white hover:bg-emerald-50 border border-[#F8D7E2] text-xs font-bold text-[#4A3E4E] transition-colors cursor-pointer"
            >
              <span className="text-sm">💬</span>
              <span>WhatsApp / Chat</span>
            </a>

            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 p-3 rounded-xl bg-white hover:bg-blue-50 border border-[#F8D7E2] text-xs font-bold text-[#4A3E4E] transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-[#A0C4FF]" />
              <span>QR Код {showQr ? 'нуух' : 'харах'}</span>
            </button>
          </div>
        </div>

        {/* QR Code display */}
        {showQr && (
          <div className="p-4 rounded-2xl bg-white border border-[#F8D7E2] text-center animate-in fade-in space-y-2">
            <div className="w-36 h-36 mx-auto bg-pink-50 p-2 rounded-xl flex items-center justify-center border border-pink-200">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  shareUrl
                )}`}
                alt="Bolzoo invitation QR Code"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-xs text-[#8B7489]">
              Камераараа уншуулан урилгаа нээнэ.
            </p>
          </div>
        )}

        {/* Card Summary */}
        <div className="p-4 rounded-2xl bg-[#FFF9FB] border border-[#F8D7E2] text-xs text-[#6E5A6D] space-y-1">
          <div className="font-bold text-[#4A3E4E] flex items-center gap-1.5 font-rounded text-sm">
            <Heart className="w-3.5 h-3.5 fill-[#FF6B9D] text-[#FF6B9D]" />
            <span>{invitation.crushName}-д зориулсан урилга</span>
          </div>
          {trimmedEmail && <div>Хүлээн авагчийн E-Mail: <strong>{trimmedEmail}</strong></div>}
          <div>Илгээгч: <strong>{invitation.senderName}</strong></div>
          <div>Гарчиг: <em>&ldquo;{invitation.headline}&rdquo;</em></div>
          {invitation.dateDay && <div>Цаг хугацаа: {invitation.dateDay} {invitation.dateTime}</div>}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-[#F8D7E2] text-[#6E5A6D] text-sm font-bold hover:bg-pink-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Өөрчлөх</span>
        </button>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-[#FF6B9D] text-[#FF6B9D] text-sm font-bold hover:bg-pink-50 transition-colors cursor-pointer"
        >
          <span>Дахиад өөр урилга хийх</span>
        </button>
      </div>
    </div>
  );
};

export default Step5Share;
