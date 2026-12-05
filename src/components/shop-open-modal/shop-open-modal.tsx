"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GameModal } from "@/components/ui";
import "./shop-open-modal.scss";

const FANPAGE_URL = "https://www.facebook.com/profile.php?id=61595040895107";
const STORAGE_KEY = "steamaze-shop-limit-notice-dismissed";

// Nối 5 chữ cuối bằng khoảng trắng không ngắt dòng để dòng cuối luôn có ít nhất 5 chữ
// (emoji ở cuối được tính kèm chữ đứng trước nó)
function keepLastWords(text: string, count = 5) {
  const words = text.split(" ");
  let n = count;
  if (words.length && !/\p{L}/u.test(words[words.length - 1])) n += 1;
  if (words.length <= n) return words.join("\u00A0");
  return `${words.slice(0, -n).join(" ")} ${words.slice(-n).join("\u00A0")}`;
}

const NOTICE_PARAGRAPHS = [
  "Vì số lượng quà có hạn nên mỗi nick sẽ chỉ đặt được tối đa 2 món quà thui nhé các em. Anh chị sẽ không gói từ món quà thứ 3 nha, mà chỉ gói 2 món đầu các em đặt.",
  "Hi vọng các em đều sẽ nhận được món quà mình thích nhé 🩵",
  "Mọi thắc mắc xin liên hệ",
];

// Các trang KHÔNG hiện modal (khớp chính xác hoặc là trang con)
const EXCLUDED_PATHS = ["/login", "/gio-hang", "/admin"];

function isExcluded(pathname: string) {
  if (pathname === "/") return true;
  return EXCLUDED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function ShopOpenModal() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Mỗi phiên (tab mới / mở lại web) đều hiện; bấm X thì ẩn trong phiên hiện tại
    if (isExcluded(pathname)) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(STORAGE_KEY) !== "1") setOpen(true);
  }, [pathname]);

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  };

  const goToFanpage = () => {
    dismiss();
    window.open(FANPAGE_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <GameModal
      title="🛎️THÔNG BÁO NHỎ"
      rootClassName="shop-open-modal-root"
      open={open}
      closable
      onCancel={dismiss}
      maskClosable={false}
      keyboard={false}
      width="min(680px, 94vw)"
      footer={null}
    >
      <div className="shop-open-modal">
        {NOTICE_PARAGRAPHS.map((text) => (
          <p key={text} className="shop-open-modal__desc">
            {keepLastWords(text)}
          </p>
        ))}
        <button type="button" className="shop-open-modal__btn" onClick={goToFanpage}>
          <span className="shop-open-modal__btn-text">Liên hệ</span>
        </button>
      </div>
    </GameModal>
  );
}
