const features = [
  { icon: "✨", title: "AI summaries", text: "Get the key points of a PDF after you upload it." },
  { icon: "💬", title: "Ask your document", text: "Answers drawn from the text of your PDF." },
  { icon: "🔒", title: "Your own workspace", text: "Documents are tied to your account." },
];

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/15";

export const buttonClass =
  "w-full rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-3 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";

const AuthLayout = ({ title, subtitle, children }) => (
  <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
    <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />

    <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-10 lg:grid-cols-2">
      <section className="hidden lg:block">
        <p className="text-lg font-bold tracking-wide text-cyan-400">📄 DocQuery AI</p>
        <h1 className="mt-6 text-5xl font-bold leading-tight text-white">
          Read less.
          <span className="block bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
            Understand more.
          </span>
        </h1>
        <p className="mt-4 max-w-md text-slate-400">
          Upload a PDF, get a summary and ask questions about it.
        </p>
        <ul className="mt-10 space-y-4">
          {features.map(({ icon, title, text }) => (
            <li key={title} className="flex max-w-md gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="font-semibold text-white">{title}</p>
                <p className="text-sm text-slate-400">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <main className="mx-auto w-full max-w-md">
        <p className="mb-6 text-center text-lg font-bold text-cyan-400 lg:hidden">📄 DocQuery AI</p>
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl backdrop-blur-xl">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <p className="mb-6 mt-1 text-sm text-slate-400">{subtitle}</p>
          {children}
        </div>
        <p className="mt-4 text-center text-xs text-slate-500">
          Demo project. Please don't upload sensitive documents.
        </p>
      </main>
    </div>
  </div>
);

export default AuthLayout;
