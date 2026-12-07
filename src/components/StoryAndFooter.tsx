import React, { useState } from 'react';
import { HERO_SLIDES } from '../data/products';

export const StoryAndFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <>
      {/* Craftsmanship & Story Section */}
      <section
        id="story"
        className="bg-[#04070e] text-[#e2e8ef] py-20 md:py-28 border-t border-white/6"
      >
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-[13px] font-medium text-[#cf9e61] mb-3">
                  حرفة التخمير البارد · محمصة الزمالك، القاهرة
                </p>
                <h2
                  className="font-ruqaa text-4xl md:text-5xl font-bold text-[#f3e9de] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  تُخمّر ببطء في سكون الليل، لتصل إليك باردة ونقية
                </h2>
                <p className="text-[15.5px] leading-relaxed text-[#a8b3c2] mt-5">
                  في نوكتورن لا نستخدم الحرارة أبداً في الاستخلاص. ننقع حبوب البن
                  المختصة المحمّصة حديثاً في مياه باردة مفلترة بدرجة ٤ مئوية لمدة
                  ١٨ ساعة كاملة، ثم نرشّحها عبر مرحلتين دقيقتين لنحتفظ بعطر البن
                  الداكن ونعومة الشوكولاتة دون مرارة أو حموضة مزعجة.
                </p>
                <p className="text-[15.5px] leading-relaxed text-[#a8b3c2] mt-4">
                  كل عبوة تُعبّأ وتُحفظ في سلسلة تبريد متواصلة من محمصتنا في القاهرة
                  حتى باب منزلك في جميع المحافظات.
                </p>
              </div>

              {/* Claim-adjacent quantitative craft metrics */}
              <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/8">
                <div>
                  <div className="font-ruqaa text-3xl md:text-4xl font-bold text-[#cf9e61] tabular-nums">
                    ١٨ ساعة
                  </div>
                  <div className="text-xs text-[#9ca7b8] mt-1.5">
                    تخمير بارد بدرجة ٤° مئوية
                  </div>
                </div>
                <div>
                  <div className="font-ruqaa text-3xl md:text-4xl font-bold text-[#cf9e61] tabular-nums">
                    ٦٧٪ أقل
                  </div>
                  <div className="text-xs text-[#9ca7b8] mt-1.5">
                    حموضة مقارنة بالإسبريسو الساخن
                  </div>
                </div>
                <div>
                  <div className="font-ruqaa text-3xl md:text-4xl font-bold text-[#cf9e61] tabular-nums">
                    ٢٤ ساعة
                  </div>
                  <div className="text-xs text-[#9ca7b8] mt-1.5">
                    توصيل مبرد للقاهرة والجيزة
                  </div>
                </div>
              </div>
            </div>

            {/* Studio Editorial Imagery */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/8 min-h-[340px]">
              <img
                src={HERO_SLIDES[2].plateThumb}
                alt="تشكيلة نوكتورن كولد برو المخمّرة على البارد"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 50%, rgba(4,7,14,0.88) 100%)',
                }}
              />
              <div className="absolute bottom-6 inset-x-6 flex items-end justify-between gap-4">
                <div>
                  <div className="text-xs text-[#cf9e61]">
                    دفعة التحميص الأسبوعية
                  </div>
                  <div className="font-ruqaa text-2xl text-[#f3e9de] mt-1">
                    حبوب مختصة ١٠٠٪ أرابيكا
                  </div>
                </div>
                <a
                  href="#shop"
                  className="h-10 px-5 rounded-lg bg-[#cf9e61] text-[#15100a] text-xs font-bold inline-flex items-center justify-center whitespace-nowrap shrink-0 hover:bg-[#dcb079]"
                >
                  اطلب الآن
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        id="contact"
        className="bg-[#03050a] text-[#9ca7b8] border-t border-white/8 py-14"
      >
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/8">
            {/* Brand */}
            <div className="md:col-span-4 space-y-3">
              <a
                href="#top"
                className="font-ruqaa text-3xl font-bold text-[#f3e9de] inline-block"
              >
                نوكتورن
              </a>
              <p className="text-sm leading-relaxed text-[#9ca7b8] max-w-xs">
                قهوة كولد برو مختصة مخمّرة ببطء في القاهرة. تجربة فاخرة لساعات
                الليل والنهار مع توصيل مبرد لجميع أنحاء مصر.
              </p>
              <div className="text-xs text-[#8f9bad] pt-1">
                ٢٦ شارع البرازيل، الزمالك، القاهرة · هاتف: 02-2735-8490
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <div className="text-xs font-semibold text-[#f3e9de] mb-3">
                روابط سريعة
              </div>
              <div>
                <a href="#top" className="hover:text-[#cf9e61] transition-colors">
                  الرئيسية
                </a>
              </div>
              <div>
                <a href="#shop" className="hover:text-[#cf9e61] transition-colors">
                  جميع عبوات الكولد برو
                </a>
              </div>
              <div>
                <a href="#packs" className="hover:text-[#cf9e61] transition-colors">
                  صناديق التذوّق والتوفير
                </a>
              </div>
              <div>
                <a href="#story" className="hover:text-[#cf9e61] transition-colors">
                  قصة التخمير البارد
                </a>
              </div>
            </div>

            {/* Newsletter */}
            <div className="md:col-span-5 space-y-3">
              <div className="text-xs font-semibold text-[#f3e9de]">
                انضم لقائمة إصدارات نوكتورن الخاصة
              </div>
              <p className="text-xs text-[#9ca7b8] leading-relaxed">
                احصل على إشعار مبكر عند إطلاق الدفعات الموسمية المحدودة وعروض
                الصناديق الشهرية.
              </p>
              {subscribed ? (
                <p className="text-sm text-[#cf9e61] font-medium pt-1">
                  شكراً لانضمامك إلى عائلة نوكتورن. استخدم كود NOCTURNE10 لخصم ١٠٪
                  على طلبك الأول.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2 pt-1">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="بريدك الإلكتروني"
                    className="flex-1 h-11 px-4 rounded-lg bg-[#0b101d] border border-white/10 text-sm text-[#f3e9de] placeholder:text-[#6f7b90] focus:outline-none focus:border-[#cf9e61]"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-lg bg-[#cf9e61] hover:bg-[#dcb079] text-[#15100a] text-sm font-bold whitespace-nowrap cursor-pointer"
                  >
                    اشتراك
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Bottom bar: Egyptian payment methods & copyright */}
          <div className="pt-7 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#7f8ba0]">
            <div>
              © {new Date().getFullYear()} نوكتورن للقهوة الباردة — جميع الحقوق محفوظة.
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[#9ca7b8]">
              <span>وسائل الدفع المحلية:</span>
              <span>إنستا باي</span>
              <span aria-hidden="true">·</span>
              <span>فودافون كاش</span>
              <span aria-hidden="true">·</span>
              <span>فوري</span>
              <span aria-hidden="true">·</span>
              <span>ميزة</span>
              <span aria-hidden="true">·</span>
              <span>فيزا</span>
              <span aria-hidden="true">·</span>
              <span>فاليو</span>
              <span aria-hidden="true">·</span>
              <span>الدفع عند الاستلام</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
