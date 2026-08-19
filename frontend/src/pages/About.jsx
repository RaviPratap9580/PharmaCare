export default function About() {
  return (
    <main className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white dark:bg-slate-900 shadow-lg rounded-3xl p-10 border border-slate-200 dark:border-slate-800">
          <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">About Us</h1>
          <p className="mt-6 text-slate-600 dark:text-slate-300 leading-8 text-lg">
            PharmaCare is built to make healthcare easier and more reliable. We connect patients with authentic medicines, certified doctors, and convenient services so everyone can get the care they need.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-8 text-lg">
            Our mission is to simplify healthcare access through trusted technology, fast delivery, and personalized support. From medicine orders to doctor consultations, we aim to be your trusted partner in health.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="bg-slate-50 dark:bg-slate-950 rounded-3xl p-8 border border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">What we offer</h2>
            <ul className="mt-6 space-y-4 text-slate-600 dark:text-slate-300">
              <li>Fast delivery of prescription and OTC medicines.</li>
              <li>Verified doctors and online consultations.</li>
              <li>Secure order tracking and health reminders.</li>
            </ul>
          </div>
          <div className="bg-slate-50 dark:bg-slate-950 rounded-3xl p-8 border border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Why choose us</h2>
            <ul className="mt-6 space-y-4 text-slate-600 dark:text-slate-300">
              <li>Trusted products from certified suppliers.</li>
              <li>Easy bookings with helpful customer support.</li>
              <li>Simple, transparent pricing and offers.</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
