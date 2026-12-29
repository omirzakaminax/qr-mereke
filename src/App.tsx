import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Play,
  Pause,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Check,
  RotateCcw,
  Globe2,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-serif";
import "./style.css";
import { entries, questions } from "./content";

function Mark() {
  return (
    <svg
      className="mark"
      viewBox="-25 -25 50 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
    >
      {[0, 90, 180, 270].map((a) => (
        <path
          key={a}
          transform={"rotate(" + a + ")"}
          d="M0 -24 Q3 -19 9 -16 C19 -10 8 -3 6 -9 Q5 -12 9 -12 M0 -24 Q-3 -19 -9 -16 C-19 -10 -8 -3 -6 -9 Q-5 -12 -9 -12 M0 -15 L4 -5 L0 0 L-4 -5 Z"
        />
      ))}
    </svg>
  );
}
const photos = [
  "day0.webp",
  "day1.webp",
  "day2.webp",
  "day3.webp",
  "assets/_7a3681a71d048b315d7d04aaed1eac.jpeg",
  "assets/turcsKirghizes1.jpeg",
];
export function App() {
  const [lang, setLang] = useState(
    localStorage.getItem("lang") === "ru" ? 1 : 0,
  );
  const t = (k: string, r: string) => (lang ? r : k);
  const [menu, setMenu] = useState(false),
    [playing, setPlaying] = useState(false),
    [audioError, setError] = useState(false);
  const [page, setPage] = useState(0),
    [selected, select] = useState(-1),
    [score, setScore] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    music = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState("home");
  const quiz = page === 6,
    end = page === 7;
  const [step, setStep] = useState(0);
  const [prompt, kk, ru, right, source] = questions[step];
  const nav = [
    ["home", t("Басты бет", "Главная")],
    ["holidays", t("Мерекелер", "Праздники")],
    ["quiz", t("Викторина", "Викторина")],
    ["archive", t("Мұрағат", "Архив")],
  ];
  const reset = () => {
    select(-1);
    setStep(0);
    setScore(0);
  };
  const open = (n: number) => {
    reset();
    setPage(n);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  };
  const toggle = async () => {
    const a = music.current!;
    if (!a.paused) {
      a.pause();
      return;
    }
    try {
      setError(false);
      a.volume = 0.48;
      await a.play();
    } catch {
      setError(true);
    }
  };
  useEffect(() => {
    document.documentElement.lang = t("kk", "ru");
    localStorage.setItem("lang", t("kk", "ru"));
    document.title =
      "QR Mereke — " + t("Қазақ мерекелері", "Праздники Казахстана");
  }, [lang]);
  useEffect(() => {
    const io = new IntersectionObserver((list) =>
      list.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("shown");
      }),
    );
    document.querySelectorAll(".appear").forEach((el) => io.observe(el));
    const update = () => {
      let id = "home";
      document.querySelectorAll("section").forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.38) id = el.id;
      });
      if (scrollY + innerHeight >= document.body.scrollHeight - 5)
        id = "archive";
      setActive(id);
    };
    update();
    window.addEventListener("scroll", update);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  const card = (i: number) => (
    <button className="card appear" key={i} onClick={() => open(i)}>
      <div className="picture">
        <img src={photos[i]} alt="" loading="lazy" />
      </div>
      <small>{entries[i][lang][1]}</small>
      <h3>
        {entries[i][lang][0]}
        <ArrowUpRight />
      </h3>
    </button>
  );
  const logo = (
    <a href="#home" className="brand" onClick={() => setMenu(false)}>
      <Mark />
      QR Mereke
    </a>
  );
  return (
    <>
      <header className={active === "home" ? "" : "filled"}>
        {logo}
        <nav className={menu ? "expanded" : ""}>
          {nav.map(([id, label]) => (
            <a
              key={id}
              className={active === id ? "current" : ""}
              onClick={() => setMenu(false)}
              href={"#" + id}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="language"
            aria-label={t("Переключить на русский", "Қазақ тіліне ауысу")}
            onClick={() => setLang(1 - lang)}
          >
            <Globe2 size={17} />
            {t("РУС", "ҚАЗ")}
          </button>
          <button
            className={"music " + (playing ? "on" : "")}
            aria-pressed={playing}
            onClick={toggle}
            aria-label={
              playing ? t("Кідірту", "Пауза") : t("Күй тыңдау", "Слушать кюй")
            }
            title={t(
              "Дала сазы · жасанды интеллектпен жасалған әуен",
              "Дала сазы · композиция создана с помощью ИИ",
            )}
          >
            {playing ? <Pause /> : <Play />}
            <span>
              {audioError
                ? t("Қайталау", "Повторить")
                : playing
                  ? t("Дала сазы", "Дала сазы")
                  : t("Күй тыңдау", "Слушать кюй")}
            </span>
            <i>
              {[9, 16, 23, 13, 19, 8].map((h) => (
                <b
                  key={h}
                  style={{ height: h, animationDelay: -h / 10 + "s" }}
                />
              ))}
            </i>
          </button>
          <audio
            ref={music}
            src="/dala.mp3"
            preload="none"
            loop
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          <button
            className="hamb"
            aria-label={t("Мәзір", "Меню")}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main onClick={() => setMenu(false)}>
        <section id="home">
          <div className="panorama" />
          <div className="glow" />
          <div className="dust" aria-hidden="true">
            {Array.from({ length: 32 }, (_, i) => (
              <b
                key={i}
                style={{
                  left: ((i * 37) % 99) + "%",
                  top: ((i * 23) % 97) + "%",
                  animationDelay: -i * 0.76 + "s",
                  animationDuration: 6 + (i % 6) + "s",
                }}
              />
            ))}
          </div>
          <div className="heroText">
            <div className="eyebrow">
              <Mark />
              {t("Ұлы дала мұрасы", "Наследие Великой степи")}
            </div>
            <h1>
              {t("Қазақ", "Праздники")}
              <br />
              <em>{t("мерекелері", "Казахстана")}</em>
            </h1>
            <p>
              {t(
                "Наурыздан Тәуелсіздік күніне дейінгі мерекелердің тарихы мен дәстүрлерін таныңыз.",
                "Откройте историю и традиции праздников от Наурыза до Дня независимости.",
              )}
            </p>
            <div className="actions">
              <a className="primary" href="#holidays">
                {t("Мерекелерді көру", "К праздникам")}
                <ArrowDown />
              </a>
              <button onClick={() => open(6)}>
                {t("Білімді сынау", "Пройти викторину")}
                <ArrowUpRight />
              </button>
            </div>
          </div>
        </section>
        <section id="holidays">
          <div className="eyebrow">
            <Mark />
            {t("Жыл айналымы", "Круглый год")}
          </div>
          <h2>{t("Мерекелер күнтізбесі", "Календарь праздников")}</h2>
          <div className="cards">{[0, 1, 2, 3].map(card)}</div>
        </section>
        <section id="quiz" className="appear">
          <div>
            <div className="eyebrow">
              <Mark />
              {t("Викторина • 5 сұрақ", "Викторина • 5 вопросов")}
            </div>
            <h2>
              {t("Дәстүрлерді білесіз бе?", "Как хорошо вы знаете традиции?")}
            </h2>
            <button className="primary" onClick={() => open(6)}>
              {t("Бастау", "Начать")}
              <ArrowRight />
            </button>
          </div>
          <div className="seal">
            <Mark />
            <Mark />
            <Mark />
          </div>
        </section>
        <section id="archive">
          <div className="eyebrow">
            <Mark />
            {t("Мұрағат", "Архив")}
          </div>
          <h2>{t("Тарих осы жерде басталады", "Здесь начинается история")}</h2>
          <div className="cards">{[4, 5].map(card)}</div>
        </section>
      </main>
      <footer>
        {logo}
        <button onClick={toggle}>
          <Volume2 size={18} />{" "}
          {t("Дала сазы · ЖИ әуені", "Дала сазы · ИИ-композиция")}
        </button>
        <a href="#home" aria-label={t("Жоғары", "Наверх")}>
          <ArrowUp />
        </a>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="dialogTitle"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="inside">
          <button
            className="close"
            aria-label={t("Жабу", "Закрыть")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {quiz ? (
            <div className="body" key={step}>
              <small>
                {t("Сұрақ", "Вопрос")} {step + 1} / 5
              </small>
              <progress value={step + 1} max={5} />
              <h2 id="dialogTitle">{prompt[lang]}</h2>
              {(lang ? ru : kk).map((a, i) => (
                <button
                  key={i}
                  className={
                    "answer " +
                    (selected < 0
                      ? ""
                      : i === right
                        ? "right"
                        : selected === i
                          ? "wrong"
                          : "")
                  }
                  disabled={selected >= 0}
                  onClick={() => {
                    select(i);
                    if (i === right) setScore(score + 1);
                  }}
                >
                  {a}
                  {selected >= 0 &&
                    (right === i ? <Check /> : i === selected ? <X /> : null)}
                </button>
              ))}
              {selected >= 0 && (
                <div role="status">
                  <p>
                    {selected === right
                      ? t("Дұрыс!", "Верно!")
                      : t("Дұрыс жауап: ", "Правильный ответ: ") +
                        (lang ? ru : kk)[right]}{" "}
                    {step === 1
                      ? t(
                          "Бұл мереке 2018 жылдан бері аталып келеді.",
                          "Праздник отмечают с 2018 года.",
                        )
                      : entries[source][lang][step === 0 || step === 4 ? 3 : 2]}
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      select(-1);
                      if (step === 4) setPage(7);
                      else setStep(step + 1);
                      dialog.current?.scrollTo(0, 0);
                    }}
                  >
                    {step === 4
                      ? t("Нәтиже", "Результат")
                      : t("Келесі", "Далее")}
                    <ArrowRight />
                  </button>
                </div>
              )}
            </div>
          ) : end ? (
            <div className="body">
              <small>{t("Нәтиже", "Результат")}</small>
              <h2 id="dialogTitle">{score} / 5</h2>
              <button
                className="primary"
                onClick={() => {
                  reset();
                  setPage(6);
                }}
              >
                <RotateCcw />
                {t("Қайталау", "Ещё раз")}
              </button>
            </div>
          ) : (
            <div key={page}>
              <img src={photos[page]} alt="" />
              <div className="body">
                <small>{entries[page][lang][1]}</small>
                <h2 id="dialogTitle">{entries[page][lang][0]}</h2>
                {entries[page][lang].slice(2).map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <div className="next">
                  {[-1, 1].map((dir) => {
                    const n = (page + dir + 6) % 6;
                    return (
                      <button
                        key={dir}
                        onClick={() => {
                          setPage(n);
                          dialog.current?.scrollTo(0, 0);
                        }}
                      >
                        {dir < 0 && <ChevronLeft />}
                        {entries[n][lang][0]}
                        {dir > 0 && <ChevronRight />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
