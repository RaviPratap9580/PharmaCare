export default function Partner() {
  return (
    <main className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-3xl p-10">
          <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">Partner with Us</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300 leading-8 text-lg">
            We welcome partnerships with pharmacies, clinics, and healthcare professionals who want to extend their services through our platform.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Our network</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300 leading-7">Work with a trusted partner to reach more patients and improve care coordination across your service area.</p>
          </div>
          <div className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">What we provide</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300 leading-7">Technology, logistics, and support to help your business deliver better healthcare outcomes.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
