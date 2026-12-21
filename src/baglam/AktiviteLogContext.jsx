/* ============================================= */
/*  Güzel Teknoloji - Aktivite Log Bağlamı       */
/*  Uygulama genelindeki kullanıcı işlemlerini   */
/*  kaydeden ve takip eden React Context          */
/* ============================================= */

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiGet, apiPost, apiDelete } from "../yardimcilar/api";
import { useAuth } from "./AuthContext";

const AktiviteLogContext = createContext();

/* ---- Log Türü Etiketleri ---- */
const TUR_ETIKETLERI = {
  musteri_ekleme: { etiket: "Müşteri Ekleme", renk: "emerald" },
  musteri_guncelleme: { etiket: "Müşteri Güncelleme", renk: "blue" },
  musteri_silme: { etiket: "Müşteri Silme", renk: "red" },
  toplu_silme: { etiket: "Toplu Silme", renk: "red" },
  musteri_durum: { etiket: "Durum Değişikliği", renk: "amber" },
  lisans_goruntuleme: { etiket: "Lisans Görüntüleme", renk: "violet" },
  lisans_olusturma: { etiket: "Lisans Oluşturma", renk: "violet" },
  lisans_silme: { etiket: "Lisans Silme", renk: "red" },
  lisans_guncelleme: { etiket: "Lisans Güncelleme", renk: "blue" },
  lisans_yenileme: { etiket: "Lisans Yenileme", renk: "emerald" },
  lisans_dondurma: { etiket: "Lisans Dondurma", renk: "cyan" },
  bayi_ekleme: { etiket: "Bayi Ekleme", renk: "emerald" },
  bayi_silme: { etiket: "Bayi Silme", renk: "red" },
  bayi_durum: { etiket: "Bayi Durum Değişikliği", renk: "amber" },
  urun_ekleme: { etiket: "Ürün Ekleme", renk: "emerald" },
  urun_guncelleme: { etiket: "Ürün Güncelleme", renk: "blue" },
  urun_silme: { etiket: "Ürün Silme", renk: "red" },
  paket_ekleme: { etiket: "Paket Ekleme", renk: "emerald" },
  paket_guncelleme: { etiket: "Paket Güncelleme", renk: "blue" },
  paket_silme: { etiket: "Paket Silme", renk: "red" },
  giris: { etiket: "Giriş", renk: "blue" },
  cikis: { etiket: "Çıkış", renk: "amber" },
  yedek_alma: { etiket: "Yedek Alma", renk: "cyan" },
  geri_yukleme: { etiket: "Geri Yükleme", renk: "orange" },
  log_silme: { etiket: "Log Silme", renk: "red" },
  diger: { etiket: "Diğer", renk: "gray" },
};

export function AktiviteLogProvider({ children }) {
  const { token, yukleniyor: authYukleniyor } = useAuth();
  const [loglar, setLoglar] = useState([]);

  const loglariYukle = useCallback(async () => {
    // Token yoksa API isteği yapma (login olmadan önce hata önleme)
    const aktifToken = token || localStorage.getItem("gt_token");
    if (!aktifToken) {
      setLoglar([]);
      return;
    }
    
    try {
      const yanit = await apiGet("/aktivite-loglar");
      setLoglar((yanit.veri || []).map((l) => ({
        id: l.id,
        tur: l.tip,
        detay: l.mesaj,
        tarih: l.tarih,
        kullanici_id: l.kullanici_id,
        kullanici_adi: l.kullanici_adi || "Sistem",
        kullanici_eposta: l.kullanici_eposta,
      })));
    } catch (e) {
      console.error("Aktivite loglari yuklenemedi:", e);
      setLoglar([]);
    }
  }, [token]);

  useEffect(() => {
    if (authYukleniyor) return;
    loglariYukle();
  }, [authYukleniyor, token, loglariYukle]);

  const logSil = async (periyot, baslangic, bitis) => {
    try {
      let url = `/aktivite-loglar?periyot=${periyot}`;
      if (periyot === "aralik" && baslangic && bitis) {
        url += `&baslangic=${baslangic}&bitis=${bitis}`;
      }
      const yanit = await apiDelete(url);
      await loglariYukle();
      return yanit;
    } catch (e) {
      console.error("Loglar silinemedi:", e);
      throw e;
    }
  };

  const logEkle = async (tur, detay) => {
    try {
      await apiPost("/aktivite-loglar", { tip: tur, mesaj: detay });
      await loglariYukle();
    } catch (e) {
      console.error("Log eklenemedi:", e);
    }
  };

  return (
    <AktiviteLogContext.Provider value={{ loglar, logEkle, logSil, TUR_ETIKETLERI, loglariYukle }}>
      {children}
    </AktiviteLogContext.Provider>
  );
}

export function useAktiviteLog() {
  const context = useContext(AktiviteLogContext);
  if (!context) throw new Error("useAktiviteLog, AktiviteLogProvider içinde kullanılmalıdır.");
  return context;
}
