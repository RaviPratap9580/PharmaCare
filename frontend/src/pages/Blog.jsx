import { Link } from 'react-router-dom';

export default function Blog() {
  return (
    <main className="container mx-auto px-4 py-16">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-3xl p-10">
          <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">Blog</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300 leading-8 text-lg">
            Read the latest articles on health, wellness, medicine management, and staying safe during seasonal illnesses.
          </p>
        </div>

        <div className="grid gap-6">
          {[
            { title: 'How to manage your medication routine', summary: 'Simple tips to stay on track with prescriptions, refills, and doctor instructions.' },
            { title: 'Choosing the right doctor for teleconsultation', summary: 'What to look for when booking an online doctor visit.' },
            { title: 'Healthy habits for better immunity', summary: 'Everyday actions that support your body and help prevent illness.' },
          ].map((post) => (
            <article key={post.title} className="rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-8">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{post.title}</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300 leading-7">{post.summary}</p>
              <Link to="/" className="inline-flex items-center mt-5 text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300 font-medium">
                Read more
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
