"use client";

import React, { useState } from "react";
import { GameModal, CoinIcon, toast } from "@/components/ui";
import "./earn-coins-modal.scss";

const FANPAGE_URL = "https://www.facebook.com/profile.php?id=61595040895107";

interface EarnCoinsModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Modal "Tăng thêm xu": mời user follow + chia sẻ fanpage và để lại tên Facebook.
 * Chỉ là giao diện, không lưu dữ liệu ở đâu cả.
 */
export function EarnCoinsModal({ open, onClose }: EarnCoinsModalProps) {
  const [fbName, setFbName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbName.trim()) {
      toast.warning("Vui lòng nhập tên Facebook của bạn");
      return;
    }
    setFbName("");
    onClose();
    toast.success("Đã lưu thành công!");
  };

  return (
    <GameModal open={open} onCancel={onClose} footer={null} width={440}>
      <form className="earn-coins-modal" onSubmit={handleSubmit}>
        <div className="earn-coins-modal__header">
          <CoinIcon size={40} />
          <h2 className="earn-coins-modal__title">Tăng thêm xu</h2>
        </div>

        <ol className="earn-coins-modal__steps">
          <li>Bấm <b>Follow ngay</b> để theo dõi fanpage của chúng mình.</li>
          <li>Chia sẻ fanpage lên trang cá nhân của bạn.</li>
          <li>Để lại tên Facebook bên dưới để admin kiểm tra.</li>
        </ol>

        <div className="earn-coins-modal__reward">
          Đã follow và chia sẻ sẽ có cơ hội nhận <b>1.000</b> <CoinIcon size={18} />
        </div>

        <a
          className="earn-coins-modal__link"
          href={FANPAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {FANPAGE_URL}
        </a>

        <a
          className="earn-coins-modal__btn earn-coins-modal__btn--fb"
          href={FANPAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Follow ngay
        </a>

        <label className="earn-coins-modal__label" htmlFor="earn-coins-fb-name">
          Tên Facebook của bạn
        </label>
        <input
          id="earn-coins-fb-name"
          className="earn-coins-modal__input"
          value={fbName}
          onChange={(e) => setFbName(e.target.value)}
          placeholder="VD: Nguyễn Văn A"
          maxLength={100}
        />

        <button type="submit" className="earn-coins-modal__btn earn-coins-modal__btn--submit">
          Gửi
        </button>
      </form>
    </GameModal>
  );
}
