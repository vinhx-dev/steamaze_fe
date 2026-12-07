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
  "https://docs.google.com/forms/d/e/1FAIpQLSdLR30IbNiySPX45dBMwsj9ZQLc0SZXlbUKPY6wGuk7_n8DIA/formResponse";
const SURVEY_NAME_ENTRY = "entry.959559865";
const SURVEY_GENDER_ENTRY = "entry.1481879855";
const SURVEY_TIME_ENTRY = "entry.172060369";
const SURVEY_MESSAGE_ENTRY = "entry.231837681";
const TIME_BEFORE = "Đầu buổi (trước khi chơi)";
const TIME_AFTER = "Cuối buổi (sau khi chơi)";
const SCALE5 = ["1", "2", "3", "4", "5"];

interface SurveyItem {
  entry: string;
  label: string;
  options: string[];
  scale?: boolean;
  section?: string;
}

// Giá trị lựa chọn phải khớp chính xác với Google Form (kể cả "°", "m/s²", "9,8")
const SURVEY_PART_A: SurveyItem[] = [
  { section: "1. Nguyên tử khối", entry: "entry.1787438347", label: "Nguyên tử khối của Oxi (O) là bao nhiêu đvC?", options: ["8", "12", "16", "32"] },
  { entry: "entry.1929051353", label: "Trong các nguyên tử sau, nguyên tử nào NẶNG nhất?", options: ["Hiđro (H)", "Cacbon (C)", "Oxi (O)", "Natri (Na)"] },
  { entry: "entry.213593643", label: "Đúng hay Sai: Nguyên tử khối của Hiđro (H) bằng 1 đvC.", options: ["Đúng", "Sai"] },
  {
    section: "2. Rơi tự do",
    entry: "entry.1316453401",
    label: "Bỏ qua sức cản không khí, thả một quả sầu riêng (nặng) và một quả chanh (nhẹ) cùng lúc, cùng độ cao. Quả nào chạm đất trước?",
    options: ["Quả sầu riêng", "Quả chanh", "Hai quả chạm đất cùng lúc", "Không xác định được"],
  },
  { entry: "entry.396956838", label: "Gia tốc rơi tự do ở gần mặt đất xấp xỉ bằng bao nhiêu?", options: ["1 m/s²", "9,8 m/s²", "98 m/s²", "0,98 m/s²"] },
  { entry: "entry.2139351327", label: "Đúng hay Sai: Vật càng nặng thì rơi tự do càng nhanh.", options: ["Đúng", "Sai"] },
  { section: "3. Phản xạ ánh sáng", entry: "entry.1811307654", label: "Theo định luật phản xạ ánh sáng, góc phản xạ … góc tới.", options: ["lớn hơn", "nhỏ hơn", "bằng", "gấp đôi"] },
  { entry: "entry.1771026878", label: "Chiếu một tia sáng tới gương phẳng với góc tới 30°. Góc phản xạ bằng bao nhiêu?", options: ["30°", "60°", "90°", "120°"] },
  { entry: "entry.1955850452", label: "Đúng hay Sai: Tia tới, tia phản xạ và pháp tuyến tại điểm tới cùng nằm trong một mặt phẳng.", options: ["Đúng", "Sai"] },
  {
    section: "Suy nghĩ của em",
    entry: "entry.2109353132",
    label: "\"Con gái cũng có thể giỏi khoa học và lập trình như con trai.\"",
    options: ["Rất không đồng ý", "Không đồng ý", "Phân vân", "Đồng ý", "Rất đồng ý"],
  },
  { entry: "entry.1448175664", label: "\"Em tự tin có thể tự chơi và học trên STEAMaze mà không cần người hướng dẫn.\"", options: SCALE5, scale: true },
];

const SURVEY_TIME_ITEM: SurveyItem = {
  section: "Gần xong rồi!",
  entry: SURVEY_TIME_ENTRY,
  label: "Em đang làm phiếu này vào lúc nào?",
  options: [TIME_BEFORE, TIME_AFTER],
};

// Trang "Tự đánh giá & cảm nhận": chỉ hiện khi chọn Cuối buổi (giống rẽ nhánh của form)
const SURVEY_PART_AFTER: SurveyItem[] = [
  { section: "Tự đánh giá – 1. Nguyên tử khối", entry: "entry.1438962941", label: "Nguyên tử khối – Mức hiểu của em TRƯỚC khi chơi", options: SCALE5, scale: true },
  { entry: "entry.190826261", label: "Nguyên tử khối – Mức hiểu của em SAU khi chơi", options: SCALE5, scale: true },
  { section: "2. Rơi tự do", entry: "entry.713707233", label: "Rơi tự do – Mức hiểu của em TRƯỚC khi chơi", options: SCALE5, scale: true },
  { entry: "entry.641878530", label: "Rơi tự do – Mức hiểu của em SAU khi chơi", options: SCALE5, scale: true },
  { section: "3. Phản xạ ánh sáng", entry: "entry.1498022682", label: "Phản xạ ánh sáng – Mức hiểu của em TRƯỚC khi chơi", options: SCALE5, scale: true },
  { entry: "entry.429540181", label: "Phản xạ ánh sáng – Mức hiểu của em SAU khi chơi", options: SCALE5, scale: true },
  { section: "Cảm nhận của em", entry: "entry.1318322428", label: "Em hài lòng với các trò chơi STEAMaze ở mức nào?", options: SCALE5, scale: true },
  { entry: "entry.123175513", label: "Em có muốn tiếp tục chơi / học trên STEAMaze không?", options: ["Có", "Chưa chắc", "Không"] },
];

/** Giá trị phải khớp chính xác với ô "Giới tính" của Google Form */
function genderToFormValue(gender?: string | null) {
  if (gender === "FEMALE") return "Nữ";
  if (gender === "MALE") return "Nam";
  return "Không muốn trả lời";
}

/** Khảo sát kiến thức trước/sau khi chơi (Google Form 4 trang). Không cộng xu. */
function SurveyTab({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const displayName = user?.username ?? "";
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [missing, setMissing] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const isAfter = answers[SURVEY_TIME_ENTRY] === TIME_AFTER;
  const items: SurveyItem[] = [
    { ...SURVEY_PART_A[0], section: `Phần A – Kiểm tra kiến thức · ${SURVEY_PART_A[0].section}` },
    ...SURVEY_PART_A.slice(1),
    SURVEY_TIME_ITEM,
    ...(isAfter ? SURVEY_PART_AFTER : []),
  ];

  const pick = (entry: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [entry]: value }));
    setMissing((m) => m.filter((x) => x !== entry));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const notAnswered = items.filter((q) => !answers[q.entry]).map((q) => q.entry);
    if (notAnswered.length) {
      setMissing(notAnswered);
      toast.warning("Em còn câu bắt buộc chưa trả lời nhé!");
      document.getElementById(`ecm-s-${notAnswered[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const body = new URLSearchParams();
    body.append(SURVEY_NAME_ENTRY, displayName);
    body.append(SURVEY_GENDER_ENTRY, genderToFormValue(user?.gender));
    items.forEach((q) => body.append(q.entry, answers[q.entry]));
    if (isAfter && message.trim()) body.append(SURVEY_MESSAGE_ENTRY, message.trim());
    body.append("fvv", "1");
    // Các trang đã đi qua: Đầu buổi gửi sau trang 2, Cuối buổi đi tiếp trang 3
    body.append("pageHistory", isAfter ? "0,1,2,3" : "0,1,2");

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
      <p className="ecm-form__intro">Khảo sát trước/sau khi chơi 🐹</p>
      <p className="ecm-form__benefit">
        Em làm phiếu này <b>2 lần</b>: đầu buổi (trước khi chơi) và cuối buổi (sau khi chơi) nhé.
      </p>

      <div className="ecm-q">
        <p className="ecm-q__label">
          Xin chào: <b>{displayName}</b>
        </p>
      </div>

      {items.map((q) => {
        const isMissing = missing.includes(q.entry);
        return (
          <React.Fragment key={q.entry}>
            {q.section && <h3 className="ecm-form__intro">{q.section}</h3>}
            <fieldset id={`ecm-s-${q.entry}`} className={`ecm-q${isMissing ? " ecm-q--missing" : ""}`}>
              <legend className="ecm-q__label">
                {q.label} <span className="ecm-q__req">*</span>
              </legend>
              <div className={q.scale ? "ecm-q__scale" : "ecm-q__options"}>
                {q.options.map((opt) => {
                  const checked = answers[q.entry] === opt;
                  return (
                    <label key={opt} className={`ecm-opt${checked ? " ecm-opt--on" : ""}${q.scale ? " ecm-opt--scale" : ""}`}>
                      <input type="radio" name={`s-${q.entry}`} value={opt} checked={checked} onChange={() => pick(q.entry, opt)} />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
              {isMissing && <p className="ecm-q__error">Câu này bắt buộc</p>}
            </fieldset>
          </React.Fragment>
        );
      })}

      {isAfter && (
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
      )}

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
