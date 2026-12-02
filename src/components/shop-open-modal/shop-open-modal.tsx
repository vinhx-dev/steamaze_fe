"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GameModal } from "@/components/ui";
import "./shop-open-modal.scss";

const STORAGE_KEY = "steamaze-shop-open-dismissed";

// Các trang KHÔNG hiện modal (khớp chính xác hoặc là trang con)
const EXCLUDED_PATHS = ["/login", "/gio-hang", "/admin"];

function isExcluded(pathname: string) {
  if (pathname === "/") return true;
  return EXCLUDED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function ShopOpenModal() {
  const router = useRouter();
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

  const goToShop = () => {
    dismiss();
    router.push("/gio-hang");
  };

  return (
    <GameModal
      title="Thông báo"
      rootClassName="shop-open-modal-root"
      open={open}
      closable={false}
      maskClosable={false}
      keyboard={false}
      width={440}
      footer={null}
    >
      <div className="shop-open-modal">
        <div className="shop-open-modal__icon" aria-hidden="true">
          🎁
        </div>
        <h3 className="shop-open-modal__title">Cửa hàng STEAMaze đã chính thức mở!</h3>
        <p className="shop-open-modal__desc">Có thể vào nhận quà ngay.</p>
        <button type="button" className="shop-open-modal__btn" onClick={goToShop}>
          <span className="shop-open-modal__btn-text">Vào cửa hàng</span>
        </button>
      </div>
    </GameModal>
  );
}
