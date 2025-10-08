import { useSelector } from "react-redux";
import type { RootState } from "../store";

export default function Header() {
  const user = useSelector((state: RootState) => state.user.currentUser);

  return (
    <header className="bg-[#ffccd5] border-b border-pink-200">
      <div className="flex justify-between items-center px-8 py-3">
        {/* 👋 Greeting */}
        <div className="flex">
          <div className="bg-white font-[400] text-[12px] py-[3px] px-[5px] border border-black rounded-[10px] w-[200px] relative text-center">
            Hello! {user ? user.full_name : "Guest"}
            <div className="absolute left-1/2 -translate-x-1/2 w-[180px] bottom-[-90px]">
              <img
                width={160}
                src="https://chiikawamarket.jp/cdn/shop/files/welcome_320x.png?v=16266376846941523964"
                alt="welcome"
              />
            </div>
          </div>
        </div>

        {/* 🐭 Center logo */}
        <div className="flex items-center gap-3">
          <img
            src="https://chiikawamarket.jp/cdn/shop/files/logo_chiikawamarket.png?v=1659340705&width=300"
            alt="Logo"
          />
        </div>

        {/* 🎟️ Right section */}
        <div className="flex items-center gap-5">
          {/* Kuji */}
          <img
            src="https://chiikawamarket.jp/cdn/shop/files/kuji_icon_02_150x.png?v=5600342906504319284"
            alt="Kuji"
            className="w-[75px] h-[56.5px]"
          />

          {/* Login / Account (🔗 separate <a> + <img>) */}
          <a
            href={user ? "/account" : "/login"}
            className="hover:opacity-80 transition"
          >
            <img
              src={
                user
                  ? "https://chiikawamarket.jp/cdn/shop/files/en_btn_mypage_112x.png?v=348366578693647303"
                  : "https://chiikawamarket.jp/cdn/shop/files/en_btn_login_112x.png?v=1848369783586275347"
              }
              alt={user ? "Account" : "Login"}
              className="w-[56px]"
            />
          </a>

          {/* Cart */}
          <img
            src="https://chiikawamarket.jp/cdn/shop/files/en_btn_cart_112x.png?v=8880665500984661040"
            alt="Cart"
            className="w-[56px]"
          />
        </div>
      </div>
    </header>
  );
}
