export default function Contact() {
  return (
    <main className="container mx-auto px-4 py-16">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-3xl p-10">
        <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">Contact Us</h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300 leading-8 text-lg">
          If you have questions, feedback, or need help placing an order, our support team is here for you.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Office</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300">123 Health Avenue</p>
            <p className="text-slate-600 dark:text-slate-300">Medical District, NY 10001</p>
          </div>
          <div className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Phone</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300">+1 (800) 123-4567</p>
            <p className="text-slate-600 dark:text-slate-300">Mon - Fri, 9AM - 6PM</p>
          </div>
          <div className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Email</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300">support@pharmcare.com</p>
            <p className="text-slate-600 dark:text-slate-300">support available 24/7</p>
          </div>
        </div>
      </div>
    </main>
  );
}
