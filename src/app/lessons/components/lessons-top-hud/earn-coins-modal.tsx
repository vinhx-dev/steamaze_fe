"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/components/ui";
import { useAuth } from "@/modules/auth";
import { claimFeedbackReward } from "@/modules/rewards";
import "./earn-coins-modal.scss";

const FANPAGE_URL = "https://www.facebook.com/profile.php?id=61595040895107";
const FORM_POST_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSclim9juo6wua9Jx6w7bEUXoz9ipwRTRmKJC6yRPYOuXpF73g/formResponse";

type TabKey = "fb" | "feedback" | "survey";

interface Question {
  entry: string;
  label: string;
  type: "single" | "multi" | "scale";
  options: string[];
}

// Giá trị lựa chọn phải khớp chính xác với Google Form (kể cả emoji, dấu cách)
const QUESTIONS: Question[] = [
  { entry: "entry.447935868", label: "Cậu học lớp mấy?", type: "single", options: ["6", "7", "8", "9", "Khác"] },
  {
    entry: "entry.1322461320",
    label: "Cậu biết STEAMaze qua đâu ?",
    type: "multi",
    options: [
      "Được thầy cô/ bạn bè giới thiệu/ anh/chị truyền thông ở trường",
      "Mình thấy ở trên Tiktok ấyy",
      "Mình thấy qua Facebook nha",
      "Mình mò được web đấy, đỉnh không",
    ],
  },
  { entry: "entry.47665543", label: "Cậu chấm STEAMaze mấy sao?", type: "scale", options: ["1", "2", "3", "4", "5"] },
  {
    entry: "entry.1617467093",
    label: "Chơi STEAMaze vui không?",
    type: "single",
    options: ["Cũng vui 🙂", "Bình thường 😐", "Chán 😴"],
  },
  {
    entry: "entry.560967125",
    label: "Chơi xong có giúp cậu nhớ kiến thức hơn không?",
    type: "single",
    options: ["Có, nhớ hơn hẳn!", "Một chút", "Không hẳn"],
  },
  {
    entry: "entry.789820169",
    label: "Cậu có gặp khó khăn gì không?",
    type: "multi",
    options: [
      "Web lag, lỗi",
      "Luật chơi khó hiểu",
      "Game quá khó",
      "Khó đổi xu, đổi quà",
      "Mình đỉnh mà nên mình thấy bình thường👍",
      "Sợ bị hack, lừa đảo",
      "Sợ chơi xong không nhận được quà thật",
    ],
  },
  {
    entry: "entry.754154988",
    label: "Cậu thích nhất điều gì ở web ?",
    type: "multi",
    options: [
      "Các game rất vui và hữu ích",
      "Giao diện dễ thương",
      "Xu ảo but quà thật",
      "Đua top Bảng vàng",
      "Chơi bằng Camera",
      "Bố mẹ em cho chơi vì game giúp ôn tập kiến thức",
    ],
  },
  {
    entry: "entry.912852668",
    label: "Cậu muốn có thêm game môn nào?",
    type: "multi",
    options: ["Toán", "Lý", "Hóa", "Sinh", "Tin", "Khác"],
  },
  {
    entry: "entry.156294695",
    label: "Cậu đã follow STEAMaze trên Tiktok và Facebook chưa ?",
    type: "single",
    options: [
      "Mình đã follow cả hai rồi",
      "Mình đã follow Tiktok",
      "Mình đã follow Facebook",
      "Giờ mình follow ngayyyy",
    ],
  },
];

const NAME_ENTRY = "entry.102940327";
const MESSAGE_ENTRY = "entry.199113179";

/** Khoá cuộn trang và đóng bằng phím Esc khi modal mở */
function useModalEffects(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}

interface EarnCoinsModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Modal "Nhận thêm xu": 2 tab Follow Facebook và Góp ý (gửi thẳng vào Google Form).
 * Dùng overlay riêng với tiền tố class "ecm-" để không đụng CSS của modal khác.
 */
export function EarnCoinsModal({ open, onClose }: EarnCoinsModalProps) {
  const [tab, setTab] = useState<TabKey>("fb");
  const { user } = useAuth();
  const feedbackDone = Boolean(user?.feedbackRewardedAt);
  useModalEffects(open, onClose);

  // Chỉ mở sau khi user bấm nên luôn chạy ở client
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ecm-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ecm-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ecm">
        <button type="button" className="ecm__close" onClick={onClose} aria-label="Đóng">
          ✕
        </button>

        <h2 id="ecm-title" className="ecm__title">
          Làm nhiệm vụ để có cơ hội nhận 1000 xu
        </h2>

        <div className="ecm__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "fb"}
            className={`ecm__tab${tab === "fb" ? " ecm__tab--active" : ""}`}
            onClick={() => setTab("fb")}
          >
            Follow Facebook
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "feedback"}
            className={`ecm__tab${tab === "feedback" ? " ecm__tab--active" : ""}`}
            onClick={() => setTab("feedback")}
          >
            {feedbackDone ? "Đã góp ý" : "Góp ý"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "survey"}
            className={`ecm__tab${tab === "survey" ? " ecm__tab--active" : ""}`}
            onClick={() => setTab("survey")}
          >
            Khảo sát
          </button>
        </div>

        <div className="ecm__body">
          {tab === "survey" ? (
            <SurveyTab onDone={onClose} />
          ) : tab === "fb" ? (
            <FollowFbTab />
          ) : feedbackDone ? (
            <p className="ecm-form__intro">Cậu đã góp ý rồi, cảm ơn cậu nhiều nha! 🐹</p>
          ) : (
            <FeedbackTab onDone={onClose} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function FollowFbTab() {
  return (
    <div className="ecm-panel">
      <ol className="ecm-panel__steps">
        <li>Bấm <b>Follow ngay</b> để theo dõi fanpage của chúng mình.</li>
        <li>Chia sẻ fanpage lên trang cá nhân của bạn.</li>
        <li>Like 5 bài viết gần nhất của fanpage.</li>
      </ol>

      <p className="ecm-panel__note">
        * Mỗi nhiệm vụ bạn hoàn thành là một lượt tham gia quay thưởng <b>333 xu</b>. Cuối mỗi ngày, Admin sẽ kiểm tra
        các nhiệm vụ đã làm và quay ngẫu nhiên để chọn ra những bạn may mắn nhận xu. Nếu có thắc mắc, bạn vui lòng
        nhắn tin cho fanpage.
      </p>

      <div className="ecm__actions">
        <a className="ecm-btn ecm-btn--fb" href={FANPAGE_URL} target="_blank" rel="noopener noreferrer">
          Follow ngay
        </a>
      </div>
    </div>
  );
}

function FeedbackTab({ onDone }: { onDone: () => void }) {
  const { user, updateCoins, refreshUser } = useAuth();
  const displayName = user?.username ?? "";
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [missing, setMissing] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const toggle = (q: Question, value: string) => {
    setAnswers((prev) => {
      const cur = prev[q.entry] ?? [];
      const next =
        q.type === "multi"
          ? cur.includes(value)
            ? cur.filter((v) => v !== value)
            : [...cur, value]
          : [value];
      return { ...prev, [q.entry]: next };
    });
    setMissing((m) => m.filter((x) => x !== q.entry));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const notAnswered = QUESTIONS.filter((q) => !answers[q.entry]?.length).map((q) => q.entry);
    if (notAnswered.length) {
      setMissing(notAnswered);
      toast.warning("Cậu còn câu bắt buộc chưa trả lời nhé!");
      document.getElementById(`ecm-q-${notAnswered[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const body = new URLSearchParams();
    body.append(NAME_ENTRY, displayName);
    QUESTIONS.forEach((q) => answers[q.entry].forEach((v) => body.append(q.entry, v)));
    if (message.trim()) body.append(MESSAGE_ENTRY, message.trim());

    setSending(true);
    try {
      // Google Form không trả CORS, gửi no-cors nên không đọc được phản hồi
      await fetch(FORM_POST_URL, { method: "POST", mode: "no-cors", body });
      if (user && !user.feedbackRewardedAt) {
        try {
          const reward = await claimFeedbackReward();
          updateCoins(reward.userCoins);
          toast.success(`Cảm ơn cậu đã góp ý! Cậu được cộng ${reward.coinsEarned} xu 🎉`);
        } catch {
          toast.success("Cảm ơn cậu đã góp ý cho Whisker!");
        }
        await refreshUser();
      } else {
        toast.success("Cảm ơn cậu đã góp ý cho Whisker!");
      }
      setAnswers({});
      setMessage("");
      onDone();
    } catch {
      toast.error("Gửi chưa được, cậu kiểm tra mạng rồi thử lại nhé.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="ecm-panel ecm-form" onSubmit={handleSubmit} noValidate>
      <p className="ecm-form__intro">Whisker muốn nghe cậu nói! 🐹</p>
      <p className="ecm-form__benefit">
        Gửi góp ý là chắc chắn nhận <b>50 xu</b>, và còn có cơ hội nhận tới <b>1000 xu</b>!
      </p>

      <div className="ecm-q">
        <label className="ecm-q__label" htmlFor="ecm-name">
          Xin chào:
        </label>
        <input id="ecm-name" className="ecm-field__input ecm-field__input--locked" value={displayName} readOnly />
      </div>

      {QUESTIONS.map((q) => {
        const selected = answers[q.entry] ?? [];
        const isMissing = missing.includes(q.entry);
        return (
          <fieldset key={q.entry} id={`ecm-q-${q.entry}`} className={`ecm-q${isMissing ? " ecm-q--missing" : ""}`}>
            <legend className="ecm-q__label">
              {q.label} <span className="ecm-q__req">*</span>
              {q.type === "multi" && <span className="ecm-q__hint">(chọn nhiều)</span>}
            </legend>
            <div className={q.type === "scale" ? "ecm-q__scale" : "ecm-q__options"}>
              {q.options.map((opt) => {
                const checked = selected.includes(opt);
                return (
                  <label key={opt} className={`ecm-opt${checked ? " ecm-opt--on" : ""}${q.type === "scale" ? " ecm-opt--scale" : ""}`}>
                    <input
                      type={q.type === "multi" ? "checkbox" : "radio"}
                      name={q.entry}
                      value={opt}
                      checked={checked}
                      onChange={() => toggle(q, opt)}
                    />
                    <span>{q.type === "scale" ? `${opt}★` : opt}</span>
                  </label>
                );
              })}
            </div>
            {isMissing && <p className="ecm-q__error">Câu này bắt buộc</p>}
          </fieldset>
        );
      })}

      <div className="ecm-q">
        <label className="ecm-q__label" htmlFor="ecm-msg">
          Bạn có muốn nhắn nhủ gì cho Whisker không?
        </label>
        <textarea
          id="ecm-msg"
          className="ecm-field__input ecm-field__textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Viết gì đó cho Whisker nhé..."
        />
      </div>

      <div className="ecm__actions">
        <button type="submit" className="ecm-btn ecm-btn--gold" disabled={sending}>
          {sending ? "Đang gửi..." : "Gửi góp ý"}
        </button>
      </div>
    </form>
  );
}

const SURVEY_POST_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf86JcQpYLUAwlMlxh8yeHDU2qRhCI3iK29ePOfUeqa-E7k-w/formResponse";
const SURVEY_NAME_ENTRY = "entry.2109528000";
const SURVEY_GENDER_ENTRY = "entry.2132564352";

const SURVEY_ENTRIES: Record<string, string> = {
  q1: "entry.1687467878",
  q2: "entry.1288679440",
  q3: "entry.823624420",
  q4: "entry.1592236346",
  q5: "entry.2011877703",
  q6: "entry.333688714",
  q7: "entry.571615272",
  q8: "entry.1960392147",
  q9: "entry.1628951429",
};

/** Giá trị phải khớp chính xác với ô "Giới tính" của Google Form */
function genderToFormValue(gender?: string | null) {
  if (gender === "FEMALE") return "Nữ";
  if (gender === "MALE") return "Nam";
  return "Không muốn trả lời";
}

/** Khảo sát mức hiểu trước/sau khi chơi 3 trò. Không cộng xu. */
function SurveyTab({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const displayName = user?.username ?? "";
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [missing, setMissing] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const items: { key: string; label: string; options: string[]; scale?: boolean; game?: string }[] = [
    { key: "q1", label: "Nguyên tử khối – Mức hiểu TRƯỚC khi chơi", options: ["1", "2", "3", "4", "5"], scale: true, game: "Chuột Chạy Nguyên Tử Khối" },
    { key: "q2", label: "Nguyên tử khối – Mức hiểu SAU khi chơi", options: ["1", "2", "3", "4", "5"], scale: true, game: "Chuột Chạy Nguyên Tử Khối" },
    { key: "q3", label: "Rơi tự do – Mức hiểu TRƯỚC khi chơi", options: ["1", "2", "3", "4", "5"], scale: true, game: "Chuột Hứng Sầu Riêng" },
    { key: "q4", label: "Rơi tự do – Mức hiểu SAU khi chơi", options: ["1", "2", "3", "4", "5"], scale: true, game: "Chuột Hứng Sầu Riêng" },
    { key: "q5", label: "Phản xạ ánh sáng – Mức hiểu TRƯỚC khi chơi", options: ["1", "2", "3", "4", "5"], scale: true, game: "Chuột Đấu Gương Thần" },
    { key: "q6", label: "Phản xạ ánh sáng – Mức hiểu SAU khi chơi", options: ["1", "2", "3", "4", "5"], scale: true, game: "Chuột Đấu Gương Thần" },
    { key: "q7", label: "Em hài lòng với các trò chơi STEAMaze ở mức nào?", options: ["1", "2", "3", "4", "5"], scale: true },
    { key: "q8", label: "Em có muốn tiếp tục chơi / học trên STEAMaze không?", options: ["Có", "Chưa chắc", "Không"] },
  ];

  const pick = (key: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setMissing((m) => m.filter((x) => x !== key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const notAnswered = items.filter((q) => !answers[q.key]).map((q) => q.key);
    if (notAnswered.length) {
      setMissing(notAnswered);
      toast.warning("Em còn câu bắt buộc chưa trả lời nhé!");
      document.getElementById(`ecm-s-${notAnswered[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const body = new URLSearchParams();
    body.append(SURVEY_NAME_ENTRY, displayName);
    body.append(SURVEY_GENDER_ENTRY, genderToFormValue(user?.gender));
    items.forEach((q) => body.append(SURVEY_ENTRIES[q.key], answers[q.key]));
    if (message.trim()) body.append(SURVEY_ENTRIES.q9, message.trim());

    setSending(true);
    try {
      await fetch(SURVEY_POST_URL, { method: "POST", mode: "no-cors", body });
      toast.success("Cảm ơn em đã làm khảo sát! 🐹");
      setAnswers({});
      setMessage("");
      onDone();
    } catch {
      toast.error("Gửi chưa được, em kiểm tra mạng rồi thử lại nhé.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="ecm-panel ecm-form" onSubmit={handleSubmit} noValidate>
      <p className="ecm-form__intro">Khảo sát sau khi chơi 🐹</p>
      <p className="ecm-form__benefit">
        Em hãy tự đánh giá mức hiểu <b>TRƯỚC</b> và <b>SAU</b> khi chơi 3 trò chơi (1 = chưa biết gì, 5 = rất hiểu).
      </p>

      <div className="ecm-q">
        <label className="ecm-q__label" htmlFor="ecm-s-name">
          Xin chào:
        </label>
        <input id="ecm-s-name" className="ecm-field__input ecm-field__input--locked" value={displayName} readOnly />
      </div>

      {items.map((q) => {
        const isMissing = missing.includes(q.key);
        return (
          <fieldset key={q.key} id={`ecm-s-${q.key}`} className={`ecm-q${isMissing ? " ecm-q--missing" : ""}`}>
            <legend className="ecm-q__label">
              {q.label} <span className="ecm-q__req">*</span>
              {q.game && <span className="ecm-q__hint">(trò {q.game})</span>}
            </legend>
            <div className={q.scale ? "ecm-q__scale" : "ecm-q__options"}>
              {q.options.map((opt) => {
                const checked = answers[q.key] === opt;
                return (
                  <label key={opt} className={`ecm-opt${checked ? " ecm-opt--on" : ""}${q.scale ? " ecm-opt--scale" : ""}`}>
                    <input type="radio" name={`s-${q.key}`} value={opt} checked={checked} onChange={() => pick(q.key, opt)} />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
            {isMissing && <p className="ecm-q__error">Câu này bắt buộc</p>}
          </fieldset>
        );
      })}

      <div className="ecm-q">
        <label className="ecm-q__label" htmlFor="ecm-s-msg">
          Sau khi chơi, em học được điều gì? Em thấy mình thay đổi thế nào?
        </label>
        <textarea
          id="ecm-s-msg"
          className="ecm-field__input ecm-field__textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Viết cảm nhận của em nhé..."
        />
      </div>

      <div className="ecm__actions">
        <button type="submit" className="ecm-btn ecm-btn--gold" disabled={sending}>
          {sending ? "Đang gửi..." : "Gửi khảo sát"}
        </button>
      </div>
    </form>
  );
}

// Người dùng đã bấm đóng trong phiên này (sessionStorage tự xoá khi đóng tab/trình duyệt)
const FEEDBACK_PROMPT_DISMISSED_KEY = "feedbackPromptDismissed";

function isDismissedThisSession() {
  try {
    return sessionStorage.getItem(FEEDBACK_PROMPT_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function dismissForSession() {
  try {
    sessionStorage.setItem(FEEDBACK_PROMPT_DISMISSED_KEY, "1");
  } catch {
    /* trình duyệt chặn storage: chỉ đóng modal */
  }
}

/**
 * Modal "Góp ý chắc chắn nhận 50 xu", hiện khi vào phòng học hoặc bài học.
 * 1. Kiểm tra database trước (user.feedbackRewardedAt): đã góp ý thì không bao giờ hiện.
 * 2. Chưa góp ý (null) thì kiểm tra sessionStorage: đã bấm đóng trong phiên này thì không hiện.
 * Đóng web xoá sessionStorage nên lần vào sau lại kiểm tra từ đầu.
 */
export function FeedbackPromptModal() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => {
    dismissForSession();
    setOpen(false);
  }, []);
  useModalEffects(open, close);

  const eligible = Boolean(user && !user.feedbackRewardedAt);
  useEffect(() => {
    if (!eligible || isDismissedThisSession()) return;
    const t = window.setTimeout(() => setOpen(true), 400);
    return () => window.clearTimeout(t);
  }, [eligible]);

  // Database báo đã góp ý thì ẩn hẳn
  if (!open || !eligible || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="ecm-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fpm-title"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="ecm ecm--wide">
        <button type="button" className="ecm__close" onClick={close} aria-label="Đóng">
          ✕
        </button>
        <h2 id="fpm-title" className="ecm__title">
          Góp ý chắc chắn nhận 50 xu
        </h2>
        <div className="ecm__body">
          <FeedbackTab onDone={() => setOpen(false)} />
        </div>
      </div>
    </div>,
    document.body
  );
}
